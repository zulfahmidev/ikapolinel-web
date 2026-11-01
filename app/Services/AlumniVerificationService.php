<?php

namespace App\Services;

use App\Enums\AlumniStatus;
use App\Enums\AuditAction;
use App\Enums\RecommendationStatus;
use App\Models\AlumniProfile;
use App\Models\RecommendationRequest;
use App\Models\User;
use DomainException;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Alumni verification by recommendations (docs/DESIGN.md 4.7). All state
 * changes run in DB transactions; evaluation locks the alumni profile so
 * recommenders answering at the same time cannot double-verify.
 *
 * User-facing input problems throw ValidationException on
 * `recommender_emails`; admin rule violations throw DomainException.
 */
class AlumniVerificationService
{
    /** Most requests waiting or approved at once. */
    public const MAX_ACTIVE = 5;

    /** Most requests in one application, replacements included. */
    public const MAX_TOTAL_REQUESTS = 10;

    public const EXPIRY_DAYS = 14;

    private const FIELD = 'recommender_emails';

    public function __construct(private AuditLogger $audit) {}

    public function requiredRecommendations(): int
    {
        return (int) settings('alumni.required_recommendations');
    }

    /** Emails needed to apply: max(3, threshold). */
    public function minimumEmails(): int
    {
        return max(3, $this->requiredRecommendations());
    }

    public function normalizeEmail(string $email): string
    {
        return mb_strtolower(trim($email));
    }

    /**
     * May use the email check and apply (or add recommenders while pending):
     * verified email, complete PNL education, not verified or revoked.
     */
    public function isEligible(User $user): bool
    {
        $profile = $user->alumniProfile;

        return $user->hasVerifiedEmail()
            && $profile !== null
            && $profile->hasCompletePnlEducation()
            && in_array($profile->status, [AlumniStatus::Unverified, AlumniStatus::Rejected, AlumniStatus::Pending], true);
    }

    /**
     * Preview for one typed email. Only photo, name, email, major, study
     * programme and intake are revealed, whatever the privacy settings.
     *
     * @return array{valid: bool, reason?: 'not_alumni'|'self'|'not_eligible', preview?: array{photo_url: ?string, name: string, email: string, major: string, study_program: string, entry_year: int}}
     */
    public function checkEmail(User $applicant, string $email): array
    {
        if (! $this->isEligible($applicant)) {
            return ['valid' => false, 'reason' => 'not_eligible'];
        }

        $email = $this->normalizeEmail($email);

        if ($email === $this->normalizeEmail($applicant->email)) {
            return ['valid' => false, 'reason' => 'self'];
        }

        $recommender = $this->findVerifiedAlumnus($email);

        if ($recommender === null) {
            return ['valid' => false, 'reason' => 'not_alumni'];
        }

        /** @var AlumniProfile $alumni */
        $alumni = $recommender->alumniProfile;

        return [
            'valid' => true,
            'preview' => [
                'photo_url' => $recommender->profilePhotoUrl(),
                'name' => $recommender->name,
                'email' => $email,
                'major' => $alumni->major->name,
                'study_program' => $alumni->studyProgram->name,
                'entry_year' => $alumni->entry_year,
            ],
        ];
    }

    /**
     * Start (or restart after a rejection) an application with
     * minimumEmails()..MAX_ACTIVE recommender emails.
     *
     * @param  array<int, mixed>  $emails
     */
    public function submit(User $applicant, array $emails): AlumniProfile
    {
        $profile = $applicant->alumniProfile;

        if ($profile === null || ! $profile->hasCompletePnlEducation() || ! $applicant->hasVerifiedEmail()) {
            throw $this->invalid(__('alumni.errors.not_eligible'));
        }

        if (! in_array($profile->status, [AlumniStatus::Unverified, AlumniStatus::Rejected], true)) {
            throw $this->invalid(__('alumni.errors.already_applied'));
        }

        $recommenders = $this->resolveRecommenders($applicant, $emails, $this->minimumEmails(), self::MAX_ACTIVE);

        DB::transaction(function () use ($profile, $recommenders) {
            /** @var AlumniProfile $locked */
            $locked = AlumniProfile::query()->lockForUpdate()->findOrFail($profile->id);

            if (! in_array($locked->status, [AlumniStatus::Unverified, AlumniStatus::Rejected], true)) {
                throw $this->invalid(__('alumni.errors.already_applied'));
            }

            $locked->forceFill(['status' => AlumniStatus::Pending, 'submitted_at' => now()])->save();
            $this->ask($locked, $recommenders);
            $this->audit->log(AuditAction::AlumniApplicationSubmitted, $locked);
            $profile->setRawAttributes($locked->getAttributes(), true);
        });

        return $profile;
    }

    /**
     * Add or replace recommenders while the application is pending: active
     * (waiting or approved) stays ≤ MAX_ACTIVE, all requests ≤ MAX_TOTAL_REQUESTS.
     *
     * @param  array<int, mixed>  $emails
     */
    public function addRecommenders(User $applicant, array $emails): void
    {
        $profile = $applicant->alumniProfile;

        if ($profile === null || $profile->status !== AlumniStatus::Pending) {
            throw $this->invalid(__('alumni.errors.not_pending'));
        }

        DB::transaction(function () use ($applicant, $profile, $emails) {
            /** @var AlumniProfile $locked */
            $locked = AlumniProfile::query()->lockForUpdate()->findOrFail($profile->id);
            $current = $locked->currentRequests()->get();
            $active = $current->filter(fn (RecommendationRequest $r) => $r->status === RecommendationStatus::Approved || $r->isAwaitingResponse())->count();

            $recommenders = $this->resolveRecommenders($applicant, $emails, 1, max(0, self::MAX_ACTIVE - $active), activeError: true);

            $asked = $recommenders->first(fn (User $user) => $current->contains('recommender_id', $user->id));
            if ($asked !== null) {
                throw $this->invalid(__('alumni.errors.already_asked', ['email' => $asked->email]));
            }

            if ($current->count() + $recommenders->count() > self::MAX_TOTAL_REQUESTS) {
                throw $this->invalid(__('alumni.errors.too_many_total', ['max' => self::MAX_TOTAL_REQUESTS]));
            }

            $this->ask($locked, $recommenders);
        });
    }

    /**
     * "Rekomendasikan": counts towards the threshold.
     *
     * @throws AuthorizationException
     */
    public function approve(RecommendationRequest $request, User $recommender): void
    {
        $profile = DB::transaction(function () use ($request, $recommender) {
            $locked = $this->lockForResponse($request, $recommender);
            $locked->forceFill(['status' => RecommendationStatus::Approved, 'responded_at' => now()])->save();

            return $locked->alumniProfile;
        });

        $request->refresh();
        $this->evaluate($profile);
    }

    /**
     * "Lewati": not counted; the applicant only sees "Tidak dapat merekomendasikan".
     *
     * @throws AuthorizationException
     */
    public function skip(RecommendationRequest $request, User $recommender): void
    {
        DB::transaction(function () use ($request, $recommender) {
            $this->lockForResponse($request, $recommender)
                ->forceFill(['status' => RecommendationStatus::Skipped, 'responded_at' => now()])
                ->save();
        });

        $request->refresh();
    }

    /**
     * Whether `$user` may answer this request right now.
     */
    public function canRespond(RecommendationRequest $request, User $user): bool
    {
        return $request->recommender_id === $user->id
            && $request->isAwaitingResponse()
            && $user->isVerifiedAlumni()
            && $request->alumniProfile->status === AlumniStatus::Pending;
    }

    /** Approvals in the current application. */
    public function approvedCount(AlumniProfile $profile): int
    {
        return $profile->currentRequests()->where('status', RecommendationStatus::Approved)->count();
    }

    /**
     * Verify a pending application once approvals reach the threshold.
     * Idempotent: returns true only when this call verified it.
     */
    public function evaluate(AlumniProfile $profile): bool
    {
        return DB::transaction(function () use ($profile) {
            /** @var AlumniProfile $locked */
            $locked = AlumniProfile::query()->lockForUpdate()->findOrFail($profile->id);

            if ($locked->status !== AlumniStatus::Pending || $this->approvedCount($locked) < $this->requiredRecommendations()) {
                return false;
            }

            $locked->forceFill([
                'status' => AlumniStatus::Verified,
                'verified_at' => now(),
                'verified_via' => 'recommendation',
            ])->save();
            $this->cancelWaiting($locked);
            $this->audit->log(AuditAction::AlumniAutoVerified, $locked);

            return true;
        });
    }

    /**
     * Re-run evaluation for every pending application (threshold changed).
     *
     * @return int Applications verified by this run.
     */
    public function reevaluatePending(): int
    {
        $verified = 0;

        AlumniProfile::query()
            ->where('status', AlumniStatus::Pending)
            ->eachById(function (AlumniProfile $profile) use (&$verified) {
                $verified += (int) $this->evaluate($profile);
            });

        return $verified;
    }

    /**
     * Manual verification (bootstrap and special cases) for unverified,
     * pending or rejected users with complete PNL education.
     */
    public function adminVerify(User $user, ?string $note = null): void
    {
        $profile = $user->alumniProfile;

        if ($profile === null || ! $profile->hasCompletePnlEducation()) {
            throw new DomainException(__('alumni.admin_errors.no_pnl'));
        }

        DB::transaction(function () use ($profile, $note) {
            /** @var AlumniProfile $locked */
            $locked = AlumniProfile::query()->lockForUpdate()->findOrFail($profile->id);

            if (! in_array($locked->status, [AlumniStatus::Unverified, AlumniStatus::Pending, AlumniStatus::Rejected], true)) {
                throw new DomainException(__('alumni.admin_errors.cannot_verify'));
            }

            $locked->forceFill([
                'status' => AlumniStatus::Verified,
                'verified_at' => now(),
                'verified_via' => 'admin',
            ])->save();
            $this->cancelWaiting($locked);
            $this->audit->log(AuditAction::AlumniAdminVerified, $locked, $this->note($note));
        });
    }

    public function adminReject(AlumniProfile $profile, ?string $note = null): void
    {
        DB::transaction(function () use ($profile, $note) {
            /** @var AlumniProfile $locked */
            $locked = AlumniProfile::query()->lockForUpdate()->findOrFail($profile->id);

            if ($locked->status !== AlumniStatus::Pending) {
                throw new DomainException(__('alumni.admin_errors.cannot_reject'));
            }

            $locked->forceFill(['status' => AlumniStatus::Rejected])->save();
            $this->cancelWaiting($locked);
            $this->audit->log(AuditAction::AlumniAdminRejected, $locked, $this->note($note));
        });
    }

    /**
     * Revoke a verified alumnus. Requests waiting for *their* answer are
     * cancelled, so applicants see "Tidak dapat merekomendasikan" and can
     * replace them. Recommendations they already gave stay on record.
     */
    public function revoke(AlumniProfile $profile, ?string $note = null): void
    {
        DB::transaction(function () use ($profile, $note) {
            /** @var AlumniProfile $locked */
            $locked = AlumniProfile::query()->lockForUpdate()->findOrFail($profile->id);

            if ($locked->status !== AlumniStatus::Verified) {
                throw new DomainException(__('alumni.admin_errors.cannot_revoke'));
            }

            $locked->forceFill(['status' => AlumniStatus::Revoked])->save();
            RecommendationRequest::query()
                ->where('recommender_id', $locked->user_id)
                ->where('status', RecommendationStatus::Pending)
                ->update(['status' => RecommendationStatus::Cancelled, 'updated_at' => now()]);
            $this->audit->log(AuditAction::AlumniRevoked, $locked, $this->note($note));
        });

        $profile->refresh();
    }

    /**
     * @return int Requests marked expired.
     */
    public function expireOverdue(): int
    {
        return RecommendationRequest::query()
            ->where('status', RecommendationStatus::Pending)
            ->where('expires_at', '<', now())
            ->update(['status' => RecommendationStatus::Expired, 'updated_at' => now()]);
    }

    /**
     * Normalise, de-duplicate and resolve emails to verified alumni.
     *
     * @param  array<int, mixed>  $emails
     * @return Collection<int, User>
     */
    private function resolveRecommenders(User $applicant, array $emails, int $min, int $max, bool $activeError = false): Collection
    {
        $normalized = collect($emails)
            ->filter(fn ($email) => is_string($email))
            ->map(fn (string $email) => $this->normalizeEmail($email))
            ->filter()
            ->values();

        if ($normalized->duplicates()->isNotEmpty()) {
            throw $this->invalid(__('alumni.errors.duplicate'));
        }

        if ($normalized->count() > $max && $activeError) {
            throw $this->invalid(__('alumni.errors.too_many_active', ['max' => self::MAX_ACTIVE]));
        }

        if ($normalized->count() < $min || $normalized->count() > $max) {
            throw $this->invalid(__('alumni.errors.count', ['min' => $min, 'max' => $max]));
        }

        $own = $this->normalizeEmail($applicant->email);

        return $normalized->map(function (string $email) use ($own) {
            if ($email === $own) {
                throw $this->invalid(__('alumni.errors.self'));
            }

            return $this->findVerifiedAlumnus($email)
                ?? throw $this->invalid(__('alumni.errors.not_alumni_email', ['email' => $email]));
        });
    }

    private function findVerifiedAlumnus(string $email): ?User
    {
        $user = User::query()
            ->where('email', $email)
            ->with(['alumniProfile.major', 'alumniProfile.studyProgram', 'profile'])
            ->first();

        return $user?->isVerifiedAlumni() ? $user : null;
    }

    /**
     * Create the requests; someone asked in an earlier (rejected) application
     * gets their row re-opened, which moves it into this application.
     *
     * @param  Collection<int, User>  $recommenders
     */
    private function ask(AlumniProfile $profile, Collection $recommenders): void
    {
        foreach ($recommenders as $recommender) {
            $request = RecommendationRequest::query()->firstOrNew([
                'alumni_profile_id' => $profile->id,
                'recommender_id' => $recommender->id,
            ]);

            $request->forceFill([
                'recommender_email' => $this->normalizeEmail($recommender->email),
                'status' => RecommendationStatus::Pending,
                'responded_at' => null,
                'expires_at' => now()->addDays(self::EXPIRY_DAYS),
                'created_at' => now(),
            ])->save();
        }
    }

    private function cancelWaiting(AlumniProfile $profile): void
    {
        $profile->currentRequests()
            ->where('status', RecommendationStatus::Pending)
            ->update(['status' => RecommendationStatus::Cancelled, 'updated_at' => now()]);
    }

    /**
     * @throws AuthorizationException
     */
    private function lockForResponse(RecommendationRequest $request, User $recommender): RecommendationRequest
    {
        /** @var RecommendationRequest $locked */
        $locked = RecommendationRequest::query()->with('alumniProfile')->lockForUpdate()->findOrFail($request->id);

        if (! $this->canRespond($locked, $recommender)) {
            throw new AuthorizationException;
        }

        return $locked;
    }

    /**
     * @return array<string, string>
     */
    private function note(?string $note): array
    {
        $note = trim((string) $note);

        return $note === '' ? [] : ['note' => mb_substr($note, 0, 500)];
    }

    private function invalid(string $message): ValidationException
    {
        return ValidationException::withMessages([self::FIELD => $message]);
    }
}
