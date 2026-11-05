<?php

namespace App\Http\Requests\Admin;

use App\Models\Community;
use App\Support\RichText;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CommunityRequest extends FormRequest
{
    /** Social networks a community can link to. */
    public const SOCIAL_NETWORKS = ['website', 'instagram', 'facebook', 'x', 'linkedin', 'youtube', 'tiktok'];

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $content = $this->input('content');
        $links = $this->input('social_links');

        $this->merge([
            'content' => is_string($content) ? RichText::sanitize($content) : '',
            'slug' => $this->filled('slug') ? $this->input('slug') : null,
            'social_links' => is_array($links) ? array_filter($links, fn ($v) => is_string($v) && trim($v) !== '') : null,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Community|null $community */
        $community = $this->route('community');

        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash:ascii', Rule::unique('communities', 'slug')->ignore($community?->id)],
            'community_category_id' => ['required', 'integer', Rule::exists('community_categories', 'id')],
            'summary' => ['required', 'string', 'max:300'],
            'content' => ['present', 'string'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:30'],
            'social_links' => ['nullable', 'array:'.implode(',', self::SOCIAL_NETWORKS)],
            'social_links.*' => ['url:http,https', 'max:255'],
            'profile_photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_profile_photo' => ['nullable', 'boolean'],
            'remove_cover' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => __('admin.communities.fields.name'),
            'slug' => __('admin.communities.fields.slug'),
            'community_category_id' => __('admin.communities.fields.category'),
            'summary' => __('admin.communities.fields.summary'),
            'content' => __('admin.communities.fields.content'),
            'contact_email' => __('admin.communities.fields.contact_email'),
            'contact_phone' => __('admin.communities.fields.contact_phone'),
            'social_links' => __('admin.communities.fields.social_links'),
            'social_links.*' => __('admin.communities.fields.social_link'),
            'profile_photo' => __('admin.communities.fields.profile_photo'),
            'cover' => __('admin.communities.fields.cover'),
        ];
    }

    /**
     * Column values for the community row (images handled by the controller).
     *
     * @return array<string, mixed>
     */
    public function communityData(?Community $community = null): array
    {
        $links = $this->validated('social_links');

        return [
            'name' => $this->validated('name'),
            'slug' => $this->validated('slug') ?? $community?->slug,
            'community_category_id' => (int) $this->validated('community_category_id'),
            'summary' => $this->validated('summary'),
            'content' => RichText::isEmpty($this->validated('content')) ? '' : $this->validated('content'),
            'contact_email' => $this->validated('contact_email'),
            'contact_phone' => $this->validated('contact_phone'),
            'social_links' => $links ?: null,
        ];
    }
}
