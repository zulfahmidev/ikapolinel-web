import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import { inputClasses, useFieldControlProps } from '@/components/site/field';
import { cn } from '@/lib/utils';

/** Password field with a show/hide toggle. */
export function PasswordInput({
    className,
    ...props
}: Omit<ComponentProps<'input'>, 'type'>) {
    const { t } = useLaravelReactI18n();
    const [visible, setVisible] = useState(false);
    const fieldProps = useFieldControlProps(props);
    const label = visible
        ? t('components.password.hide')
        : t('components.password.show');

    return (
        <div className="relative">
            <input
                type={visible ? 'text' : 'password'}
                className={cn(inputClasses, 'pr-12', className)}
                {...props}
                {...fieldProps}
            />
            <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={label}
                aria-pressed={visible}
                title={label}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-body transition-colors hover:text-ink"
            >
                {visible ? (
                    <EyeOff
                        className="size-5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                ) : (
                    <Eye
                        className="size-5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                )}
            </button>
        </div>
    );
}
