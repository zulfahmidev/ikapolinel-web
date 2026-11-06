import { Link, router } from '@inertiajs/react';
import { MoreHorizontal, Pencil, Trash2, Unlink } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/site/badge';
import { ConfirmModal } from '@/components/site/confirm-modal';
import {
    Dropdown,
    DropdownContent,
    DropdownItem,
    DropdownTrigger,
} from '@/components/site/dropdown';
import { IconButton } from '@/components/site/icon-button';
import communityEvents from '@/routes/communities/events';
import communityNews from '@/routes/communities/news';

/** Flags the community page adds to news and event cards. */
export type PostFlags = {
    is_draft: boolean;
    /** Published news whose publish date is still ahead. */
    is_scheduled: boolean;
    can_edit: boolean;
    can_unlink: boolean;
};

type Props = PostFlags & {
    type: 'news' | 'event';
    community: string;
    slug: string;
    title: string;
};

const NOUN = { news: 'berita', event: 'acara' } as const;

/** Route group for the post type. */
function routesFor(type: Props['type']) {
    return type === 'news' ? communityNews : communityEvents;
}

/** Edit URL of a post made in the community. */
export function postEditUrl(
    type: Props['type'],
    community: string,
    slug: string,
) {
    return routesFor(type).edit.url([community, slug]);
}

/**
 * Bar under a card on the community page, for that community's admins:
 * draft badge plus edit/delete (posts made in the community) or unlink
 * (posts linked from the site).
 */
export function PostActions({
    type,
    community,
    slug,
    title,
    is_draft,
    is_scheduled,
    can_edit,
    can_unlink,
}: Props) {
    const [confirm, setConfirm] = useState<'delete' | 'unlink' | null>(null);
    const [processing, setProcessing] = useState(false);

    if (!can_edit && !can_unlink && !is_draft && !is_scheduled) {
        return null;
    }

    const routes = routesFor(type);
    const noun = NOUN[type];
    const send = () => {
        const url =
            confirm === 'delete'
                ? routes.destroy.url([community, slug])
                : routes.unlink.url([community, slug]);
        router.delete(url, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setConfirm(null);
            },
        });
    };

    return (
        <div className="flex min-h-11 items-center justify-between gap-2">
            {is_draft ? (
                <Badge variant="warning">Draf</Badge>
            ) : is_scheduled ? (
                <Badge variant="warning">Terjadwal</Badge>
            ) : (
                <span />
            )}
            {(can_edit || can_unlink) && (
                <Dropdown>
                    <DropdownTrigger asChild>
                        <IconButton
                            icon={MoreHorizontal}
                            label={`Aksi untuk ${title}`}
                            variant="ghost"
                        />
                    </DropdownTrigger>
                    <DropdownContent align="end">
                        {can_edit && (
                            <>
                                <DropdownItem asChild>
                                    <Link
                                        href={routes.edit.url([
                                            community,
                                            slug,
                                        ])}
                                    >
                                        <Pencil aria-hidden="true" />
                                        Sunting
                                    </Link>
                                </DropdownItem>
                                <DropdownItem
                                    onSelect={() => setConfirm('delete')}
                                >
                                    <Trash2 aria-hidden="true" />
                                    Hapus
                                </DropdownItem>
                            </>
                        )}
                        {can_unlink && (
                            <DropdownItem onSelect={() => setConfirm('unlink')}>
                                <Unlink aria-hidden="true" />
                                Lepas kaitan
                            </DropdownItem>
                        )}
                    </DropdownContent>
                </Dropdown>
            )}
            <ConfirmModal
                open={confirm !== null}
                onOpenChange={(open) => !open && setConfirm(null)}
                title={
                    confirm === 'delete'
                        ? `Hapus ${noun} ini?`
                        : `Lepas ${noun} dari komunitas?`
                }
                message={
                    confirm === 'delete'
                        ? `"${title}" akan dihapus dan tidak lagi tampil di mana pun.`
                        : `"${title}" tidak lagi tampil di halaman komunitas ini, tetapi tetap ada di situs.`
                }
                confirmLabel={confirm === 'delete' ? 'Hapus' : 'Lepas kaitan'}
                variant="danger"
                processing={processing}
                onConfirm={send}
            />
        </div>
    );
}
