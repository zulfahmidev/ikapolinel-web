<?php

namespace App\Http\Requests\Settings;

use App\Concerns\ProfileValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class AccountUpdateRequest extends FormRequest
{
    use ProfileValidationRules;

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['username' => __('settings.account.username')];
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            ...$this->profileRules($this->user()->id),
            // Sent by the account page; other callers may leave it out.
            'username' => ['sometimes', ...$this->usernameRules($this->user()->id)],
        ];
    }
}
