<?php

namespace App\Enums;

enum LocationType: string
{
    case Offline = 'offline';
    case Online = 'online';
    case Hybrid = 'hybrid';
}
