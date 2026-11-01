import * as PopoverPrimitive from '@radix-ui/react-popover';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { inputClasses, useFieldControlProps } from '@/components/site/field';
import { cn } from '@/lib/utils';
import type { Option } from '@/types';

type ComboboxProps<V extends string | number> = {
    options: Option<V>[];
    value: V | null;
    onChange: (value: V | null) => void;
    id?: string;
    /** Submits the value through a hidden input in native forms. */
    name?: string;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    disabled?: boolean;
    className?: string;
};

/** Searchable single select: a button that opens a filterable listbox. */
export function Combobox<V extends string | number>({
    options,
    value,
    onChange,
    id,
    name,
    placeholder,
    searchPlaceholder,
    emptyText,
    disabled,
    className,
}: ComboboxProps<V>) {
    const { t } = useLaravelReactI18n();
    const fieldProps = useFieldControlProps({ id });
    const listId = useId();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);

    const selected = options.find((option) => option.value === value) ?? null;
    const needle = query.trim().toLocaleLowerCase('id');
    const filtered = needle
        ? options.filter((option) =>
              option.label.toLocaleLowerCase('id').includes(needle),
          )
        : options;
    const activeIndex = Math.min(active, Math.max(filtered.length - 1, 0));

    const changeOpen = (next: boolean) => {
        setOpen(next);
        setQuery('');
        setActive(
            Math.max(
                options.findIndex((option) => option.value === value),
                0,
            ),
        );
    };

    const choose = (option: Option<V>) => {
        onChange(option.value);
        changeOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive(Math.min(activeIndex + 1, filtered.length - 1));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive(Math.max(activeIndex - 1, 0));
        } else if (event.key === 'Enter') {
            event.preventDefault();

            if (filtered[activeIndex]) {
                choose(filtered[activeIndex]);
            }
        }
    };

    return (
        <PopoverPrimitive.Root open={open} onOpenChange={changeOpen}>
            <PopoverPrimitive.Trigger asChild disabled={disabled}>
                <button
                    type="button"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={listId}
                    {...fieldProps}
                    className={cn(
                        inputClasses,
                        'flex items-center justify-between gap-2 text-left',
                        className,
                    )}
                >
                    <span className={cn('truncate', !selected && 'text-body')}>
                        {selected?.label ??
                            placeholder ??
                            t('components.combobox.placeholder')}
                    </span>
                    <ChevronsUpDown
                        className="size-5 shrink-0 text-body"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                </button>
            </PopoverPrimitive.Trigger>
            {name && <input type="hidden" name={name} value={value ?? ''} />}
            <PopoverPrimitive.Portal>
                <PopoverPrimitive.Content
                    align="start"
                    sideOffset={6}
                    collisionPadding={16}
                    className="z-50 w-(--radix-popover-trigger-width) min-w-60 rounded-xl border border-border bg-background p-1.5 shadow-lg data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
                >
                    <input
                        type="text"
                        autoFocus
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setActive(0);
                        }}
                        onKeyDown={onKeyDown}
                        placeholder={
                            searchPlaceholder ?? t('components.combobox.search')
                        }
                        aria-controls={listId}
                        aria-activedescendant={
                            filtered[activeIndex]
                                ? `${listId}-${activeIndex}`
                                : undefined
                        }
                        className={cn(inputClasses, 'mb-1.5')}
                    />
                    <ul
                        id={listId}
                        role="listbox"
                        className="max-h-64 overflow-y-auto"
                    >
                        {filtered.length === 0 && (
                            <li className="px-3 py-3 text-sm text-body">
                                {emptyText ?? t('components.combobox.empty')}
                            </li>
                        )}
                        {filtered.map((option, index) => {
                            const isSelected = option.value === value;

                            return (
                                <li
                                    key={option.value}
                                    id={`${listId}-${index}`}
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => choose(option)}
                                    onMouseMove={() => setActive(index)}
                                    className={cn(
                                        'flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-ink',
                                        index === activeIndex && 'bg-surface',
                                    )}
                                >
                                    <Check
                                        className={cn(
                                            'size-4 shrink-0',
                                            isSelected
                                                ? 'opacity-100'
                                                : 'opacity-0',
                                        )}
                                        strokeWidth={2.5}
                                        aria-hidden="true"
                                    />
                                    <span className="truncate">
                                        {option.label}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </PopoverPrimitive.Content>
            </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
    );
}
