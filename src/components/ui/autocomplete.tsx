import React, { FC, useState } from 'react';

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Check, ChevronsUpDown } from 'lucide-react';

export interface AutocompleteProps {
    className?: string
    options: { label: string, value: any }[]
    /** The picked option's `value`. */
    value?: any
    onChange?(v: any): void
    placeholder?: string
    emptyText?: string
}

const Autocomplete: FC<AutocompleteProps> = ({ options, value, onChange, placeholder = "Select option...", emptyText = "No option found." }) => {
    const [open, setOpen] = useState(false)
    const selected = options.find((option) => option.value === value)
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="justify-between"
                >
                    {selected?.label ?? placeholder}
                    <ChevronsUpDown className="opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className=" p-0">
                {/* Items are told apart by value, so two with the same name both work; the search looks at the name. */}
                <Command
                    filter={(_, search, keywords) =>
                        keywords?.join(" ").toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0
                    }
                >
                    <CommandInput placeholder="Search option..." />
                    <CommandList>
                        <CommandEmpty>{emptyText}</CommandEmpty>
                        <CommandGroup>
                            {options.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    value={String(option.value)}
                                    keywords={[option.label]}
                                    onSelect={() => {
                                        onChange?.(option.value)
                                        setOpen(false)
                                    }}
                                >
                                    {option.label}
                                    <Check
                                        className={cn(
                                            "ms-auto",
                                            option.value === value ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};

export default Autocomplete;