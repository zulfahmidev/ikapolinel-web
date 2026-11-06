<?php

namespace App\Http\Requests\Community;

use App\Http\Requests\Admin\EventRequest as AdminEventRequest;
use App\Models\Community;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Gate;

/**
 * Event made by a community admin: the slug is generated and the event is
 * linked only to that community, so neither is accepted.
 */
class EventRequest extends AdminEventRequest
{
    /**
     * Only admins of the community (and, when editing, of a post made in it)
     * get past this; everyone else gets 404 before validation runs.
     */
    public function authorize(): bool
    {
        /** @var Community $community */
        $community = $this->route('community');
        $post = $this->route('event');

        return $post === null
            ? Gate::allows('manage', $community)
            : Gate::allows('managePost', [$community, $post]);
    }

    protected function failedAuthorization(): void
    {
        abort(404);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return Arr::except(parent::rules(), ['slug', 'community_ids', 'community_ids.*']);
    }
}
