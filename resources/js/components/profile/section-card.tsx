import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Pencil, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from '@/components/site/card';
import { IconButton } from '@/components/site/icon-button';
import { cn } from '@/lib/utils';

type SectionCardProps = {
    title: string;
    /** Opens the edit modal; the pencil shows only when set. */
    onEdit?: () => void;
    /** Adds a new entry (experience, education). */
    onAdd?: () => void;
    className?: string;
    children: ReactNode;
};

/** A profile section card: title, optional ＋ / ✏ actions, content. */
export function SectionCard({
    title,
    onEdit,
    onAdd,
    className,
    children,
}: SectionCardProps) {
    const { t } = useLaravelReactI18n();

    return (
        <Card className={cn('p-5 md:p-6', className)}>
            <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-ink md:text-xl">
                    {title}
                </h2>
                <div className="-mr-2 flex shrink-0 items-center">
                    {onAdd && (
                        <IconButton
                            icon={Plus}
                            label={t('profile.add_to', { section: title })}
                            onClick={onAdd}
                        />
                    )}
                    {onEdit && (
                        <IconButton
                            icon={Pencil}
                            label={t('profile.edit_section', {
                                section: title,
                            })}
                            onClick={onEdit}
                        />
                    )}
                </div>
            </div>
            {children}
        </Card>
    );
}
