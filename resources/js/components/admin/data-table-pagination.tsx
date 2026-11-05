import { router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Paginated } from '@/types';

export function DataTablePagination<T>({ data }: { data: Paginated<T> }) {
    const prev = data.links[0]?.url ?? null;
    const next = data.links[data.links.length - 1]?.url ?? null;

    const go = (url: string | null) => {
        if (url) {
            router.get(url, {}, { preserveState: true, preserveScroll: false });
        }
    };

    return (
        <div className="flex flex-col gap-2 border-t border-border p-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
                {data.total > 0
                    ? `Menampilkan ${String(data.from ?? 0)}–${String(data.to ?? 0)} dari ${String(data.total)}`
                    : 'Tidak ada data.'}
            </p>
            {data.last_page > 1 && (
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <Button
                        variant="outline"
                        className="h-11 md:h-9"
                        disabled={!prev}
                        onClick={() => go(prev)}
                    >
                        <ChevronLeft />
                        <span className="sr-only sm:not-sr-only">
                            Sebelumnya
                        </span>
                    </Button>
                    <span className="whitespace-nowrap">
                        Halaman {String(data.current_page)} dari{' '}
                        {String(data.last_page)}
                    </span>
                    <Button
                        variant="outline"
                        className="h-11 md:h-9"
                        disabled={!next}
                        onClick={() => go(next)}
                    >
                        <span className="sr-only sm:not-sr-only">
                            Berikutnya
                        </span>
                        <ChevronRight />
                    </Button>
                </div>
            )}
        </div>
    );
}
