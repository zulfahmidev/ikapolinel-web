import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type CheckboxProps = ComponentProps<typeof CheckboxPrimitive.Root> & {
    label?: ReactNode;
};

/** Radix checkbox (submits a hidden input when given a `name` inside a form). */
export function Checkbox({ className, label, id, ...props }: CheckboxProps) {
    const box = (
        <CheckboxPrimitive.Root
            id={id}
            className={cn(
                'relative grid size-5 shrink-0 place-items-center rounded border-2 border-ink bg-background transition-colors duration-150 before:absolute before:-inset-3 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-ink data-[state=checked]:text-background',
                className,
            )}
            {...props}
        >
            <CheckboxPrimitive.Indicator>
                <Check
                    className="size-3.5"
                    strokeWidth={3}
                    aria-hidden="true"
                />
            </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
    );

    if (!label) {
        return box;
    }

    return (
        <div className="flex min-h-11 items-center gap-3">
            {box}
            <label htmlFor={id} className="text-base text-ink">
                {label}
            </label>
        </div>
    );
}
