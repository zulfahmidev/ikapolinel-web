import { useLaravelReactI18n } from 'laravel-react-i18n';
import { useState } from 'react';
import { useField } from '@/components/site/field';
import { Select } from '@/components/site/select';

type MonthYearPickerProps = {
    /** `YYYY-MM` or null. */
    value: string | null;
    onChange: (value: string | null) => void;
    id?: string;
    minYear?: number;
    maxYear?: number;
    disabled?: boolean;
    className?: string;
};

type Parts = { month: string; year: string };

function split(value: string | null): Parts {
    const [year = '', month = ''] = value?.split('-') ?? [];

    return { month, year };
}

const monthFormatter = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    timeZone: 'UTC',
});

const monthOptions = Array.from({ length: 12 }, (_, index) => ({
    value: String(index + 1).padStart(2, '0'),
    label: monthFormatter.format(new Date(Date.UTC(2000, index, 1))),
}));

/** Month + year picker (work experience dates) made of two native selects. */
export function MonthYearPicker({
    value,
    onChange,
    id,
    minYear = 1970,
    maxYear = new Date().getFullYear(),
    disabled,
    className,
}: MonthYearPickerProps) {
    const { t } = useLaravelReactI18n();
    const field = useField();
    const baseId = id ?? field?.id;
    // Keeps a half-filled choice (only month or only year) while `value` is null.
    const [draft, setDraft] = useState<Parts>(() => split(value));
    const current = value ? split(value) : draft;

    const yearOptions = Array.from(
        { length: maxYear - minYear + 1 },
        (_, index) => {
            const year = String(maxYear - index);

            return { value: year, label: year };
        },
    );

    const update = (part: keyof Parts, next: string) => {
        const parts = { ...current, [part]: next };
        setDraft(parts);
        onChange(
            parts.month && parts.year ? `${parts.year}-${parts.month}` : null,
        );
    };

    return (
        <div className={className}>
            <div className="grid grid-cols-2 gap-2">
                <Select
                    id={baseId}
                    aria-label={t('components.month_year.month')}
                    options={monthOptions}
                    placeholder={t('components.month_year.month')}
                    value={current.month}
                    onChange={(event) => update('month', event.target.value)}
                    disabled={disabled}
                />
                <Select
                    id={baseId ? `${baseId}-year` : undefined}
                    aria-label={t('components.month_year.year')}
                    options={yearOptions}
                    placeholder={t('components.month_year.year')}
                    value={current.year}
                    onChange={(event) => update('year', event.target.value)}
                    disabled={disabled}
                />
            </div>
        </div>
    );
}
