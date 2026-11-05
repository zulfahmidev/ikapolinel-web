import { Head, useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ExternalLink, Save } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { ImageUpload } from '@/components/admin/image-upload';
import { PageHeader } from '@/components/admin/page-header';
import { RichTextEditor } from '@/components/admin/rich-text-editor';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import admin from '@/routes/admin';
import { show as jobShow } from '@/routes/jobs';

type JobStatus = 'draft' | 'published' | 'closed';

type JobData = {
    id: number;
    title: string;
    slug: string;
    company_name: string;
    company_logo_url: string | null;
    location: string;
    employment_type: string;
    work_arrangement: string;
    salary_min: number | null;
    salary_max: number | null;
    description: string;
    apply_url: string | null;
    apply_email: string | null;
    deadline: string | null;
    status: JobStatus;
    is_open: boolean;
};

type Props = {
    job: JobData | null;
    employmentTypes: string[];
    workArrangements: string[];
    statuses: JobStatus[];
};

type FormData = {
    title: string;
    slug: string;
    company_name: string;
    location: string;
    employment_type: string;
    work_arrangement: string;
    salary_min: string;
    salary_max: string;
    description: string;
    apply_url: string;
    apply_email: string;
    deadline: string;
    status: JobStatus;
    company_logo: File | null;
    remove_company_logo: boolean;
};

type TextKey =
    | 'title'
    | 'slug'
    | 'company_name'
    | 'location'
    | 'salary_min'
    | 'salary_max'
    | 'apply_url'
    | 'apply_email'
    | 'deadline';

/** Label + control + error, the admin form field layout. */
function FormField({
    id,
    label,
    error,
    help,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    help?: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {help && <p className="text-xs text-muted-foreground">{help}</p>}
            <InputError message={error} />
        </div>
    );
}

export default function JobForm({
    job,
    employmentTypes,
    workArrangements,
    statuses,
}: Props) {
    const { t } = useLaravelReactI18n();
    const form = useForm<FormData>({
        title: job?.title ?? '',
        slug: job?.slug ?? '',
        company_name: job?.company_name ?? '',
        location: job?.location ?? '',
        employment_type: job?.employment_type ?? employmentTypes[0],
        work_arrangement: job?.work_arrangement ?? workArrangements[0],
        salary_min: job?.salary_min?.toString() ?? '',
        salary_max: job?.salary_max?.toString() ?? '',
        description: job?.description ?? '',
        apply_url: job?.apply_url ?? '',
        apply_email: job?.apply_email ?? '',
        deadline: job?.deadline ?? '',
        status: job?.status ?? 'draft',
        company_logo: null,
        remove_company_logo: false,
    });
    const errors = form.errors as Record<string, string | undefined>;
    const title = job
        ? t('admin.jobs.edit_title')
        : t('admin.jobs.create_title');

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const url = job
            ? admin.jobs.update.url(job.id)
            : admin.jobs.store.url();

        // Files need multipart POST; updates are spoofed as PUT.
        form.transform((data) => (job ? { ...data, _method: 'put' } : data));
        form.post(url, {
            preserveScroll: true,
            onSuccess: () =>
                form.setData((data) => ({
                    ...data,
                    company_logo: null,
                    remove_company_logo: false,
                })),
        });
    };

    const input = (
        key: TextKey,
        props: {
            type?: string;
            inputMode?: 'url' | 'email' | 'numeric';
            placeholder?: string;
            className?: string;
            help?: string;
        } = {},
    ) => (
        <FormField
            id={key}
            label={t(`admin.jobs.fields.${key}`)}
            error={errors[key]}
            help={props.help}
        >
            <Input
                id={key}
                type={props.type ?? 'text'}
                inputMode={props.inputMode}
                placeholder={props.placeholder}
                min={props.type === 'number' ? 0 : undefined}
                value={form.data[key]}
                onChange={(event) => form.setData(key, event.target.value)}
                className={props.className ?? 'h-11 md:h-9'}
                aria-invalid={!!errors[key]}
            />
        </FormField>
    );

    const select = (
        key: 'employment_type' | 'work_arrangement' | 'status',
        values: string[],
        labelKey: (value: string) => string,
    ) => (
        <FormField
            id={key}
            label={t(`admin.jobs.fields.${key}`)}
            error={errors[key]}
        >
            <Select
                value={form.data[key]}
                onValueChange={(value) =>
                    form.setData((data) => ({ ...data, [key]: value }))
                }
            >
                <SelectTrigger id={key} className="h-11 w-full md:h-9">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {values.map((value) => (
                        <SelectItem key={value} value={value}>
                            {t(labelKey(value))}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </FormField>
    );

    return (
        <>
            <Head title={title} />
            <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
                <PageHeader
                    title={title}
                    actions={
                        <>
                            {job && job.status !== 'draft' && (
                                <Button
                                    variant="outline"
                                    className="h-11 md:h-9"
                                    asChild
                                >
                                    <a
                                        href={jobShow.url(job.slug)}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <ExternalLink />
                                        {t('admin.jobs.view_public')}
                                    </a>
                                </Button>
                            )}
                            <Button
                                type="submit"
                                className="h-11 md:h-9"
                                disabled={form.processing}
                            >
                                <Save />
                                {t('admin.common.save')}
                            </Button>
                        </>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="py-0">
                            <CardContent className="flex flex-col gap-5 p-4 md:p-6">
                                {input('title', {
                                    className:
                                        'h-11 text-base font-semibold md:h-10',
                                })}
                                {input('slug', {
                                    help: t('admin.jobs.slug_help'),
                                    className: 'h-11 font-mono text-sm md:h-9',
                                })}
                                <FormField
                                    id="description"
                                    label={t('admin.jobs.fields.description')}
                                    error={errors.description}
                                >
                                    <RichTextEditor
                                        id="description"
                                        value={form.data.description}
                                        onChange={(html) =>
                                            form.setData('description', html)
                                        }
                                        invalid={!!errors.description}
                                    />
                                </FormField>
                            </CardContent>
                        </Card>

                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    {t('admin.jobs.details_card')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 px-5 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    {input('location')}
                                </div>
                                {select(
                                    'employment_type',
                                    employmentTypes,
                                    (value) => `enums.employment_type.${value}`,
                                )}
                                {select(
                                    'work_arrangement',
                                    workArrangements,
                                    (value) =>
                                        `enums.work_arrangement.${value}`,
                                )}
                                {input('salary_min', {
                                    type: 'number',
                                    inputMode: 'numeric',
                                    placeholder: '5000000',
                                })}
                                {input('salary_max', {
                                    type: 'number',
                                    inputMode: 'numeric',
                                    placeholder: '8000000',
                                })}
                                <p className="text-xs text-muted-foreground sm:col-span-2">
                                    {t('admin.jobs.salary_help')}
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    {t('admin.jobs.apply_card')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 px-5 sm:grid-cols-2">
                                {input('apply_url', {
                                    type: 'url',
                                    inputMode: 'url',
                                    placeholder: 'https://',
                                })}
                                {input('apply_email', {
                                    type: 'email',
                                    inputMode: 'email',
                                })}
                                <p className="text-xs text-muted-foreground sm:col-span-2">
                                    {t('admin.jobs.apply_help')}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    {t('admin.jobs.settings_card')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 px-5">
                                {select(
                                    'status',
                                    statuses,
                                    (value) => `admin.status.${value}`,
                                )}
                                {input('deadline', {
                                    type: 'date',
                                    help: t('admin.jobs.deadline_help'),
                                })}
                            </CardContent>
                        </Card>

                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    {t('admin.jobs.company_card')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 px-5">
                                {input('company_name')}
                                <FormField
                                    id="company_logo"
                                    label={t('admin.jobs.fields.company_logo')}
                                    error={errors.company_logo}
                                    help={t('admin.jobs.logo_hint')}
                                >
                                    <div className="w-32">
                                        <ImageUpload
                                            id="company_logo"
                                            preset="company_logo"
                                            value={
                                                form.data.remove_company_logo
                                                    ? null
                                                    : (job?.company_logo_url ??
                                                      null)
                                            }
                                            onChange={(file) =>
                                                form.setData((data) => ({
                                                    ...data,
                                                    company_logo: file,
                                                    remove_company_logo:
                                                        file === null,
                                                }))
                                            }
                                        />
                                    </div>
                                </FormField>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="flex justify-end lg:hidden">
                    <Button
                        type="submit"
                        className="h-11 w-full sm:w-auto"
                        disabled={form.processing}
                    >
                        <Save />
                        {t('admin.common.save')}
                    </Button>
                </div>
            </form>
        </>
    );
}

JobForm.layout = {
    breadcrumbs: [{ title: 'admin.jobs.title', href: admin.jobs.index.url() }],
};
