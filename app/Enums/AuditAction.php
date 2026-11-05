<?php

namespace App\Enums;

/**
 * Every action written to `audit_logs`. Values are `area.verb` so the admin
 * panel can filter by area prefix (docs/DESIGN.md 4.9).
 */
enum AuditAction: string
{
    case NewsCreated = 'news.created';
    case NewsUpdated = 'news.updated';
    case NewsDeleted = 'news.deleted';
    case NewsPublished = 'news.published';
    case NewsUnpublished = 'news.unpublished';
    case EventCreated = 'event.created';
    case EventUpdated = 'event.updated';
    case EventDeleted = 'event.deleted';
    case EventPublished = 'event.published';
    case EventUnpublished = 'event.unpublished';
    case CommunityCreated = 'community.created';
    case CommunityUpdated = 'community.updated';
    case CommunityDeleted = 'community.deleted';
    case CommunityCategoryCreated = 'community_category.created';
    case CommunityCategoryUpdated = 'community_category.updated';
    case CommunityCategoryDeleted = 'community_category.deleted';
    case JobCreated = 'job.created';
    case JobUpdated = 'job.updated';
    case JobDeleted = 'job.deleted';
    case JobPublished = 'job.published';
    case JobUnpublished = 'job.unpublished';
    case NewsCategoryCreated = 'news_category.created';
    case NewsCategoryUpdated = 'news_category.updated';
    case NewsCategoryDeleted = 'news_category.deleted';
    case MajorCreated = 'major.created';
    case MajorUpdated = 'major.updated';
    case MajorDeleted = 'major.deleted';
    case StudyProgramCreated = 'study_program.created';
    case StudyProgramUpdated = 'study_program.updated';
    case StudyProgramDeleted = 'study_program.deleted';
    case UserAdminGranted = 'user.admin_granted';
    case UserAdminRevoked = 'user.admin_revoked';
    case AlumniApplicationSubmitted = 'alumni.application_submitted';
    case AlumniAutoVerified = 'alumni.auto_verified';
    case AlumniAdminVerified = 'alumni.admin_verified';
    case AlumniAdminRejected = 'alumni.admin_rejected';
    case AlumniRevoked = 'alumni.revoked';
    case SettingUpdated = 'setting.updated';
    case SecurityEmailCheckThrottled = 'security.email_check_throttled';

    public function area(): string
    {
        return explode('.', $this->value, 2)[0];
    }
}
