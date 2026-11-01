import { useLaravelReactI18n } from 'laravel-react-i18n';
import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ClipboardEvent, KeyboardEvent, ReactNode } from 'react';
import { Chip } from '@/components/site/chip';
import { useFieldControlProps } from '@/components/site/field';
import { cn } from '@/lib/utils';

export type EmailChip = {
    key: string;
    label: ReactNode;
    state: 'valid' | 'invalid' | 'checking';
};

type EmailChipInputProps = {
    chips: EmailChip[];
    onAdd: (email: string) => void;
    onRemove: (key: string) => void;
    /** Custom chip body (e.g. avatar + name with a preview card); the ✕ button is kept. */
    renderChip?: (chip: EmailChip) => ReactNode;
    /** Stops accepting new emails once reached. */
    max?: number;
    id?: string;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
};

const SEPARATORS = /[\s,;]+/;

/**
 * Type or paste emails; Enter, comma, or space turns the text into a chip.
 * Checking and validation are the parent's job (it owns `chips`).
 */
export function EmailChipInput({
    chips,
    onAdd,
    onRemove,
    renderChip,
    max,
    id,
    placeholder,
    disabled,
    className,
}: EmailChipInputProps) {
    const { t } = useLaravelReactI18n();
    const fieldProps = useFieldControlProps({ id });
    const inputRef = useRef<HTMLInputElement>(null);
    const [text, setText] = useState('');
    const full = max !== undefined && chips.length >= max;

    const commit = (raw: string) => {
        raw.split(SEPARATORS)
            .map((part) => part.trim())
            .filter(Boolean)
            .forEach((email) => onAdd(email));
        setText('');
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (['Enter', ',', ' ', ';'].includes(event.key)) {
            event.preventDefault();
            commit(text);
        } else if (
            event.key === 'Backspace' &&
            text === '' &&
            chips.length > 0
        ) {
            onRemove(chips[chips.length - 1].key);
        }
    };

    const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
        const pasted = event.clipboardData.getData('text');

        if (SEPARATORS.test(pasted.trim())) {
            event.preventDefault();
            commit(`${text} ${pasted}`);
        }
    };

    return (
        <div
            onClick={() => inputRef.current?.focus()}
            className={cn(
                'flex min-h-11 flex-wrap items-center gap-2 rounded-lg border border-border bg-background px-2 py-1.5 transition-colors duration-150 focus-within:border-ink focus-within:ring-2 focus-within:ring-primary',
                fieldProps['aria-invalid'] && 'border-destructive',
                disabled && 'bg-surface',
                className,
            )}
        >
            {chips.map((chip) => (
                <Chip
                    key={chip.key}
                    removeLabel={t('components.chip.remove', {
                        label: chip.key,
                    })}
                    onRemove={() => onRemove(chip.key)}
                    className={cn(
                        chip.state === 'invalid' && 'border-destructive',
                    )}
                >
                    {renderChip ? (
                        renderChip(chip)
                    ) : (
                        <span className="truncate">{chip.label}</span>
                    )}
                    {chip.state === 'valid' && (
                        <CircleCheck
                            className="size-4 shrink-0 text-success"
                            strokeWidth={2}
                            aria-label={t('components.email_chip.valid')}
                        />
                    )}
                    {chip.state === 'invalid' && (
                        <CircleAlert
                            className="size-4 shrink-0 text-destructive"
                            strokeWidth={2}
                            aria-label={t('components.email_chip.invalid')}
                        />
                    )}
                    {chip.state === 'checking' && (
                        <LoaderCircle
                            className="size-4 shrink-0 animate-spin text-body"
                            strokeWidth={2}
                            aria-label={t('components.email_chip.checking')}
                        />
                    )}
                </Chip>
            ))}
            <input
                ref={inputRef}
                type="email"
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={onKeyDown}
                onPaste={onPaste}
                onBlur={() => commit(text)}
                placeholder={full ? undefined : placeholder}
                disabled={disabled || full}
                {...fieldProps}
                className="min-h-9 min-w-40 flex-1 bg-transparent px-1 text-base text-ink outline-none placeholder:text-body"
            />
        </div>
    );
}
