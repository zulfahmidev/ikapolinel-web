<?php

namespace App\Enums;

enum RoleName: string
{
    case Admin = 'admin';
    case SuperAdmin = 'superadmin';

    public function label(): string
    {
        return __('enums.role.'.$this->value);
    }
}
