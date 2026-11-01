import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

/**
 * Shows the Laravel session flash (`flash.success` / `flash.error`) as a
 * Sonner toast. The <Toaster /> itself is mounted once in app.tsx.
 */
export function FlashToaster() {
    const { flash } = usePage().props;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }

        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    return null;
}
