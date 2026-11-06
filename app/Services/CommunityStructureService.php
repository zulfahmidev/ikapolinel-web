<?php

namespace App\Services;

use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\CommunityPosition;
use App\Models\CommunityPositionHolder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Changes to a community's board structure (docs/DESIGN.md 4.4): positions
 * nested up to MAX_DEPTH levels, each held by any number of active members.
 * Each change locks the community's positions so parallel edits cannot
 * create cycles, exceed the depth or mix up the order.
 */
class CommunityStructureService
{
    public const MAX_DEPTH = 3;

    public function create(Community $community, string $name, ?int $parentId): CommunityPosition
    {
        return DB::transaction(function () use ($community, $name, $parentId) {
            $parents = $this->lockParents($community);
            $this->assertParent($parents, $parentId, null);

            return $community->positions()->create([
                'parent_id' => $parentId,
                'name' => $name,
                'sort_order' => $this->nextSortOrder($community, $parentId),
            ]);
        });
    }

    /**
     * Rename and/or move a position; a moved position goes to the end of its
     * new parent's list, together with everything below it.
     */
    public function update(CommunityPosition $position, string $name, ?int $parentId): void
    {
        DB::transaction(function () use ($position, $name, $parentId) {
            $parents = $this->lockParents($position->community);
            $position->name = $name;

            if ($parentId !== $parents->get($position->id)) {
                $this->assertParent($parents, $parentId, $position->id);
                $position->parent_id = $parentId;
                $position->sort_order = $this->nextSortOrder($position->community, $parentId);
            }

            $position->save();
        });
    }

    /**
     * Delete a position and release its holders. Positions with children
     * stay until the children are moved or deleted.
     */
    public function delete(CommunityPosition $position): void
    {
        DB::transaction(function () use ($position) {
            $parents = $this->lockParents($position->community);

            if ($parents->contains($position->id)) {
                throw ValidationException::withMessages([
                    'position' => 'Struktural ini masih punya bawahan. Pindahkan atau hapus bawahannya terlebih dahulu.',
                ]);
            }

            $position->delete();
        });
    }

    /**
     * Swap a position with its previous or next sibling.
     */
    public function move(CommunityPosition $position, string $direction): void
    {
        DB::transaction(function () use ($position, $direction) {
            $this->lockParents($position->community);

            $siblings = $position->community->positions()
                ->where('parent_id', $position->parent_id)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->values();

            $index = $siblings->search(fn (CommunityPosition $p) => $p->id === $position->id);
            $target = $direction === 'up' ? $index - 1 : $index + 1;

            if ($index === false || ! $siblings->has($target)) {
                return;
            }

            $ordered = $siblings->all();
            [$ordered[$index], $ordered[$target]] = [$ordered[$target], $ordered[$index]];

            foreach ($ordered as $order => $sibling) {
                if ($sibling->sort_order !== $order) {
                    $sibling->update(['sort_order' => $order]);
                }
            }
        });
    }

    /**
     * Place an active member of the same community in a position. Adding
     * someone who already holds it returns the existing row.
     */
    public function addHolder(CommunityPosition $position, CommunityMember $member): CommunityPositionHolder
    {
        abort_unless($member->isActive() && $member->community_id === $position->community_id, 404);

        return $position->holders()->firstOrCreate(['community_member_id' => $member->id]);
    }

    public function removeHolder(CommunityPositionHolder $holder): void
    {
        $holder->delete();
    }

    /**
     * Lock the community's positions and return their parent ids, keyed by id.
     *
     * @return Collection<int, int|null>
     */
    private function lockParents(Community $community): Collection
    {
        return $community->positions()->lockForUpdate()->pluck('parent_id', 'id')
            ->map(fn ($parent) => $parent === null ? null : (int) $parent);
    }

    /**
     * The parent must belong to the community, must not be the position
     * itself or one of its descendants, and the moved branch must stay
     * within MAX_DEPTH levels.
     *
     * @param  Collection<int, int|null>  $parents
     */
    private function assertParent(Collection $parents, ?int $parentId, ?int $positionId): void
    {
        if ($parentId === null) {
            if ($positionId !== null && $this->height($parents, $positionId) > self::MAX_DEPTH) {
                $this->fail('Struktur maksimal '.self::MAX_DEPTH.' tingkat.');
            }

            return;
        }

        if (! $parents->has($parentId)) {
            $this->fail('Atasan tidak ditemukan.');
        }

        // Depth of the parent, checking for cycles along the way.
        $depth = 0;
        for ($id = $parentId; $id !== null; $id = $parents->get($id)) {
            if ($id === $positionId) {
                $this->fail('Atasan tidak boleh struktural ini sendiri atau bawahannya.');
            }
            $depth++;
        }

        $height = $positionId === null ? 1 : $this->height($parents, $positionId);

        if ($depth + $height > self::MAX_DEPTH) {
            $this->fail('Struktur maksimal '.self::MAX_DEPTH.' tingkat.');
        }
    }

    /**
     * Levels in the branch starting at a position (1 for a position without
     * children).
     *
     * @param  Collection<int, int|null>  $parents
     */
    private function height(Collection $parents, int $positionId): int
    {
        $children = $parents->filter(fn (?int $parent) => $parent === $positionId)->keys();

        return 1 + ($children->map(fn (int $child) => $this->height($parents, $child))->max() ?? 0);
    }

    private function nextSortOrder(Community $community, ?int $parentId): int
    {
        $max = $community->positions()->where('parent_id', $parentId)->max('sort_order');

        return $max === null ? 0 : (int) $max + 1;
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages(['parent_id' => $message]);
    }
}
