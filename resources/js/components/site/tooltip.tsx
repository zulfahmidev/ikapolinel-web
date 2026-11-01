import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';

type TooltipProps = {
    content: ReactNode;
    side?: 'top' | 'right' | 'bottom' | 'left';
    /** The trigger element (rendered with `asChild`). */
    children: ReactNode;
};

/** Short hint on hover/focus. Never the only way to reach information. */
export function Tooltip({ content, side = 'top', children }: TooltipProps) {
    return (
        <TooltipPrimitive.Provider delayDuration={300}>
            <TooltipPrimitive.Root>
                <TooltipPrimitive.Trigger asChild>
                    {children}
                </TooltipPrimitive.Trigger>
                <TooltipPrimitive.Portal>
                    <TooltipPrimitive.Content
                        side={side}
                        sideOffset={6}
                        collisionPadding={8}
                        className="z-50 max-w-xs rounded-lg bg-ink px-3 py-1.5 text-sm text-background shadow-md data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0"
                    >
                        {content}
                        <TooltipPrimitive.Arrow className="fill-ink" />
                    </TooltipPrimitive.Content>
                </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
        </TooltipPrimitive.Provider>
    );
}
