import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

/** The site's timezone; dates are shown in WIB whatever the viewer's clock. */
export const SITE_TIME_ZONE = 'Asia/Jakarta';

/** Long Indonesian date, e.g. "1 November 2026". */
export function formatDate(value: string | null | undefined): string {
    return value
        ? new Date(value).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: SITE_TIME_ZONE,
          })
        : '';
}

/** Weekday + date, e.g. "Sabtu, 12 Desember 2026". */
export function formatDayDate(value: string): string {
    return new Date(value).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: SITE_TIME_ZONE,
    });
}

/** 24-hour time, e.g. "09.00". */
export function formatTime(value: string): string {
    return new Date(value).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: SITE_TIME_ZONE,
    });
}

/** True when two ISO timestamps fall on the same day in WIB. */
export function isSameDay(a: string, b: string): boolean {
    return formatDate(a) === formatDate(b);
}

/** Rupiah without decimals, e.g. "Rp 5.000.000". */
export function formatRupiah(value: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}
