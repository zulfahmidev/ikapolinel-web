<?php

namespace App\Http\Requests\Account;

use App\Services\AlumniVerificationService;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * `recommender_emails[]`, normalised (trimmed, lowercase) before validation.
 * Count, duplicates and "is a verified alumnus" are checked by
 * AlumniVerificationService so every rule reports on `recommender_emails`.
 */
class RecommenderEmailsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $emails = $this->input('recommender_emails');
        $service = app(AlumniVerificationService::class);

        $this->merge([
            'recommender_emails' => is_array($emails)
                ? array_values(array_filter(array_map(fn ($email) => is_string($email) ? $service->normalizeEmail($email) : null, $emails)))
                : $emails,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'recommender_emails' => ['required', 'array', 'max:'.AlumniVerificationService::MAX_TOTAL_REQUESTS],
            'recommender_emails.*' => ['string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'recommender_emails' => __('alumni.fields.recommender_emails'),
            'recommender_emails.*' => __('alumni.fields.recommender_email'),
        ];
    }

    /**
     * @return list<string>
     */
    public function emails(): array
    {
        /** @var list<string> */
        return $this->validated('recommender_emails');
    }
}
