<?php

namespace App\Enums;

enum CommunityJoinMode: string
{
    case Open = 'open';
    case Approval = 'approval';

    public function label(): string
    {
        return match ($this) {
            self::Open => 'Langsung bergabung',
            self::Approval => 'Dengan persetujuan admin',
        };
    }
}
