import * as TabsPrimitive from '@radix-ui/react-tabs';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type TabItem = {
    value: string;
    label: ReactNode;
    /** Shown as "(n)" after the label, e.g. pending requests. */
    count?: number;
    /** Panel content; omit when the page renders the panel itself. */
    content?: ReactNode;
};

type TabsProps = {
    items: TabItem[];
    value: string;
    onValueChange: (value: string) => void;
    className?: string;
    listClassName?: string;
};

/** Underlined tabs (yellow bar on the active tab); the list scrolls horizontally on phones. */
export function Tabs({
    items,
    value,
    onValueChange,
    className,
    listClassName,
}: TabsProps) {
    return (
        <TabsPrimitive.Root
            value={value}
            onValueChange={onValueChange}
            className={className}
        >
            <TabsPrimitive.List
                className={cn(
                    '-mx-4 flex overflow-x-auto overflow-y-hidden px-4 shadow-[inset_0_-1px_0_var(--color-border)] md:mx-0 md:px-0',
                    listClassName,
                )}
            >
                {items.map((item) => (
                    <TabsPrimitive.Trigger
                        key={item.value}
                        value={item.value}
                        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 border-transparent px-4 font-semibold whitespace-nowrap text-body transition-colors duration-150 hover:text-ink data-[state=active]:border-primary data-[state=active]:text-ink"
                    >
                        {item.label}
                        {item.count !== undefined && (
                            <span className="text-sm font-medium text-body">
                                ({item.count})
                            </span>
                        )}
                    </TabsPrimitive.Trigger>
                ))}
            </TabsPrimitive.List>
            {items.map(
                (item) =>
                    item.content !== undefined && (
                        <TabsPrimitive.Content
                            key={item.value}
                            value={item.value}
                            className="pt-6 focus-visible:outline-offset-4"
                        >
                            {item.content}
                        </TabsPrimitive.Content>
                    ),
            )}
        </TabsPrimitive.Root>
    );
}
