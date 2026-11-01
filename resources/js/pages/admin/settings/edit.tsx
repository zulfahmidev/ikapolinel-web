import { Head, useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import type { FormEvent } from 'react';
import { PageHeader } from '@/components/admin/page-header';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import admin from '@/routes/admin';

type Props = {
    settings: {
        required_recommendations: number;
    };
};

export default function SettingsEdit({ settings }: Props) {
    const { t } = useLaravelReactI18n();
    const form = useForm({
        required_recommendations: settings.required_recommendations,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(admin.settings.update.url(), { preserveScroll: true });
    };

    return (
        <>
            <Head title={t('admin.settings.title')} />
            <PageHeader
                title={t('admin.settings.title')}
                description={t('admin.settings.description')}
            />
            <form onSubmit={submit} className="max-w-2xl">
                <Card>
                    <CardHeader>
                        <CardTitle>
                            {t('admin.settings.alumni_section')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-2">
                        <Label htmlFor="required_recommendations">
                            {t('admin.settings.required_recommendations')}
                        </Label>
                        <Input
                            id="required_recommendations"
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={5}
                            className="h-11 w-28 md:h-9"
                            value={form.data.required_recommendations}
                            onChange={(event) =>
                                form.setData(
                                    'required_recommendations',
                                    Number(event.target.value),
                                )
                            }
                            aria-invalid={
                                !!form.errors.required_recommendations
                            }
                            aria-describedby="required_recommendations_help"
                            required
                        />
                        <p
                            id="required_recommendations_help"
                            className="text-sm text-muted-foreground"
                        >
                            {t('admin.settings.required_recommendations_help')}
                        </p>
                        <InputError
                            message={form.errors.required_recommendations}
                        />
                    </CardContent>
                    <CardFooter className="justify-end">
                        <Button
                            type="submit"
                            className="h-11 md:h-9"
                            disabled={form.processing || !form.isDirty}
                        >
                            {t('admin.common.save')}
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </>
    );
}

SettingsEdit.layout = {
    breadcrumbs: [{ title: 'admin.settings.title' }],
};
