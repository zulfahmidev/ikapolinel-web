import { useLaravelReactI18n } from 'laravel-react-i18n';
import { MoreHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type RowAction = {
    label: string;
    icon?: LucideIcon;
    onSelect: () => void;
    destructive?: boolean;
};

export function DataTableRowActions({ actions }: { actions: RowAction[] }) {
    const { t } = useLaravelReactI18n();

    if (actions.length === 0) {
        return null;
    }

    const regular = actions.filter((action) => !action.destructive);
    const destructive = actions.filter((action) => action.destructive);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-11 md:size-8"
                    aria-label={t('admin.common.open_menu')}
                    onClick={(event) => event.stopPropagation()}
                >
                    <MoreHorizontal />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                onClick={(event) => event.stopPropagation()}
            >
                {regular.map((action) => (
                    <DropdownMenuItem
                        key={action.label}
                        className="min-h-11 md:min-h-8"
                        onSelect={action.onSelect}
                    >
                        {action.icon && <action.icon />}
                        {action.label}
                    </DropdownMenuItem>
                ))}
                {regular.length > 0 && destructive.length > 0 && (
                    <DropdownMenuSeparator />
                )}
                {destructive.map((action) => (
                    <DropdownMenuItem
                        key={action.label}
                        variant="destructive"
                        className="min-h-11 md:min-h-8"
                        onSelect={action.onSelect}
                    >
                        {action.icon && <action.icon />}
                        {action.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
