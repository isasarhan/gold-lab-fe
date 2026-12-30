'use client'
import React, { FC } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Filter } from 'lucide-react';
import { useUrlFilters } from '@/hooks/use-url-filters';

export interface SortFilterProps {
    options: { label: string, value: string }[];
}

const SortFilter: FC<SortFilterProps> = ({ options }) => {
    const { setFilter } = useUrlFilters();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger><Filter /></DropdownMenuTrigger>
            <DropdownMenuContent>
                {options.map((option) => (
                    <DropdownMenuItem key={option.value} onClick={() => setFilter('sort', option.value)}>{option.label}</DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default SortFilter;