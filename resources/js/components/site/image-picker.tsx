import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ImagePlus } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';
import { Button } from '@/components/site/button';
import { useFieldControlProps } from '@/components/site/field';
import { Modal, ModalClose } from '@/components/site/modal';
import { cn } from '@/lib/utils';

type ImagePickerProps = {
    /** URL of the current image, if any. */
    value: string | null;
    /** Crop ratio, e.g. 1 for a profile photo, 4 for a cover. */
    aspect: number;
    onChange: (file: File | null) => void;
    shape?: 'rect' | 'round';
    id?: string;
    accept?: string;
    disabled?: boolean;
    className?: string;
};

const OUTPUT_TYPES = ['image/png', 'image/webp'];

async function cropImage(
    src: string,
    area: Area,
    type: string,
    name: string,
): Promise<File> {
    const image = new Image();
    image.src = src;
    await image.decode();

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(area.width);
    canvas.height = Math.round(area.height);
    canvas
        .getContext('2d')
        ?.drawImage(
            image,
            area.x,
            area.y,
            area.width,
            area.height,
            0,
            0,
            canvas.width,
            canvas.height,
        );

    const outputType = OUTPUT_TYPES.includes(type) ? type : 'image/jpeg';
    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outputType, 0.9),
    );

    if (!blob) {
        throw new Error('Unable to crop image');
    }

    return new File([blob], name, { type: outputType });
}

/** Picks an image, lets the user crop it to `aspect`, and hands back the cropped File. */
export function ImagePicker({
    value,
    aspect,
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
        type: string;
        name: string;
    } | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [removed, setRemoved] = useState(false);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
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

    const shown = preview ?? (removed ? null : value);

    const pick = (file: File | undefined) => {
        if (!file) {
            return;
        }

        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setSource({
            url: URL.createObjectURL(file),
            type: file.type,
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
                source.type,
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
                    <div className="grid gap-4">
                        <div className="relative h-72 overflow-hidden rounded-xl bg-ink md:h-80">
                            <Cropper
                                image={source.url}
                                crop={crop}
                                zoom={zoom}
                                aspect={aspect}
                                cropShape={shape === 'round' ? 'round' : 'rect'}
                                showGrid={false}
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onCropComplete={(_, pixels) => setArea(pixels)}
                            />
                        </div>
                        <label className="grid gap-2 text-sm font-semibold text-ink">
                            {t('components.image_picker.zoom')}
                            <input
                                type="range"
                                min={1}
                                max={3}
                                step={0.05}
                                value={zoom}
                                onChange={(event) =>
                                    setZoom(Number(event.target.value))
                                }
                                className="h-11 w-full accent-ink"
                            />
                        </label>
                    </div>
                )}
            </Modal>
        </div>
    );
}
