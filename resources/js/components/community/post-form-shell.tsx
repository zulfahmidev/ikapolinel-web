import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Container } from '@/components/site/container';
import { SeoHead } from '@/components/site/seo-head';

type Props = {
    title: string;
    community: { name: string };
    backHref: string;
    processing: boolean;
    submitLabel: string;
    onSubmit: () => void;
    /** Main column: title, body. */
    children: ReactNode;
    /** Side column: status, schedule, cover. */
    aside: ReactNode;
};

/** Page frame for the community news and event forms. */
export function PostFormShell({
    title,
    community,
    backHref,
    processing,
    submitLabel,
    onSubmit,
    children,
    aside,
}: Props) {
    return (
        <>
            <SeoHead title={title} />
            <Container className="flex flex-col gap-6 py-8 md:py-12">
                <div className="flex flex-col gap-2">
                    <Link
                        href={backHref}
                        className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-ink hover:underline"
                    >
                        <ArrowLeft className="size-5" aria-hidden="true" />
                        {community.name}
                    </Link>
                    <h1 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
                        {title}
                    </h1>
                </div>
                <form
                    className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
                    onSubmit={(event: FormEvent) => {
                        event.preventDefault();
                        onSubmit();
                    }}
                >
                    <Card className="flex min-w-0 flex-col gap-5 p-5 md:p-6">
                        {children}
                    </Card>
                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="flex flex-col gap-5 p-5">{aside}</Card>
                        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                            <Button
                                type="submit"
                                variant="dark"
                                loading={processing}
                            >
                                {submitLabel}
                            </Button>
                            <Button asChild variant="outline">
                                <Link href={backHref}>Batal</Link>
                            </Button>
                        </div>
                    </div>
                </form>
            </Container>
        </>
    );
}
