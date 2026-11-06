import * as PopoverPrimitive from '@radix-ui/react-popover';
import Image from '@tiptap/extension-image';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
    Bold,
    Heading2,
    Heading3,
    Heading4,
    ImagePlus,
    Italic,
    Link as LinkIcon,
    List,
    ListOrdered,
    Minus,
    MoreHorizontal,
    Quote,
    Redo2,
    Strikethrough,
    Underline,
    Undo2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Area } from 'react-easy-crop';
import { ImageCropArea } from '@/components/image-crop-area';
import { Button } from '@/components/site/button';
import { Checkbox } from '@/components/site/checkbox';
import {
    Dropdown,
    DropdownContent,
    DropdownItem,
    DropdownTrigger,
} from '@/components/site/dropdown';
import { Field, useFieldControlProps } from '@/components/site/field';
import { IconButton } from '@/components/site/icon-button';
import { Modal, ModalClose } from '@/components/site/modal';
import { TextInput } from '@/components/site/text-input';
import { xsrfToken } from '@/lib/http';
import { cropImage, IMAGE_PRESETS } from '@/lib/image';
import { cn } from '@/lib/utils';

type Tool = {
    key: string;
    label: string;
    icon: LucideIcon;
    active?: boolean;
    disabled?: boolean;
    run: () => void;
    /** Shown in the compact phone toolbar; the rest go to the "⋯" menu. */
    primary?: boolean;
    /** Starts a new visual group in the desktop toolbar. */
    groupStart?: boolean;
};

type UploadedImage = { url: string; width: number; height: number };

async function uploadImage(
    uploadUrl: string,
    file: File,
): Promise<UploadedImage> {
    const body = new FormData();
    body.append('image', file);

    const response = await fetch(uploadUrl, {
        method: 'POST',
        body,
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': xsrfToken(),
        },
    });

    const json = (await response
        .json()
        .catch(() => ({}))) as Partial<UploadedImage> & {
        errors?: Record<string, string[]>;
        message?: string;
    };

    if (!response.ok || !json.url) {
        throw new Error(json.errors?.image?.[0] ?? json.message ?? '');
    }

    return {
        url: json.url,
        width: json.width ?? 0,
        height: json.height ?? 0,
    };
}

/** Crop ratios offered for editor images; `original` keeps the image's own. */
const EDITOR_RATIOS = {
    original: null,
    '16:9': 16 / 9,
    '4:3': 4 / 3,
    '1:1': 1,
} as const;

type EditorRatio = keyof typeof EDITOR_RATIOS;

/** Adds https:// when the user types a bare domain. */
function normalizeUrl(url: string): string {
    const trimmed = url.trim();

    if (trimmed === '' || /^(https?:|mailto:)/i.test(trimmed)) {
        return trimmed;
    }

    return trimmed.includes('@') && !trimmed.includes('/')
        ? `mailto:${trimmed}`
        : `https://${trimmed}`;
}

/** Toolbar toggle: 44px on phones and touch screens, compact on desktop. */
const toolClasses =
    'grid size-11 shrink-0 place-items-center rounded-lg text-ink transition-colors duration-150 hover:bg-surface disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-ink aria-pressed:text-background aria-pressed:hover:bg-body md:size-8 md:pointer-coarse:size-11';

/**
 * TipTap rich text editor shared by the admin panel and the site forms
 * (news, events, job vacancies, community posts). Output
 * HTML is sanitized again on the server (App\Support\RichText); the toolbar
 * only offers what the sanitizer keeps: h2–h4, bold/italic/underline/strike,
 * lists, quote, rule, links, and images uploaded to `uploadUrl`.
 */
export function RichTextEditor({
    value,
    onChange,
    uploadUrl,
    id,
    invalid,
    className,
}: {
    value: string;
    onChange: (html: string) => void;
    /** POST endpoint taking multipart `image`, answering `{url, width, height}`. */
    uploadUrl: string;
    id?: string;
    invalid?: boolean;
    className?: string;
}) {
    const fieldProps = useFieldControlProps({ id });
    const editorId = fieldProps.id;
    const describedBy = fieldProps['aria-describedby'];
    const isInvalid = invalid ?? fieldProps['aria-invalid'] === true;
    const [linkOpen, setLinkOpen] = useState(false);
    const [imageOpen, setImageOpen] = useState(false);

    const attributes: Record<string, string> = {
        ...(editorId ? { id: editorId } : {}),
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': 'Editor teks',
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        ...(isInvalid ? { 'aria-invalid': 'true' } : {}),
        class: 'prose-content min-h-64 px-4 py-3 outline-none',
    };
    const attributesKey = JSON.stringify(attributes);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3, 4] },
                code: false,
                codeBlock: false,
                link: {
                    openOnClick: false,
                    autolink: true,
                    defaultProtocol: 'https',
                    protocols: ['http', 'https', 'mailto'],
                    // No default target: "open in new tab" is a per-link choice.
                    HTMLAttributes: {
                        target: null,
                        rel: 'noopener noreferrer nofollow',
                    },
                },
            }),
            Image.configure({ inline: false }),
        ],
        content: value,
        editorProps: { attributes },
        onUpdate: ({ editor: current }) => {
            onChange(current.isEmpty ? '' : current.getHTML());
        },
    });

    // Keep id / aria-* in sync (e.g. a validation error appears) without
    // recreating the editor and losing its undo history.
    useEffect(() => {
        if (editor && !editor.isDestroyed) {
            editor.setOptions({
                editorProps: {
                    attributes: JSON.parse(attributesKey) as Record<
                        string,
                        string
                    >,
                },
            });
        }
    }, [editor, attributesKey]);

    const state = useEditorState({
        editor,
        selector: ({ editor: e }) =>
            e
                ? {
                      bold: e.isActive('bold'),
                      italic: e.isActive('italic'),
                      underline: e.isActive('underline'),
                      strike: e.isActive('strike'),
                      h2: e.isActive('heading', { level: 2 }),
                      h3: e.isActive('heading', { level: 3 }),
                      h4: e.isActive('heading', { level: 4 }),
                      bulletList: e.isActive('bulletList'),
                      orderedList: e.isActive('orderedList'),
                      blockquote: e.isActive('blockquote'),
                      link: e.isActive('link'),
                      canUndo: e.can().undo(),
                      canRedo: e.can().redo(),
                  }
                : null,
    });

    if (!editor || !state) {
        return (
            <div className="min-h-80 rounded-lg border border-border bg-background" />
        );
    }

    const chain = () => editor.chain().focus();

    const tools: Tool[] = [
        {
            key: 'h2',
            label: 'Judul 2',
            icon: Heading2,
            active: state.h2,
            run: () => chain().toggleHeading({ level: 2 }).run(),
            primary: true,
        },
        {
            key: 'h3',
            label: 'Judul 3',
            icon: Heading3,
            active: state.h3,
            run: () => chain().toggleHeading({ level: 3 }).run(),
        },
        {
            key: 'h4',
            label: 'Judul 4',
            icon: Heading4,
            active: state.h4,
            run: () => chain().toggleHeading({ level: 4 }).run(),
        },
        {
            key: 'bold',
            label: 'Tebal',
            icon: Bold,
            active: state.bold,
            run: () => chain().toggleBold().run(),
            primary: true,
            groupStart: true,
        },
        {
            key: 'italic',
            label: 'Miring',
            icon: Italic,
            active: state.italic,
            run: () => chain().toggleItalic().run(),
            primary: true,
        },
        {
            key: 'underline',
            label: 'Garis bawah',
            icon: Underline,
            active: state.underline,
            run: () => chain().toggleUnderline().run(),
        },
        {
            key: 'strike',
            label: 'Coret',
            icon: Strikethrough,
            active: state.strike,
            run: () => chain().toggleStrike().run(),
        },
        {
            key: 'bulletList',
            label: 'Daftar berbutir',
            icon: List,
            active: state.bulletList,
            run: () => chain().toggleBulletList().run(),
            groupStart: true,
        },
        {
            key: 'orderedList',
            label: 'Daftar bernomor',
            icon: ListOrdered,
            active: state.orderedList,
            run: () => chain().toggleOrderedList().run(),
        },
        {
            key: 'blockquote',
            label: 'Kutipan',
            icon: Quote,
            active: state.blockquote,
            run: () => chain().toggleBlockquote().run(),
        },
        {
            key: 'hr',
            label: 'Garis pemisah',
            icon: Minus,
            run: () => chain().setHorizontalRule().run(),
        },
        {
            key: 'link',
            label: 'Tautan',
            icon: LinkIcon,
            active: state.link,
            run: () => setLinkOpen(true),
            primary: true,
            groupStart: true,
        },
        {
            key: 'image',
            label: 'Gambar',
            icon: ImagePlus,
            run: () => setImageOpen(true),
            primary: true,
        },
        {
            key: 'undo',
            label: 'Batalkan',
            icon: Undo2,
            disabled: !state.canUndo,
            run: () => chain().undo().run(),
            groupStart: true,
        },
        {
            key: 'redo',
            label: 'Ulangi',
            icon: Redo2,
            disabled: !state.canRedo,
            run: () => chain().redo().run(),
        },
    ];

    const secondary = tools.filter((tool) => !tool.primary);

    return (
        <div
            className={cn(
                'overflow-hidden rounded-lg border border-border bg-background transition-colors duration-150 focus-within:border-ink focus-within:ring-2 focus-within:ring-primary',
                isInvalid && 'border-destructive',
                className,
            )}
        >
            <PopoverPrimitive.Root open={linkOpen} onOpenChange={setLinkOpen}>
                <PopoverPrimitive.Anchor asChild>
                    <div
                        role="toolbar"
                        aria-label="Editor teks"
                        className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-border bg-surface p-1"
                    >
                        {tools.map((tool) => (
                            <div
                                key={tool.key}
                                className={cn(
                                    'items-center gap-0.5',
                                    tool.primary ? 'flex' : 'hidden md:flex',
                                )}
                            >
                                {tool.groupStart && (
                                    <span
                                        aria-hidden="true"
                                        className="mx-0.5 hidden h-5 w-px bg-border md:block"
                                    />
                                )}
                                <button
                                    type="button"
                                    className={toolClasses}
                                    aria-pressed={tool.active ?? false}
                                    disabled={tool.disabled}
                                    onClick={() => tool.run()}
                                    aria-label={tool.label}
                                    title={tool.label}
                                >
                                    <tool.icon
                                        className="size-4"
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                </button>
                            </div>
                        ))}
                        <Dropdown>
                            <DropdownTrigger asChild>
                                <IconButton
                                    label="Alat lainnya"
                                    icon={MoreHorizontal}
                                    className="md:hidden"
                                />
                            </DropdownTrigger>
                            <DropdownContent align="end">
                                {secondary.map((tool) => (
                                    <DropdownItem
                                        key={tool.key}
                                        className={cn(
                                            tool.active && 'font-semibold',
                                        )}
                                        disabled={tool.disabled}
                                        onSelect={() => tool.run()}
                                    >
                                        <tool.icon aria-hidden="true" />
                                        {tool.label}
                                    </DropdownItem>
                                ))}
                            </DropdownContent>
                        </Dropdown>
                    </div>
                </PopoverPrimitive.Anchor>
                <PopoverPrimitive.Portal>
                    <PopoverPrimitive.Content
                        align="start"
                        sideOffset={8}
                        collisionPadding={16}
                        className="z-50 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-background p-4 shadow-lg focus:outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
                    >
                        {linkOpen && (
                            <LinkForm
                                editor={editor}
                                onDone={() => setLinkOpen(false)}
                            />
                        )}
                    </PopoverPrimitive.Content>
                </PopoverPrimitive.Portal>
            </PopoverPrimitive.Root>

            <EditorContent editor={editor} />

            <ImageModal
                open={imageOpen}
                onOpenChange={setImageOpen}
                uploadUrl={uploadUrl}
                onInsert={({ url, width, height }, alt) =>
                    chain()
                        .setImage({
                            src: url,
                            alt: alt || undefined,
                            width: width || undefined,
                            height: height || undefined,
                        })
                        .run()
                }
            />
        </div>
    );
}

function LinkForm({ editor, onDone }: { editor: Editor; onDone: () => void }) {
    const fieldId = useId();
    const current = editor.getAttributes('link') as {
        href?: string;
        target?: string | null;
    };
    const [url, setUrl] = useState(current.href ?? '');
    const [newTab, setNewTab] = useState(current.target === '_blank');

    const apply = (event: FormEvent) => {
        event.preventDefault();
        event.stopPropagation();
        const href = normalizeUrl(url);
        const chain = editor.chain().focus().extendMarkRange('link');

        if (href === '') {
            chain.unsetLink().run();
        } else {
            chain.setLink({ href, target: newTab ? '_blank' : null }).run();
        }

        onDone();
    };

    return (
        <form onSubmit={apply} className="flex flex-col gap-3">
            <Field id={`${fieldId}-url`} label="Alamat tautan (URL)">
                <TextInput
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    placeholder="https://"
                    inputMode="url"
                    autoFocus
                />
            </Field>
            <Checkbox
                id={`${fieldId}-tab`}
                label="Buka di tab baru"
                checked={newTab}
                onCheckedChange={(checked) => setNewTab(checked === true)}
            />
            <div className="flex flex-wrap justify-end gap-2">
                {current.href && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => {
                            editor
                                .chain()
                                .focus()
                                .extendMarkRange('link')
                                .unsetLink()
                                .run();
                            onDone();
                        }}
                    >
                        Hapus tautan
                    </Button>
                )}
                <Button type="submit" size="sm">
                    Pasang tautan
                </Button>
            </div>
        </form>
    );
}

function ImageModal({
    open,
    onOpenChange,
    uploadUrl,
    onInsert,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    uploadUrl: string;
    onInsert: (image: UploadedImage, alt: string) => void;
}) {
    const fieldId = useId();
    const formId = `${fieldId}-form`;
    const inputRef = useRef<HTMLInputElement>(null);
    const [source, setSource] = useState<{
        url: string;
        name: string;
        aspect: number;
    } | null>(null);
    const [ratio, setRatio] = useState<EditorRatio>('original');
    const [area, setArea] = useState<Area | null>(null);
    const [alt, setAlt] = useState('');
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Release the object URL when it is replaced or the modal unmounts.
    useEffect(
        () => () => {
            if (source) {
                URL.revokeObjectURL(source.url);
            }
        },
        [source],
    );

    const reset = () => {
        setSource(null);
        setRatio('original');
        setArea(null);
        setAlt('');
        setError(null);
        setUploading(false);
    };

    const pick = async (file: File | undefined) => {
        if (!file) {
            return;
        }

        const url = URL.createObjectURL(file);
        // `Image` is the TipTap extension here, hence `window.Image`.
        const image = new window.Image();
        image.src = url;

        try {
            await image.decode();
        } catch {
            URL.revokeObjectURL(url);
            setError('Gambar gagal diunggah.');

            return;
        }

        setError(null);
        setArea(null);
        setSource({
            url,
            name: file.name,
            aspect: image.naturalWidth / image.naturalHeight,
        });
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        event.stopPropagation();

        if (!source) {
            inputRef.current?.click();

            return;
        }

        if (!area) {
            return;
        }

        setUploading(true);
        setError(null);

        try {
            const file = await cropImage(
                source.url,
                area,
                IMAGE_PRESETS.editor_image.width,
                source.name,
            );
            onInsert(await uploadImage(uploadUrl, file), alt.trim());
            reset();
            onOpenChange(false);
        } catch (exception) {
            setError(
                exception instanceof Error && exception.message
                    ? exception.message
                    : 'Gambar gagal diunggah.',
            );
            setUploading(false);
        }
    };

    return (
        <Modal
            open={open}
            onOpenChange={(next) => {
                if (!next) {
                    reset();
                }

                onOpenChange(next);
            }}
            title="Sisipkan gambar"
            size="lg"
            footer={
                <>
                    <ModalClose asChild>
                        <Button variant="outline" disabled={uploading}>
                            Batal
                        </Button>
                    </ModalClose>
                    <Button
                        type="submit"
                        form={formId}
                        loading={uploading}
                        disabled={!source || !area}
                    >
                        {uploading ? 'Mengunggah...' : 'Unggah & sisipkan'}
                    </Button>
                </>
            }
        >
            <form id={formId} onSubmit={submit} className="flex flex-col gap-4">
                <Field
                    id={`${fieldId}-file`}
                    label="Gambar"
                    hint="JPG, PNG, atau WebP, maksimal 4 MB."
                    error={error ?? undefined}
                >
                    <div className="flex min-w-0 flex-wrap items-center gap-3">
                        <input
                            ref={inputRef}
                            id={`${fieldId}-file`}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            aria-describedby={[
                                `${fieldId}-file-hint`,
                                error ? `${fieldId}-file-error` : null,
                            ]
                                .filter(Boolean)
                                .join(' ')}
                            aria-invalid={error ? true : undefined}
                            onChange={(event) => {
                                void pick(event.target.files?.[0]);
                                event.target.value = '';
                            }}
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={uploading}
                            onClick={() => inputRef.current?.click()}
                        >
                            {source ? 'Ganti gambar' : 'Pilih gambar'}
                        </Button>
                        {source && (
                            <span className="min-w-0 truncate text-sm text-body">
                                {source.name}
                            </span>
                        )}
                    </div>
                </Field>
                {source && (
                    <div className="grid gap-3">
                        <div
                            role="group"
                            aria-label="Rasio gambar"
                            className="flex flex-wrap gap-2"
                        >
                            {(Object.keys(EDITOR_RATIOS) as EditorRatio[]).map(
                                (key) => (
                                    <button
                                        key={key}
                                        type="button"
                                        aria-pressed={ratio === key}
                                        onClick={() => setRatio(key)}
                                        className="inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink hover:bg-surface aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background md:min-h-9 md:pointer-coarse:min-h-11"
                                    >
                                        {key === 'original' ? 'Asli' : key}
                                    </button>
                                ),
                            )}
                        </div>
                        <ImageCropArea
                            image={source.url}
                            aspect={EDITOR_RATIOS[ratio] ?? source.aspect}
                            zoomLabel="Perbesar"
                            onAreaChange={setArea}
                        />
                    </div>
                )}
                <Field
                    id={`${fieldId}-alt`}
                    label="Teks alternatif (deskripsi gambar)"
                >
                    <TextInput
                        value={alt}
                        maxLength={200}
                        onChange={(event) => setAlt(event.target.value)}
                    />
                </Field>
            </form>
        </Modal>
    );
}
