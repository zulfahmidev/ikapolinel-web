import { useState } from 'react';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';

const sizes = {
    xs: 'size-8 text-xs',
    sm: 'size-10 text-sm',
    md: 'size-12 text-base',
    lg: 'size-16 text-xl',
    xl: 'size-24 text-3xl',
    '2xl': 'size-32 text-4xl',
} as const;

type AvatarProps = {
    src?: string | null;
    name: string;
    size?: keyof typeof sizes;
    /** Alt text; empty by default because the name is usually shown next to it. */
    alt?: string;
    className?: string;
};

function AvatarImage({
    src,
    alt,
    onError,
}: {
    src: string;
    alt: string;
    onError: () => void;
}) {
    return (
        <img
            src={src}
            alt={alt}
            onError={onError}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
        />
    );
}

/** Round photo with an initials fallback on yellow (ink text). */
export function Avatar({
    src,
    name,
    size = 'md',
    alt = '',
    className,
}: AvatarProps) {
    const getInitials = useInitials();
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const showImage = Boolean(src) && failedSrc !== src;

    return (
        <span
            className={cn(
                'inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary font-bold text-ink select-none',
                sizes[size],
                className,
            )}
        >
            {showImage && src ? (
                <AvatarImage
                    src={src}
                    alt={alt}
                    onError={() => setFailedSrc(src)}
                />
            ) : (
                <span aria-hidden={alt ? undefined : true}>
                    {getInitials(name)}
                </span>
            )}
        </span>
    );
}
