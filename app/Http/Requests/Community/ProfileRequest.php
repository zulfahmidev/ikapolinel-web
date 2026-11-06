<?php

namespace App\Http\Requests\Community;

use App\Http\Requests\Admin\CommunityRequest;
use App\Models\Community;
use App\Support\RichText;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Gate;

/**
 * Community profile edited by a community admin (docs/DESIGN.md 4.4). Name,
 * slug and category stay with site admins, so they are not accepted here.
 */
class ProfileRequest extends CommunityRequest
{
    /**
     * Only admins of the community get past this; everyone else gets 404
     * before validation runs.
     */
    public function authorize(): bool
    {
        /** @var Community $community */
        $community = $this->route('community');

        return Gate::allows('manage', $community);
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
        return Arr::except(parent::rules(), ['name', 'slug', 'community_category_id']);
    }

    /**
     * Column values for the community row (images handled by the controller).
     *
     * @return array<string, mixed>
     */
    public function profileData(): array
    {
        $links = $this->validated('social_links');

        return [
            'summary' => $this->validated('summary'),
            'content' => RichText::isEmpty($this->validated('content')) ? '' : $this->validated('content'),
            'contact_email' => $this->validated('contact_email'),
            'contact_phone' => $this->validated('contact_phone'),
            'social_links' => $links ?: null,
        ];
    }
}
