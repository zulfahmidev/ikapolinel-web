import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type FieldContextValue = {
    id: string;
    describedBy?: string;
    invalid: boolean;
};

const FieldContext = createContext<FieldContextValue | null>(null);

/** Read by form controls to wire `id`, `aria-describedby` and `aria-invalid`. */
export function useField(): FieldContextValue | null {
    return useContext(FieldContext);
}

type FieldProps = {
    id: string;
    label: ReactNode;
    hint?: ReactNode;
    error?: string;
    required?: boolean;
    /** Rendered at the end of the label row (e.g. a "forgot password" link). */
    labelAction?: ReactNode;
    className?: string;
    children: ReactNode;
};

/** Label + control + hint + error message. */
export function Field({
    id,
    label,
    hint,
    error,
    required,
    labelAction,
    className,
    children,
}: FieldProps) {
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy =
        [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
        <FieldContext value={{ id, describedBy, invalid: Boolean(error) }}>
            <div className={cn('grid gap-1.5', className)}>
                <div className="flex items-center justify-between gap-3">
                    <label
                        htmlFor={id}
                        className="text-sm font-semibold text-ink"
                    >
                        {label}
                        {required && (
                            <span
                                className="text-destructive"
                                aria-hidden="true"
                            >
                                {' *'}
                            </span>
                        )}
                    </label>
                    {labelAction}
                </div>
                {children}
                {hint && (
                    <p id={hintId} className="text-sm text-body">
                        {hint}
                    </p>
                )}
                {error && (
                    <p id={errorId} className="text-sm text-destructive">
                        {error}
                    </p>
                )}
            </div>
        </FieldContext>
    );
}

/** Shared look of text-like controls (input, textarea, select, combobox trigger). */
export const inputClasses =
    'block w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-base text-ink placeholder:text-body transition-colors duration-150 outline-none focus:border-ink focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:bg-surface disabled:text-body aria-invalid:border-destructive';

/** Props a control takes from the surrounding <Field>. */
export function useFieldControlProps(props: {
    id?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
}) {
    const field = useField();

    return {
        id: props.id ?? field?.id,
        'aria-describedby': props['aria-describedby'] ?? field?.describedBy,
        'aria-invalid':
            props['aria-invalid'] ?? (field?.invalid ? true : undefined),
    };
}
