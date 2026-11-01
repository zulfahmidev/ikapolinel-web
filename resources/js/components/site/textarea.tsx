import type { ComponentProps } from 'react';
import { inputClasses, useFieldControlProps } from '@/components/site/field';
import { cn } from '@/lib/utils';

export function Textarea({
    className,
    rows = 4,
    ...props
}: ComponentProps<'textarea'>) {
    const fieldProps = useFieldControlProps(props);

    return (
        <textarea
            rows={rows}
            className={cn(inputClasses, 'min-h-24 resize-y', className)}
            {...props}
            {...fieldProps}
        />
    );
}
