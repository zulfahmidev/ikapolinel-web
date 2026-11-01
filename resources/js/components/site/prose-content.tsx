import { cn } from '@/lib/utils';

type ProseContentProps = {
    /** Rich text HTML. Always sanitized on the server before it is stored. */
    html: string;
    className?: string;
};

export function ProseContent({ html, className }: ProseContentProps) {
    return (
        <div
            className={cn('prose-content', className)}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}
