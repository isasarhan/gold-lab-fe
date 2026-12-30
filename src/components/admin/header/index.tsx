'use client'
import type { FC } from 'react';
import SearchInput from "@/components/common/searchInput";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { RefreshCcw, Search } from "lucide-react";
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { ModeToggle } from './mode-toggle';
import { LocaleSwitcher } from './locale-switcher';

interface AdminHeaderProps { }

const AdminHeader: FC<AdminHeaderProps> = () => {
    const router = useRouter()
    const pathName = usePathname()
    const queryClient = useQueryClient()

    const handleRefresh = () => {
        // Everything but edit forms, which must not change while someone is typing.
        void queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] !== 'edit' })
        router.push(pathName)
    }

    return (
        <header className="flex h-16 justify-between shrink-0 items-center gap-2 border-b mx-4">
            <div className="flex items-center">
                    <SidebarTrigger />
                <Separator orientation="vertical" className="me-2 h-4" />
            </div>
            <div className="flex justify-start gap-5">
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="outline" size="icon">
                            <Search />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 me-2 mt-2" align="start">
                        <SearchInput className='w-full' handleSearch={(query) => router.push(`${pathName}?query=${query}`)} />
                    </PopoverContent>
                </Popover>
                <Button
                    variant="outline" size="icon" onClick={handleRefresh}>
                    <RefreshCcw />
                </Button>
                <LocaleSwitcher />
                <ModeToggle />
            </div>
        </header>
    );
}

export default AdminHeader;
