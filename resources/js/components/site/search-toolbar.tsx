import { Search } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/components/site/button';
import { TextInput } from '@/components/site/text-input';
import { cn } from '@/lib/utils';

type SearchToolbarProps = {
    value: string;
    onChange: (value: string) => void;
    /** Called with the trimmed search text. */
    onSubmit: (value: string) => void;
    placeholder: string;
    submitLabel: string;
    /** Filter dropdowns: right of the search on desktop, stacked below on phones. */
    children?: ReactNode;
    filtersClassName?: string;
    className?: string;
};

/** Wide search box + "Cari" button, with optional filters beside it. */
export function SearchToolbar({
    value,
    onChange,
    onSubmit,
    placeholder,
    submitLabel,
    children,
    filtersClassName,
    className,
}: SearchToolbarProps) {
    const submit = (event: FormEvent) => {
        event.preventDefault();
        onSubmit(value.trim());
    };

    return (
        <div
            className={cn(
                'flex flex-col gap-3 lg:flex-row lg:items-center',
                className,
            )}
        >
            <form role="search" onSubmit={submit} className="flex flex-1 gap-2">
                <div className="relative flex-1">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-body"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    <TextInput
                        type="search"
                        value={value}
                        onChange={(event) => onChange(event.target.value)}
                        placeholder={placeholder}
                        aria-label={placeholder}
                        className="pl-10"
                    />
                </div>
                <Button type="submit" variant="dark">
                    {submitLabel}
                </Button>
            </form>
            {children && (
                <div className={cn('lg:shrink-0', filtersClassName)}>
                    {children}
                </div>
            )}
        </div>
    );
}
