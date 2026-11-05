<?php

namespace App\Http\Requests\Community;

use App\Http\Requests\Admin\EventRequest as AdminEventRequest;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Arr;

/**
 * Event made by a community admin: the slug is generated and the event is
 * linked only to that community, so neither is accepted.
 */
class EventRequest extends AdminEventRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return Arr::except(parent::rules(), ['slug', 'community_ids', 'community_ids.*']);
    }
}
