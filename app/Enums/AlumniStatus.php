<?php

namespace App\Enums;

/**
 * `alumni_profiles.status`. Being an alumnus is this status (`verified`),
 * never a role (docs/DESIGN.md 4.7).
 */
enum AlumniStatus: string
{
    case Unverified = 'unverified';
    case Pending = 'pending';
    case Verified = 'verified';
    case Rejected = 'rejected';
    case Revoked = 'revoked';
}
