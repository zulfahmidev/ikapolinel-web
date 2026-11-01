import * as PopoverPrimitive from '@radix-ui/react-popover';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PopoverProps = {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Element that toggles the popover (rendered with `asChild`). */
    trigger: ReactNode;
    align?: ComponentProps<typeof PopoverPrimitive.Content>['align'];
    side?: ComponentProps<typeof PopoverPrimitive.Content>['side'];
    className?: string;
    children: ReactNode;
};

/** Floating panel opened by click/tap (not hover-only, DESIGN.md 3.7). */
export function Popover({
    open,
    onOpenChange,
    trigger,
    align = 'start',
    side = 'bottom',
    className,
    children,
}: PopoverProps) {
    return (
        <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
            <PopoverPrimitive.Trigger asChild>
                {trigger}
            </PopoverPrimitive.Trigger>
            <PopoverPrimitive.Portal>
                <PopoverPrimitive.Content
                    align={align}
                    side={side}
                    sideOffset={8}
                    collisionPadding={16}
                    className={cn(
                        'z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-background p-4 shadow-lg focus:outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
                        className,
                    )}
                >
                    {children}
                </PopoverPrimitive.Content>
            </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
    );
}
