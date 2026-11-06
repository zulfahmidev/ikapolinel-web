import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import admin from '@/routes/admin';

export type CommunityMemberRow = {
    /** `community_members` row id. */
    id: number;
    name: string;
    username: string;
    role: 'member' | 'admin';
};

/**
 * Active members of a community with a role toggle, so site admins can
 * appoint or remove community admins.
 */
export function CommunityMembersCard({
    communityId,
    members,
    search,
    total,
    limit,
}: {
    communityId: number;
    members: CommunityMemberRow[];
    search: string;
    /** All active members, beyond the listed ones. */
    total: number;
    limit: number;
}) {
    const [query, setQuery] = useState(search);
    const [busy, setBusy] = useState<number | null>(null);

    const find = (value: string) =>
        router.get(
            admin.communities.edit.url(communityId),
            value.trim() === ''
                ? { tab: 'members' }
                : { tab: 'members', members_search: value.trim() },
            {
                only: ['members', 'membersSearch'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );

    const setRole = (member: CommunityMemberRow) =>
        router.put(
            admin.communities.members.update.url([communityId, member.id]),
            { role: member.role === 'admin' ? 'member' : 'admin' },
            {
                preserveScroll: true,
                onStart: () => setBusy(member.id),
                onFinish: () => setBusy(null),
            },
        );

    return (
        <Card className="gap-4 py-5">
            <CardHeader className="px-5">
                <CardTitle>Anggota</CardTitle>
                <p className="text-sm text-muted-foreground">
                    Anggota aktif. Admin komunitas dapat mengelola komunitas ini
                    dari halaman komunitas.
                </p>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 px-5">
                <form
                    className="relative"
                    onSubmit={(event) => {
                        event.preventDefault();
                        find(query);
                    }}
                >
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        aria-label="Cari anggota"
                        placeholder="Cari nama anggota"
                        className="h-11 pl-9"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </form>
                {!search && total > limit && (
                    <p className="text-sm text-muted-foreground">
                        Menampilkan {limit.toLocaleString('id-ID')} dari{' '}
                        {total.toLocaleString('id-ID')} anggota. Gunakan
                        pencarian untuk menemukan anggota lain.
                    </p>
                )}
                {members.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {search
                            ? 'Tidak ada anggota yang cocok.'
                            : 'Komunitas ini belum punya anggota.'}
                    </p>
                ) : (
                    <ul className="flex flex-col divide-y">
                        {members.map((member) => (
                            <li
                                key={member.id}
                                className="flex min-w-0 items-center gap-3 py-2"
                            >
                                <div className="flex min-w-0 flex-1 flex-col">
                                    <span className="truncate text-sm font-medium">
                                        {member.name}
                                    </span>
                                    {member.role === 'admin' && (
                                        <Badge
                                            variant="secondary"
                                            className="w-fit"
                                        >
                                            Admin Komunitas
                                        </Badge>
                                    )}
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-11 shrink-0"
                                    disabled={busy === member.id}
                                    onClick={() => setRole(member)}
                                >
                                    {member.role === 'admin'
                                        ? 'Cabut admin'
                                        : 'Jadikan admin'}
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
