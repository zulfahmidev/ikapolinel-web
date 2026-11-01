import { useLaravelReactI18n } from 'laravel-react-i18n';
import { CalendarIcon, X } from 'lucide-react';
import { useState } from 'react';
import { id as localeId } from 'react-day-picker/locale';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const pad = (n: number) => String(n).padStart(2, '0');

/** `YYYY-MM-DDTHH:mm` → [date, time] (local time, no timezone shifts). */
function split(value: string | null): [Date | undefined, string] {
    if (!value) {
        return [undefined, '08:00'];
    }

    const [datePart, timePart = '00:00'] = value.split('T');
    const [y, m, d] = datePart.split('-').map(Number);

    return [new Date(y, m - 1, d), timePart.slice(0, 5)];
}

function join(date: Date, time: string): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${time}`;
}

/**
 * Date (Popover + Calendar) and time (input) picker. Value format is
 * `YYYY-MM-DDTHH:mm`, or null when empty.
 */
export function DateTimePicker({
    value,
    onChange,
    id,
    invalid,
}: {
    value: string | null;
    onChange: (value: string | null) => void;
    id?: string;
    invalid?: boolean;
}) {
    const { t } = useLaravelReactI18n();
    const [open, setOpen] = useState(false);
    const [date, time] = split(value);

    const label = date
        ? date.toLocaleDateString('id-ID', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : t('admin.common.pick_date');

    return (
        // Stacks by the width of its container, so it fits narrow side cards.
        <div className="@container">
            <div className="flex flex-col gap-2 @sm:flex-row">
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            id={id}
                            type="button"
                            variant="outline"
                            aria-invalid={invalid}
                            className={cn(
                                'h-11 flex-1 justify-start font-normal md:h-9',
                                !date && 'text-muted-foreground',
                            )}
                        >
                            <CalendarIcon />
                            {label}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            locale={localeId}
                            selected={date}
                            defaultMonth={date}
                            onSelect={(selected) => {
                                if (selected) {
                                    onChange(join(selected, time));
                                    setOpen(false);
                                }
                            }}
                        />
                    </PopoverContent>
                </Popover>
                <div className="flex gap-2">
                    <Input
                        type="time"
                        aria-label={t('admin.common.time')}
                        value={time}
                        disabled={!date}
                        onChange={(event) =>
                            date && onChange(join(date, event.target.value))
                        }
                        className="h-11 w-full md:h-9 @sm:w-32"
                    />
                    {value && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-11 shrink-0 md:size-9"
                            aria-label={t('admin.common.clear')}
                            onClick={() => onChange(null)}
                        >
                            <X />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
