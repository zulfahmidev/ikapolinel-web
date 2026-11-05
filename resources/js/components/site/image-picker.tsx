import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ImagePlus } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { Area } from 'react-easy-crop';
import { ImageCropArea } from '@/components/image-crop-area';
import { Button } from '@/components/site/button';
import { useFieldControlProps } from '@/components/site/field';
import { Modal, ModalClose } from '@/components/site/modal';
import { cropImage, IMAGE_PRESETS, presetAspect } from '@/lib/image';
import type { ImagePresetName } from '@/lib/image';
import { cn } from '@/lib/utils';

type ImagePickerProps = {
    /** URL of the current image, if any. */
    value: string | null;
    /** Sets the crop ratio and the size the image is scaled down to. */
    preset: ImagePresetName;
    onChange: (file: File | null) => void;
    shape?: 'rect' | 'round';
    id?: string;
    accept?: string;
    disabled?: boolean;
    className?: string;
};

/**
 * Picks an image, lets the user crop it to the preset ratio, and hands back
 * the cropped File, already scaled down and encoded as WebP.
 */
export function ImagePicker({
    value,
    preset,
    onChange,
    shape = 'rect',
    id,
    accept = 'image/jpeg,image/png,image/webp',
    disabled,
    className,
}: ImagePickerProps) {
    const { t } = useLaravelReactI18n();
    const fallbackId = useId();
    const fieldProps = useFieldControlProps({ id });
    const inputId = fieldProps.id ?? fallbackId;
    const inputRef = useRef<HTMLInputElement>(null);
    const [source, setSource] = useState<{
        url: string;
        name: string;
    } | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [removed, setRemoved] = useState(false);
    const [area, setArea] = useState<Area | null>(null);
    const [busy, setBusy] = useState(false);

    // Release object URLs when they are replaced or the picker unmounts.
    useEffect(
        () => () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        },
        [preview],
    );
    useEffect(
        () => () => {
            if (source) {
                URL.revokeObjectURL(source.url);
            }
        },
        [source],
    );

    const aspect = presetAspect(preset);
    const shown = preview ?? (removed ? null : value);

    const pick = (file: File | undefined) => {
        if (!file) {
            return;
        }

        setArea(null);
        setSource({
            url: URL.createObjectURL(file),
            name: file.name,
        });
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
            setRemoved(false);
            onChange(file);
            setSource(null);
        } finally {
            setBusy(false);
        }
    };

    const remove = () => {
        setPreview(null);
        setRemoved(true);
        onChange(null);
    };

    return (
        <div className={cn('flex flex-wrap items-center gap-4', className)}>
            <div
                className={cn(
                    'grid shrink-0 place-items-center overflow-hidden border border-border bg-surface text-body',
                    shape === 'round'
                        ? 'size-24 rounded-full'
                        : 'w-full max-w-sm rounded-xl',
                )}
                style={shape === 'rect' ? { aspectRatio: aspect } : undefined}
            >
                {shown ? (
                    <img
                        src={shown}
                        alt=""
                        className="size-full object-cover"
                    />
                ) : (
                    <ImagePlus
                        className="size-8"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                )}
            </div>
            <div className="flex flex-wrap gap-2">
                <input
                    ref={inputRef}
                    id={inputId}
                    type="file"
                    accept={accept}
                    className="sr-only"
                    disabled={disabled}
                    aria-describedby={fieldProps['aria-describedby']}
                    onChange={(event) => {
                        pick(event.target.files?.[0]);
                        event.target.value = '';
                    }}
                />
                <Button
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    onClick={() => inputRef.current?.click()}
                >
                    {shown
                        ? t('components.image_picker.change')
                        : t('components.image_picker.choose')}
                </Button>
                {shown && (
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={remove}
                    >
                        {t('components.image_picker.remove')}
                    </Button>
                )}
            </div>

            <Modal
                open={source !== null}
                onOpenChange={(open) => !open && setSource(null)}
                title={t('components.image_picker.crop_title')}
                footer={
                    <>
                        <ModalClose asChild>
                            <Button variant="outline" disabled={busy}>
                                {t('common.cancel')}
                            </Button>
                        </ModalClose>
                        <Button onClick={apply} loading={busy}>
                            {t('components.image_picker.apply')}
                        </Button>
                    </>
                }
            >
                {source && (
                    <ImageCropArea
                        image={source.url}
                        aspect={aspect}
                        round={shape === 'round'}
                        zoomLabel={t('components.image_picker.zoom')}
                        onAreaChange={setArea}
                    />
                )}
            </Modal>
        </div>
    );
}
