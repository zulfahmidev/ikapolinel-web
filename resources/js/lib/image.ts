import type { Area } from 'react-easy-crop';

export type ImagePresetName =
    | 'profile_photo'
    | 'profile_cover'
    | 'news_cover'
    | 'event_cover'
    | 'community_photo'
    | 'community_cover'
    | 'company_logo'
    | 'editor_image';

/**
 * Stored size of each kind of image, mirroring `App\Enums\ImagePreset`.
 * `height` is null when the image keeps its own ratio.
 */
export const IMAGE_PRESETS: Record<
    ImagePresetName,
    { width: number; height: number | null }
> = {
    profile_photo: { width: 400, height: 400 },
    profile_cover: { width: 1584, height: 396 },
    news_cover: { width: 1600, height: 900 },
    event_cover: { width: 1600, height: 900 },
    community_photo: { width: 600, height: 600 },
    community_cover: { width: 1500, height: 500 },
    company_logo: { width: 400, height: 400 },
    editor_image: { width: 1600, height: null },
};

/** Crop ratio of a preset with a fixed ratio. */
export function presetAspect(preset: ImagePresetName): number {
    const { width, height } = IMAGE_PRESETS[preset];

    return height ? width / height : 1;
}

/** `width`/`height` attributes for an `<img>`, so the page reserves its space. */
export function presetSize(preset: ImagePresetName): {
    width: number;
    height: number;
} {
    const { width, height } = IMAGE_PRESETS[preset];

    return { width, height: height ?? width };
}

function toBlob(
    canvas: HTMLCanvasElement,
    type: string,
    quality: number,
): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Cuts `area` out of the image at `src`, scales it down to at most `maxWidth`,
 * and encodes it as WebP (JPEG where the browser cannot encode WebP), so only
 * a small file is uploaded.
 */
export async function cropImage(
    src: string,
    area: Area,
    maxWidth: number,
    name: string,
): Promise<File> {
    const image = new Image();
    image.src = src;
    await image.decode();

    const scale = Math.min(1, maxWidth / area.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(area.width * scale));
    canvas.height = Math.max(1, Math.round(area.height * scale));

    const context = canvas.getContext('2d');

    if (!context) {
        throw new Error('Unable to crop image');
    }

    context.imageSmoothingQuality = 'high';
    context.drawImage(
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

    let blob = await toBlob(canvas, 'image/webp', 0.85);

    // Browsers without a WebP encoder silently fall back to PNG. JPEG has no
    // transparency, so transparent areas (e.g. logos) become white.
    if (!blob || blob.type !== 'image/webp') {
        context.globalCompositeOperation = 'destination-over';
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);
        blob = await toBlob(canvas, 'image/jpeg', 0.85);
    }

    if (!blob) {
        throw new Error('Unable to crop image');
    }

    const extension = blob.type === 'image/webp' ? 'webp' : 'jpg';
    const base = name.replace(/\.[^.]+$/, '') || 'image';

    return new File([blob], `${base}.${extension}`, { type: blob.type });
}
