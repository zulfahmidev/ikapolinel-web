import * as TabsPrimitive from '@radix-ui/react-tabs';
import { useEffect, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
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

/**
 * Scrolls a sideways-scrolling list so its active item (matched by
 * `selector`) is fully visible, e.g. when a page opens on the last tab of a
 * list wider than a phone screen, and again whenever the list is resized.
 */
export function useKeepActiveVisible(
    listRef: RefObject<HTMLElement | null>,
    selector: string,
    active: unknown,
) {
    useEffect(() => {
        const list = listRef.current;
        if (!list) {
            return;
        }

        const reveal = () => {
            const item = list.querySelector<HTMLElement>(selector);
            if (!item || list.scrollWidth <= list.clientWidth) {
                return;
            }
            const gutter = 16;
            const box = list.getBoundingClientRect();
            const itemBox = item.getBoundingClientRect();
            if (itemBox.right > box.right) {
                list.scrollLeft += itemBox.right - box.right + gutter;
            } else if (itemBox.left < box.left) {
                list.scrollLeft -= box.left - itemBox.left + gutter;
            }
        };

        reveal();
        // Again when the list changes size (window resized, phone rotated).
        const observer = new ResizeObserver(reveal);
        observer.observe(list);

        return () => observer.disconnect();
    }, [listRef, selector, active]);
}

/**
 * Underlined tabs (yellow bar on the active tab); the list scrolls
 * horizontally on phones and keeps the active tab in view.
 */
export function Tabs({
    items,
    value,
    onValueChange,
    className,
    listClassName,
}: TabsProps) {
    const listRef = useRef<HTMLDivElement>(null);
    useKeepActiveVisible(listRef, '[data-state="active"]', value);

    return (
        <TabsPrimitive.Root
            value={value}
            onValueChange={onValueChange}
            className={className}
        >
            <TabsPrimitive.List
                ref={listRef}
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
