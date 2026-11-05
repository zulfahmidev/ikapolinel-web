<?php

namespace App\Http\Requests\Admin;

use App\Enums\LocationType;
use App\Enums\PublishStatus;
use App\Http\Requests\Admin\Concerns\KeepsStoredMinute;
use App\Models\Event;
use App\Support\RichText;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class EventRequest extends FormRequest
{
    use KeepsStoredMinute;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $description = $this->input('description');

        $this->merge([
            'description' => is_string($description) && ! RichText::isEmpty($cleaned = RichText::sanitize($description)) ? $cleaned : null,
            'slug' => $this->filled('slug') ? $this->input('slug') : null,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Event|null $event */
        $event = $this->route('event');

        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash:ascii', Rule::unique('events', 'slug')->ignore($event?->id)],
            'description' => ['required', 'string'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'location_type' => ['required', Rule::enum(LocationType::class)],
            'location_name' => ['nullable', 'string', 'max:255'],
            'location_address' => ['nullable', 'string', 'max:1000'],
            'online_url' => ['nullable', 'url:http,https', 'max:255'],
            'registration_url' => ['nullable', 'url:http,https', 'max:255'],
            'status' => ['required', Rule::enum(PublishStatus::class)],
            'community_ids' => ['nullable', 'array'],
            'community_ids.*' => ['integer', Rule::exists('communities', 'id')->whereNull('deleted_at')],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_cover' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'title' => 'Judul',
            'slug' => 'Slug',
            'description' => 'Deskripsi',
            'starts_at' => 'Mulai',
            'ends_at' => 'Selesai',
            'location_type' => 'Tipe lokasi',
            'location_name' => 'Nama tempat',
            'location_address' => 'Alamat',
            'online_url' => 'Tautan acara daring',
            'registration_url' => 'Tautan pendaftaran',
            'status' => 'Status',
            'cover' => 'Gambar sampul',
            'community_ids' => 'Komunitas terkait',
            'community_ids.*' => 'Komunitas terkait',
        ];
    }

    public function status(): PublishStatus
    {
        return PublishStatus::from($this->validated('status'));
    }

    /**
     * Column values for the event row (cover handled by the controller).
     * Address fields that do not apply to the location type are cleared.
     *
     * @return array<string, mixed>
     */
    public function eventData(?Event $event = null): array
    {
        $type = LocationType::from($this->validated('location_type'));
        $physical = $type !== LocationType::Online;
        $virtual = $type !== LocationType::Offline;

        return [
            'title' => $this->validated('title'),
            'slug' => $this->validated('slug') ?? $event?->slug,
            'description' => $this->validated('description'),
            'starts_at' => $this->keepStoredMinute($event?->starts_at, $this->validated('starts_at')),
            'ends_at' => $this->keepStoredMinute($event?->ends_at, $this->validated('ends_at')),
            'location_type' => $type,
            'location_name' => $physical ? $this->validated('location_name') : null,
            'location_address' => $physical ? $this->validated('location_address') : null,
            'online_url' => $virtual ? $this->validated('online_url') : null,
            'registration_url' => $this->validated('registration_url'),
            'status' => $this->status(),
        ];
    }

    /**
     * @return list<int>
     */
    public function communityIds(): array
    {
        return array_values(array_map('intval', $this->validated('community_ids') ?? []));
    }
}
