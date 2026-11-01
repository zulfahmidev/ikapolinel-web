import { Link } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const textLinkClasses =
    'font-medium text-ink underline decoration-primary decoration-2 underline-offset-4 transition-colors duration-150 hover:decoration-primary-dark';

/** Inline link inside content: ink text with a yellow underline. */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
    return <Link className={cn(textLinkClasses, className)} {...props} />;
}
