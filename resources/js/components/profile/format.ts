/** `2019-03` → "Mar 2019". */
export function formatMonthYear(value: string): string {
    const [year, month] = value.split('-').map(Number);

    return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('id-ID', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
}

/**
 * wa.me link for an Indonesian number: "0812-3456 789" → 628123456789.
 * Null when there are too few digits to be a phone number.
 */
export function whatsappUrl(phone: string): string | null {
    let digits = phone.replace(/\D/g, '');

    if (digits.startsWith('0')) {
        digits = `62${digits.slice(1)}`;
    }

    return digits.length >= 9 ? `https://wa.me/${digits}` : null;
}
