import { useId, useState } from 'react';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';
import { cn } from '@/lib/utils';

type ImageCropAreaProps = {
    /** Object URL of the picked image. */
    image: string;
    aspect: number;
    round?: boolean;
    zoomLabel: string;
    onAreaChange: (area: Area) => void;
    className?: string;
};

/**
 * Drag-and-zoom crop area shared by the site `ImagePicker` and the admin
 * image inputs. Reports the chosen area in source pixels.
 */
export function ImageCropArea({
    image,
    aspect,
    round = false,
    zoomLabel,
    onAreaChange,
    className,
}: ImageCropAreaProps) {
    const zoomId = useId();
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);

    return (
        <div className={cn('grid gap-4', className)}>
            <div className="relative h-72 overflow-hidden rounded-xl bg-ink md:h-80">
                <Cropper
                    image={image}
                    crop={crop}
                    zoom={zoom}
                    aspect={aspect}
                    cropShape={round ? 'round' : 'rect'}
                    showGrid={false}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={(_, pixels) => onAreaChange(pixels)}
                />
            </div>
            <div className="grid gap-2">
                <label
                    htmlFor={zoomId}
                    className="text-sm font-semibold text-ink"
                >
                    {zoomLabel}
                </label>
                <input
                    id={zoomId}
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                    className="h-11 w-full accent-ink"
                />
            </div>
        </div>
    );
}
