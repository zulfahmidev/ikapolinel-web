<?php

namespace App\Http\Requests\Community;

use App\Http\Requests\Admin\NewsRequest as AdminNewsRequest;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Arr;

/**
 * News written by a community admin: the slug is generated and the post is
 * linked only to that community, so neither is accepted.
 */
class NewsRequest extends AdminNewsRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return Arr::except(parent::rules(), ['slug', 'community_ids', 'community_ids.*']);
    }
}
