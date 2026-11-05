<?php

namespace App\Enums;

enum RoleName: string
{
    case Admin = 'admin';
    case SuperAdmin = 'superadmin';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::SuperAdmin => 'Superadmin',
        };
    }
}
