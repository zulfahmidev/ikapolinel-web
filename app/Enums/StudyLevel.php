<?php

namespace App\Enums;

enum StudyLevel: string
{
    case D3 = 'd3';
    case D4 = 'd4';
    case AppliedMaster = 'applied_master';

    public function label(): string
    {
        return __('enums.study_level.'.$this->value);
    }
}
