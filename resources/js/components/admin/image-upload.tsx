import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Area } from 'react-easy-crop';
import { ImageCropArea } from '@/components/image-crop-area';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { cropImage, IMAGE_PRESETS, presetAspect } from '@/lib/image';
import type { ImagePresetName } from '@/lib/image';

/**
 * Image picker with crop and preview. `value` is the URL of the stored image;
 * the picked image is cropped to the preset ratio, scaled down, and the File
 * (or null when removed) is passed to `onChange` for the form.
 */
export function ImageUpload({
    value,
    onChange,
    preset,
    id,
}: {
    value: string | null;
    onChange: (file: File | null) => void;
    preset: ImagePresetName;
    id?: string;
}) {
    const { t } = useLaravelReactI18n();
    const inputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(value);
    const [source, setSource] = useState<{ url: string; name: string } | null>(
        null,
    );
    const [area, setArea] = useState<Area | null>(null);
    const [busy, setBusy] = useState(false);
    const aspect = presetAspect(preset);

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

    useEffect(
        () => () => {
            if (source) {
                URL.revokeObjectURL(source.url);
            }
        },
        [source],
    );

    const pick = (file: File | undefined) => {
        if (!file) {
            return;
        }

        setArea(null);
        setSource({ url: URL.createObjectURL(file), name: file.name });
    };

    const apply = async () => {
        if (!source || !area) {
            return;
        }

        setBusy(true);

        try {
            const file = await cropImage(
                source.url,
                area,
                IMAGE_PRESETS[preset].width,
                source.name,
            );
            setPreview(URL.createObjectURL(file));
            onChange(file);
            setSource(null);
        } finally {
            setBusy(false);
        }
    };

    const remove = () => {
        setPreview(null);
        onChange(null);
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
                    pick(event.target.files?.[0]);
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
                        onClick={remove}
                    >
                        <Trash2 />
                        {t('admin.common.remove_image')}
                    </Button>
                )}
            </div>
            <p className="text-xs text-muted-foreground">
                {t('admin.common.image_hint')}
            </p>

            <Dialog
                open={source !== null}
                onOpenChange={(open) => !open && !busy && setSource(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {t('admin.common.crop_image')}
                        </DialogTitle>
                    </DialogHeader>
                    {source && (
                        <ImageCropArea
                            image={source.url}
                            aspect={aspect}
                            zoomLabel={t('admin.common.zoom')}
                            onAreaChange={setArea}
                        />
                    )}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            className="h-11 sm:h-9"
                            disabled={busy}
                            onClick={() => setSource(null)}
                        >
                            {t('admin.common.cancel')}
                        </Button>
                        <Button
                            type="button"
                            className="h-11 sm:h-9"
                            disabled={busy || !area}
                            onClick={apply}
                        >
                            {t('admin.common.use_image')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
