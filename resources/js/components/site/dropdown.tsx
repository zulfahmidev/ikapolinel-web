import * as DropdownPrimitive from '@radix-ui/react-dropdown-menu';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Dropdown menu on the unstyled Radix primitive (keyboard navigation, ARIA). */
export const Dropdown = DropdownPrimitive.Root;
export const DropdownTrigger = DropdownPrimitive.Trigger;

export function DropdownContent({
    className,
    align = 'end',
    sideOffset = 8,
    ...props
}: ComponentProps<typeof DropdownPrimitive.Content>) {
    return (
        <DropdownPrimitive.Portal>
            <DropdownPrimitive.Content
                align={align}
                sideOffset={sideOffset}
                className={cn(
                    'z-50 min-w-56 overflow-hidden rounded-xl border border-border bg-background p-1.5 shadow-lg data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2',
                    className,
                )}
                {...props}
            />
        </DropdownPrimitive.Portal>
    );
}

export function DropdownItem({
    className,
    ...props
}: ComponentProps<typeof DropdownPrimitive.Item>) {
    return (
        <DropdownPrimitive.Item
            className={cn(
                'relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-base text-ink outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-body',
                className,
            )}
            {...props}
        />
    );
}

export function DropdownLabel({
    className,
    ...props
}: ComponentProps<typeof DropdownPrimitive.Label>) {
    return (
        <DropdownPrimitive.Label
            className={cn('px-3 py-2 text-sm text-body', className)}
            {...props}
        />
    );
}

export function DropdownSeparator({
    className,
    ...props
}: ComponentProps<typeof DropdownPrimitive.Separator>) {
    return (
        <DropdownPrimitive.Separator
            className={cn('-mx-1.5 my-1.5 h-px bg-border', className)}
            {...props}
        />
    );
}
