import type { ComponentProps } from 'react';
import { inputClasses, useFieldControlProps } from '@/components/site/field';
import { cn } from '@/lib/utils';

export function TextInput({
    className,
    type = 'text',
    ...props
}: ComponentProps<'input'>) {
    const fieldProps = useFieldControlProps(props);

    return (
        <input
            type={type}
            className={cn(inputClasses, className)}
            {...props}
            {...fieldProps}
        />
    );
}
