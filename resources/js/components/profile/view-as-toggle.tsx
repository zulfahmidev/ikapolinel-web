import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Eye } from 'lucide-react';
import { Card } from '@/components/site/card';
import { show as profileShow } from '@/routes/profile';

/** Opens Profil Saya as another verified alumnus would see it. */
export function ViewAsToggle() {
    const { t } = useLaravelReactI18n();

    return (
        <Card className="p-5">
            <Link
                href={profileShow({ query: { view_as: 'alumni' } })}
                className="flex min-h-11 items-start gap-3 text-ink"
            >
                <Eye
                    className="mt-0.5 size-5 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
                <span className="flex flex-col">
                    <span className="font-bold underline decoration-primary decoration-2 underline-offset-4">
                        {t('profile.view_as.title')}
                    </span>
                    <span className="mt-1 text-sm text-body">
                        {t('profile.view_as.description')}
                    </span>
                </span>
            </Link>
        </Card>
    );
}
