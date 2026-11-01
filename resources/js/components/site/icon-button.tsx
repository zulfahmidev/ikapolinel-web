import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const variants = {
    ghost: 'text-ink hover:bg-surface',
    outline: 'border border-border text-ink hover:border-ink hover:bg-surface',
    dark: 'bg-ink text-background hover:bg-body',
} as const;

export type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label'> & {
    /** Accessible name (the button shows only an icon). */
    label: string;
    icon: LucideIcon;
    variant?: keyof typeof variants;
};

/** Square 44×44px icon-only button. Extra children (e.g. an IndicatorDot) are overlaid. */
export function IconButton({
    label,
    icon: Icon,
    variant = 'ghost',
    type = 'button',
    className,
    children,
    ...props
}: IconButtonProps) {
    return (
        <button
            type={type}
            aria-label={label}
            title={label}
            className={cn(
                'relative inline-grid size-11 shrink-0 place-items-center rounded-lg transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50',
                variants[variant],
                className,
            )}
            {...props}
        >
            <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
            {children}
        </button>
    );
}
