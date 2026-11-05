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
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverAnchor,
    PopoverContent,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { xsrfToken } from '@/lib/http';
import { cropImage, IMAGE_PRESETS } from '@/lib/image';
import { cn } from '@/lib/utils';
import admin from '@/routes/admin';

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

async function uploadImage(file: File): Promise<UploadedImage> {
    const body = new FormData();
    body.append('image', file);

    const response = await fetch(admin.uploads.images.store.url(), {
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

/** Adds https:// when the admin types a bare domain. */
function normalizeUrl(url: string): string {
    const trimmed = url.trim();

    if (trimmed === '' || /^(https?:|mailto:)/i.test(trimmed)) {
        return trimmed;
    }

    return trimmed.includes('@') && !trimmed.includes('/')
        ? `mailto:${trimmed}`
        : `https://${trimmed}`;
}

/**
 * TipTap rich text editor for admin forms. Output HTML is sanitized again on
 * the server (App\Support\RichText); the toolbar only offers what the
 * sanitizer keeps: h2–h4, bold/italic/underline/strike, lists, quote, rule,
 * links, and images uploaded to `admin.uploads.images.store`.
 */
export function RichTextEditor({
    value,
    onChange,
    id,
    invalid,
    className,
}: {
    value: string;
    onChange: (html: string) => void;
    id?: string;
    invalid?: boolean;
    className?: string;
}) {
    const [linkOpen, setLinkOpen] = useState(false);
    const [imageOpen, setImageOpen] = useState(false);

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
        editorProps: {
            attributes: {
                ...(id ? { id } : {}),
                role: 'textbox',
                'aria-multiline': 'true',
                'aria-label': 'Editor teks',
                ...(invalid ? { 'aria-invalid': 'true' } : {}),
                class: 'prose-content min-h-64 px-4 py-3 outline-none',
            },
        },
        onUpdate: ({ editor: current }) => {
            onChange(current.isEmpty ? '' : current.getHTML());
        },
    });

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
            <div className="min-h-80 rounded-md border border-input bg-background" />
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
                'overflow-hidden rounded-md border border-input bg-background focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50',
                invalid && 'border-destructive',
                className,
            )}
        >
            <Popover open={linkOpen} onOpenChange={setLinkOpen}>
                <PopoverAnchor asChild>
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
                                    <Separator
                                        orientation="vertical"
                                        className="mx-0.5 hidden h-5! md:block"
                                    />
                                )}
                                <Toggle
                                    size="sm"
                                    className="size-11 md:size-8"
                                    pressed={tool.active ?? false}
                                    disabled={tool.disabled}
                                    onPressedChange={() => tool.run()}
                                    aria-label={tool.label}
                                    title={tool.label}
                                >
                                    <tool.icon />
                                </Toggle>
                            </div>
                        ))}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-11 md:hidden"
                                    aria-label="Alat lainnya"
                                >
                                    <MoreHorizontal />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {secondary.map((tool) => (
                                    <DropdownMenuItem
                                        key={tool.key}
                                        className={cn(
                                            'min-h-11',
                                            tool.active && 'font-semibold',
                                        )}
                                        disabled={tool.disabled}
                                        onSelect={() => tool.run()}
                                    >
                                        <tool.icon />
                                        {tool.label}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </PopoverAnchor>
                <PopoverContent align="start" className="w-80 max-w-[90vw]">
                    {linkOpen && (
                        <LinkForm
                            editor={editor}
                            onDone={() => setLinkOpen(false)}
                        />
                    )}
                </PopoverContent>
            </Popover>

            <EditorContent editor={editor} />

            <ImageDialog
                open={imageOpen}
                onOpenChange={setImageOpen}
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
            <div className="grid gap-2">
                <Label htmlFor={`${fieldId}-url`}>Alamat tautan (URL)</Label>
                <Input
                    id={`${fieldId}-url`}
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    placeholder="https://"
                    inputMode="url"
                    className="h-11 md:h-9"
                    autoFocus
                />
            </div>
            <div className="flex min-h-11 items-center gap-2 md:min-h-0">
                <Checkbox
                    id={`${fieldId}-tab`}
                    checked={newTab}
                    onCheckedChange={(checked) => setNewTab(checked === true)}
                />
                <Label htmlFor={`${fieldId}-tab`} className="font-normal">
                    Buka di tab baru
                </Label>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
                {current.href && (
                    <Button
                        type="button"
                        variant="ghost"
                        className="h-11 text-destructive md:h-9"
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
                <Button type="submit" className="h-11 md:h-9">
                    Pasang tautan
                </Button>
            </div>
        </form>
    );
}

function ImageDialog({
    open,
    onOpenChange,
    onInsert,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onInsert: (image: UploadedImage, alt: string) => void;
}) {
    const fieldId = useId();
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

    // Release the object URL when it is replaced or the dialog unmounts.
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
            onInsert(await uploadImage(file), alt.trim());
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
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!next) {
                    reset();
                }

                onOpenChange(next);
            }}
        >
            <DialogContent>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <DialogHeader>
                        <DialogTitle>Sisipkan gambar</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor={`${fieldId}-file`}>Gambar</Label>
                        <Input
                            ref={inputRef}
                            id={`${fieldId}-file`}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="h-11 md:h-9"
                            onChange={(event) =>
                                void pick(event.target.files?.[0])
                            }
                            aria-invalid={!!error}
                        />
                        <p className="text-xs text-muted-foreground">
                            JPG, PNG, atau WebP, maksimal 4 MB.
                        </p>
                        <InputError message={error ?? undefined} />
                    </div>
                    {source && (
                        <div className="grid gap-3">
                            <ToggleGroup
                                type="single"
                                variant="outline"
                                value={ratio}
                                onValueChange={(value) =>
                                    value && setRatio(value as EditorRatio)
                                }
                                aria-label="Rasio gambar"
                                className="flex-wrap"
                            >
                                {(
                                    Object.keys(EDITOR_RATIOS) as EditorRatio[]
                                ).map((key) => (
                                    <ToggleGroupItem
                                        key={key}
                                        value={key}
                                        className="h-11 px-3 md:h-9"
                                    >
                                        {key === 'original' ? 'Asli' : key}
                                    </ToggleGroupItem>
                                ))}
                            </ToggleGroup>
                            <ImageCropArea
                                image={source.url}
                                aspect={EDITOR_RATIOS[ratio] ?? source.aspect}
                                zoomLabel="Perbesar"
                                onAreaChange={setArea}
                            />
                        </div>
                    )}
                    <div className="grid gap-2">
                        <Label htmlFor={`${fieldId}-alt`}>
                            Teks alternatif (deskripsi gambar)
                        </Label>
                        <Input
                            id={`${fieldId}-alt`}
                            value={alt}
                            maxLength={200}
                            onChange={(event) => setAlt(event.target.value)}
                            className="h-11 md:h-9"
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            className="h-11 sm:h-9"
                            onClick={() => onOpenChange(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            className="h-11 sm:h-9"
                            disabled={uploading || !source || !area}
                        >
                            {uploading ? 'Mengunggah...' : 'Unggah & sisipkan'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
