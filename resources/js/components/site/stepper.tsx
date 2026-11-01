import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

type StepperProps = {
    steps: string[];
    /** Zero-based index of the current step. */
    current: number;
    className?: string;
};

/** Horizontal progress through numbered steps. */
export function Stepper({ steps, current, className }: StepperProps) {
    return (
        <ol className={cn('flex w-full items-start', className)}>
            {steps.map((step, index) => {
                const done = index < current;
                const active = index === current;

                return (
                    <li
                        key={step}
                        aria-current={active ? 'step' : undefined}
                        className="relative flex flex-1 flex-col items-center gap-2 text-center"
                    >
                        {index > 0 && (
                            <span
                                className={cn(
                                    'absolute top-4 right-1/2 z-0 h-0.5 w-full',
                                    done || active ? 'bg-ink' : 'bg-border',
                                )}
                                aria-hidden="true"
                            />
                        )}
                        <span
                            className={cn(
                                'relative z-10 grid size-8 place-items-center rounded-full border-2 text-sm font-bold',
                                done && 'border-ink bg-ink text-background',
                                active && 'border-ink bg-primary text-ink',
                                !done &&
                                    !active &&
                                    'border-border bg-background text-body',
                            )}
                        >
                            {done ? (
                                <Check
                                    className="size-4"
                                    strokeWidth={3}
                                    aria-hidden="true"
                                />
                            ) : (
                                index + 1
                            )}
                        </span>
                        <span
                            className={cn(
                                'px-1 text-xs leading-tight md:text-sm',
                                active ? 'font-semibold text-ink' : 'text-body',
                            )}
                        >
                            {step}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}
