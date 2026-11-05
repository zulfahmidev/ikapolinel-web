import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Switch } from '@/components/site/switch';
import { update } from '@/routes/settings/privacy';

type Privacy = {
    show_email: boolean;
    show_phone: boolean;
    show_in_directory: boolean;
};

const ITEMS: { key: keyof Privacy; label: string; help: string }[] = [
    {
        key: 'show_email',
        label: 'Tampilkan email',
        help: 'Alumni terverifikasi lain dapat melihat email Anda dan menghubungi Anda lewat email.',
    },
    {
        key: 'show_phone',
        label: 'Tampilkan No. HP',
        help: 'Alumni terverifikasi lain dapat melihat No. HP Anda dan tombol WhatsApp.',
    },
    {
        key: 'show_in_directory',
        label: 'Tampil di direktori alumni',
        help: 'Profil Anda muncul di pencarian direktori alumni. Bila dimatikan, Anda tetap alumni terverifikasi.',
    },
];

export default function PrivacySettings({ privacy }: { privacy: Privacy }) {
    const form = useForm<Privacy>(privacy);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(update.url(), { preserveScroll: true });
    };

    return (
        <>
            <Head title="Privasi" />
            <Card className="p-5 md:p-6">
                <h2 className="text-xl font-bold text-ink">Privasi</h2>
                <p className="mt-1 text-body">
                    Atur data yang terlihat oleh alumni terverifikasi lain.
                    Admin selalu dapat melihat seluruh profil.
                </p>
                <form onSubmit={submit} className="mt-6 flex flex-col gap-6">
                    <ul className="flex flex-col divide-y divide-border">
                        {ITEMS.map(({ key, label, help }) => (
                            <li
                                key={key}
                                className="flex items-start justify-between gap-4 py-4 first:pt-0"
                            >
                                <label
                                    htmlFor={`privacy-${key}`}
                                    className="flex min-w-0 flex-col gap-1"
                                >
                                    <span className="font-semibold text-ink">
                                        {label}
                                    </span>
                                    <span className="text-sm text-body">
                                        {help}
                                    </span>
                                </label>
                                <Switch
                                    id={`privacy-${key}`}
                                    checked={form.data[key]}
                                    onCheckedChange={(checked) =>
                                        form.setData(key, checked)
                                    }
                                    className="mt-1"
                                />
                            </li>
                        ))}
                    </ul>
                    <div>
                        <Button
                            type="submit"
                            className="w-full sm:w-auto"
                            loading={form.processing}
                        >
                            Simpan
                        </Button>
                    </div>
                </form>
            </Card>
        </>
    );
}
