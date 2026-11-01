import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';
import { inputClasses, useFieldControlProps } from '@/components/site/field';
import { cn } from '@/lib/utils';
import type { Option } from '@/types';

type SelectProps = Omit<ComponentProps<'select'>, 'children'> & {
    options: Option<string | number>[];
    /** Empty first option (value ""). */
    placeholder?: string;
};

/** Native select (best keyboard/mobile support) with the site look. */
export function Select({
    options,
    placeholder,
    className,
    ...props
}: SelectProps) {
    const fieldProps = useFieldControlProps(props);

    return (
        <div className="relative">
            <select
                className={cn(inputClasses, 'appearance-none pr-10', className)}
                {...props}
                {...fieldProps}
            >
                {placeholder !== undefined && (
                    <option value="">{placeholder}</option>
                )}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-body"
                strokeWidth={1.75}
                aria-hidden="true"
            />
        </div>
    );
}
