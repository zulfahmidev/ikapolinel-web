import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';

/**
 * Image picker with preview. `value` is the URL of the stored image; the
 * chosen File (or null when removed) is passed to `onChange` for the form.
 */
export function ImageUpload({
    value,
    onChange,
    aspect = 16 / 9,
    id,
}: {
    value: string | null;
    onChange: (file: File | null) => void;
    aspect?: number;
    id?: string;
}) {
    const { t } = useLaravelReactI18n();
    const inputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(value);

    useEffect(() => {
        setPreview(value);
    }, [value]);

    useEffect(() => {
        return () => {
            if (preview?.startsWith('blob:')) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const pick = (file: File | null) => {
        setPreview(file ? URL.createObjectURL(file) : null);
        onChange(file);
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="overflow-hidden rounded-lg border border-dashed border-border bg-surface">
                <AspectRatio ratio={aspect}>
                    {preview ? (
                        <img
                            src={preview}
                            alt=""
                            className="size-full object-cover"
                        />
                    ) : (
                        <button
                            type="button"
                            className="flex size-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground"
                            onClick={() => inputRef.current?.click()}
                        >
                            <ImagePlus className="size-6" />
                            {t('admin.common.choose_image')}
                        </button>
                    )}
                </AspectRatio>
            </div>
            <input
                ref={inputRef}
                id={id}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => {
                    pick(event.target.files?.[0] ?? null);
                    event.target.value = '';
                }}
            />
            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant="outline"
                    className="h-11 md:h-9"
                    onClick={() => inputRef.current?.click()}
                >
                    <ImagePlus />
                    {preview
                        ? t('admin.common.change_image')
                        : t('admin.common.choose_image')}
                </Button>
                {preview && (
                    <Button
                        type="button"
                        variant="ghost"
                        className="h-11 text-destructive md:h-9"
                        onClick={() => pick(null)}
                    >
                        <Trash2 />
                        {t('admin.common.remove_image')}
                    </Button>
                )}
            </div>
            <p className="text-xs text-muted-foreground">
                {t('admin.common.image_hint')}
            </p>
        </div>
    );
}
