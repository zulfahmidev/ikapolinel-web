import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { Option } from '@/types';

/**
 * Searchable multi-select (Popover + Command); selected items show as badges.
 */
export function MultiSelectCombobox({
    options,
    value,
    onChange,
    placeholder,
    id,
    invalid,
}: {
    options: Option[];
    value: number[];
    onChange: (value: number[]) => void;
    placeholder?: string;
    id?: string;
    invalid?: boolean;
}) {
    const { t } = useLaravelReactI18n();
    const [open, setOpen] = useState(false);
    const selected = options.filter((option) => value.includes(option.value));

    const toggle = (optionValue: number) =>
        onChange(
            value.includes(optionValue)
                ? value.filter((v) => v !== optionValue)
                : [...value, optionValue],
        );

    return (
        <div className="flex flex-col gap-2">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        id={id}
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        aria-invalid={invalid}
                        className="h-11 w-full justify-between font-normal md:h-9"
                    >
                        <span
                            className={cn(
                                'truncate',
                                selected.length === 0 &&
                                    'text-muted-foreground',
                            )}
                        >
                            {selected.length > 0
                                ? t('admin.common.selected_count', {
                                      count: String(selected.length),
                                  })
                                : (placeholder ??
                                  t('admin.common.select_placeholder'))}
                        </span>
                        <ChevronsUpDown className="opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className="w-(--radix-popover-trigger-width) p-0"
                    align="start"
                >
                    <Command>
                        <CommandInput
                            placeholder={t('admin.common.search_placeholder')}
                        />
                        <CommandList>
                            <CommandEmpty>
                                {t('admin.common.nothing_found')}
                            </CommandEmpty>
                            <CommandGroup>
                                {options.map((option) => (
                                    <CommandItem
                                        key={option.value}
                                        value={`${option.label} ${option.value}`}
                                        className="min-h-11 md:min-h-8"
                                        onSelect={() => toggle(option.value)}
                                    >
                                        <Check
                                            className={cn(
                                                value.includes(option.value)
                                                    ? 'opacity-100'
                                                    : 'opacity-0',
                                            )}
                                        />
                                        {option.label}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
            {selected.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {selected.map((option) => (
                        <Badge
                            key={option.value}
                            variant="outline"
                            className="gap-1 bg-surface py-1 pr-1 text-ink"
                        >
                            {option.label}
                            <button
                                type="button"
                                className="rounded-sm p-0.5 hover:bg-border"
                                aria-label={`${t('admin.common.remove')} ${option.label}`}
                                onClick={() => toggle(option.value)}
                            >
                                <X className="size-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    );
}
