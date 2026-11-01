import { Head } from '@inertiajs/react';

type SeoHeadProps = {
    title: string;
    description?: string | null;
    /** Absolute URL of the share image. */
    image?: string | null;
    /** Keep the page out of search engines (e.g. alumni profiles). */
    noindex?: boolean;
};

/** Page title + description, Open Graph/Twitter tags, and optional noindex. */
export function SeoHead({
    title,
    description,
    image,
    noindex = false,
}: SeoHeadProps) {
    return (
        <Head title={title}>
            {description && (
                <meta
                    head-key="description"
                    name="description"
                    content={description}
                />
            )}
            <meta head-key="og:type" property="og:type" content="website" />
            <meta head-key="og:title" property="og:title" content={title} />
            {description && (
                <meta
                    head-key="og:description"
                    property="og:description"
                    content={description}
                />
            )}
            {image && (
                <meta head-key="og:image" property="og:image" content={image} />
            )}
            <meta
                head-key="twitter:card"
                name="twitter:card"
                content={image ? 'summary_large_image' : 'summary'}
            />
            {noindex && (
                <meta
                    head-key="robots"
                    name="robots"
                    content="noindex, nofollow"
                />
            )}
        </Head>
    );
}
