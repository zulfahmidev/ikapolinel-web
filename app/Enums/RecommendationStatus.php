<?php

namespace App\Enums;

/**
 * `recommendation_requests.status`. Applicants never see skipped/expired/
 * cancelled apart: all three read "Tidak dapat merekomendasikan".
 */
enum RecommendationStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';
    case Skipped = 'skipped';
    case Expired = 'expired';
    case Cancelled = 'cancelled';
}
