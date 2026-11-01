import { useLaravelReactI18n } from 'laravel-react-i18n';
import type { FormEvent, ReactNode } from 'react';
import { useId } from 'react';
import { Button } from '@/components/site/button';
import { Modal, ModalClose } from '@/components/site/modal';

type EditModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    processing: boolean;
    onSubmit: () => void;
    /** Extra footer button on the left (e.g. "Hapus" for an entry). */
    extraAction?: ReactNode;
    size?: 'sm' | 'md' | 'lg';
    children: ReactNode;
};

/** Modal with a form and "Batal / Simpan" footer, used by every profile section. */
export function EditModal({
    open,
    onOpenChange,
    title,
    description,
    processing,
    onSubmit,
    extraAction,
    size = 'md',
    children,
}: EditModalProps) {
    const { t } = useLaravelReactI18n();
    const formId = useId();

    const submit = (event: FormEvent) => {
        event.preventDefault();
        onSubmit();
    };

    return (
        <Modal
            open={open}
            onOpenChange={onOpenChange}
            title={title}
            description={description}
            size={size}
            footer={
                <>
                    {extraAction && (
                        <div className="sm:mr-auto">{extraAction}</div>
                    )}
                    <ModalClose asChild>
                        <Button variant="outline">{t('common.cancel')}</Button>
                    </ModalClose>
                    <Button type="submit" form={formId} loading={processing}>
                        {t('common.save')}
                    </Button>
                </>
            }
        >
            <form
                id={formId}
                onSubmit={submit}
                className="flex flex-col gap-5"
                noValidate
            >
                {children}
            </form>
        </Modal>
    );
}
