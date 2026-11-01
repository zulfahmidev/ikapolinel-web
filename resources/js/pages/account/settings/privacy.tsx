import { Head, useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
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

const ITEMS: (keyof Privacy)[] = [
    'show_email',
    'show_phone',
    'show_in_directory',
];

export default function PrivacySettings({ privacy }: { privacy: Privacy }) {
    const { t } = useLaravelReactI18n();
    const form = useForm<Privacy>(privacy);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(update.url(), { preserveScroll: true });
    };

    return (
        <>
            <Head title={t('settings.privacy.title')} />
            <Card className="p-5 md:p-6">
                <h2 className="text-xl font-bold text-ink">
                    {t('settings.privacy.title')}
                </h2>
                <p className="mt-1 text-body">
                    {t('settings.privacy.description')}
                </p>
                <form onSubmit={submit} className="mt-6 flex flex-col gap-6">
                    <ul className="flex flex-col divide-y divide-border">
                        {ITEMS.map((key) => (
                            <li
                                key={key}
                                className="flex items-start justify-between gap-4 py-4 first:pt-0"
                            >
                                <label
                                    htmlFor={`privacy-${key}`}
                                    className="flex min-w-0 flex-col gap-1"
                                >
                                    <span className="font-semibold text-ink">
                                        {t(`settings.privacy.${key}.label`)}
                                    </span>
                                    <span className="text-sm text-body">
                                        {t(`settings.privacy.${key}.help`)}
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
                            {t('common.save')}
                        </Button>
                    </div>
                </form>
            </Card>
        </>
    );
}
