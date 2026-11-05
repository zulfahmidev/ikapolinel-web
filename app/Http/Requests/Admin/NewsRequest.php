<?php

namespace App\Http\Requests\Admin;

use App\Enums\PublishStatus;
use App\Http\Requests\Admin\Concerns\KeepsStoredMinute;
use App\Models\News;
use App\Support\RichText;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class NewsRequest extends FormRequest
{
    use KeepsStoredMinute;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * Rich text is cleaned before validation, so content that is only
     * dangerous markup fails `required`.
     */
    protected function prepareForValidation(): void
    {
        $content = $this->input('content');

        $this->merge([
            'content' => is_string($content) && ! RichText::isEmpty($cleaned = RichText::sanitize($content)) ? $cleaned : null,
            'slug' => $this->filled('slug') ? $this->input('slug') : null,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var News|null $news */
        $news = $this->route('news');

        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash:ascii', Rule::unique('news', 'slug')->ignore($news?->id)],
            'excerpt' => ['required', 'string', 'max:300'],
            'content' => ['required', 'string'],
            'status' => ['required', Rule::enum(PublishStatus::class)],
            'published_at' => ['nullable', 'date'],
            'news_category_id' => ['nullable', 'integer', Rule::exists('news_categories', 'id')],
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
            'excerpt' => 'Ringkasan',
            'content' => 'Konten',
            'status' => 'Status',
            'published_at' => 'Tanggal terbit',
            'news_category_id' => 'Kategori',
            'community_ids' => 'Komunitas terkait',
            'community_ids.*' => 'Komunitas terkait',
            'cover' => 'Gambar sampul',
        ];
    }

    public function status(): PublishStatus
    {
        return PublishStatus::from($this->validated('status'));
    }

    /**
     * Column values for the news row (cover handled by the controller).
     *
     * @return array<string, mixed>
     */
    public function newsData(?News $news = null): array
    {
        $status = $this->status();
        $publishedAt = $this->validated('published_at');

        // An empty date keeps the existing date of published news; the model
        // fills `now()` when news is published without one.
        if ($publishedAt === null && $status === PublishStatus::Published) {
            $publishedAt = $news?->published_at;
        }

        $publishedAt = $this->keepStoredMinute($news?->published_at, $publishedAt);

        return [
            'title' => $this->validated('title'),
            'slug' => $this->validated('slug') ?? $news?->slug,
            'excerpt' => $this->validated('excerpt'),
            'content' => $this->validated('content'),
            'status' => $status,
            'published_at' => $publishedAt,
            'news_category_id' => $this->validated('news_category_id'),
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
