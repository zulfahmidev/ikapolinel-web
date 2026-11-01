import { useLaravelReactI18n } from 'laravel-react-i18n';
import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Chip } from '@/components/site/chip';
import { useFieldControlProps } from '@/components/site/field';
import { cn } from '@/lib/utils';

type TagInputProps = {
    value: string[];
    onChange: (value: string[]) => void;
    max: number;
    id?: string;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
};

/** Free-text tags (skills): Enter or comma adds, Backspace on empty removes the last. */
export function TagInput({
    value,
    onChange,
    max,
    id,
    placeholder,
    disabled,
    className,
}: TagInputProps) {
    const { t } = useLaravelReactI18n();
    const fieldProps = useFieldControlProps({ id });
    const inputRef = useRef<HTMLInputElement>(null);
    const [text, setText] = useState('');
    const full = value.length >= max;

    const add = (raw: string) => {
        const tag = raw.trim().replace(/\s+/g, ' ');
        const exists = value.some(
            (item) =>
                item.toLocaleLowerCase('id') === tag.toLocaleLowerCase('id'),
        );

        if (tag && !exists && !full) {
            onChange([...value, tag]);
        }

        setText('');
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            add(text);
        } else if (
            event.key === 'Backspace' &&
            text === '' &&
            value.length > 0
        ) {
            onChange(value.slice(0, -1));
        }
    };

    return (
        <div className={className}>
            <div
                onClick={() => inputRef.current?.focus()}
                className={cn(
                    'flex min-h-11 flex-wrap items-center gap-2 rounded-lg border border-border bg-background px-2 py-1.5 transition-colors duration-150 focus-within:border-ink focus-within:ring-2 focus-within:ring-primary',
                    fieldProps['aria-invalid'] && 'border-destructive',
                    disabled && 'bg-surface',
                )}
            >
                {value.map((tag) => (
                    <Chip
                        key={tag}
                        removeLabel={t('components.chip.remove', {
                            label: tag,
                        })}
                        onRemove={() =>
                            onChange(value.filter((item) => item !== tag))
                        }
                    >
                        <span className="truncate">{tag}</span>
                    </Chip>
                ))}
                <input
                    ref={inputRef}
                    type="text"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    onKeyDown={onKeyDown}
                    onBlur={() => add(text)}
                    placeholder={full ? undefined : placeholder}
                    disabled={disabled || full}
                    {...fieldProps}
                    className="min-h-9 min-w-32 flex-1 bg-transparent px-1 text-base text-ink outline-none placeholder:text-body"
                />
            </div>
            <p className="mt-1 text-right text-sm text-body" aria-live="polite">
                {t('components.tag_input.count', {
                    count: String(value.length),
                    max: String(max),
                })}
            </p>
        </div>
    );
}
