import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Avatar } from '@/components/site/avatar';
import type { RecommenderPreview } from '@/types';

/** Photo, name, email, major & programme, intake — nothing more (DESIGN.md 4.7). */
export function RecommenderPreviewCard({
    preview,
}: {
    preview: RecommenderPreview;
}) {
    const { t } = useLaravelReactI18n();

    return (
        <div className="flex gap-3">
            <Avatar src={preview.photo_url} name={preview.name} size="md" />
            <div className="flex min-w-0 flex-col text-sm">
                <span className="font-semibold text-ink">{preview.name}</span>
                <span className="break-all text-body">{preview.email}</span>
                <span className="mt-1 text-body">{preview.study_program}</span>
                <span className="text-body">
                    {t('alumni.preview.major_year', {
                        major: preview.major,
                        year: String(preview.entry_year),
                    })}
                </span>
            </div>
        </div>
    );
}
