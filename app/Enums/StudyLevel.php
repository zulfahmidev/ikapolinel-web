<?php

namespace App\Enums;

enum StudyLevel: string
{
    case D3 = 'd3';
    case D4 = 'd4';
    case AppliedMaster = 'applied_master';

    public function label(): string
    {
        return match ($this) {
            self::D3 => 'D3',
            self::D4 => 'D4/Sarjana Terapan',
            self::AppliedMaster => 'Magister Terapan',
        };
    }
}
