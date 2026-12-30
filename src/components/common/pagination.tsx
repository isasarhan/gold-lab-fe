'use client';
import type { FC } from 'react';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '../ui/pagination';
import { useUrlFilters } from '@/hooks/use-url-filters';

interface PaginationCompProps {
    total: number;
    page: number;
    pages: number;
    /** See useUrlFilters. */
    shallow?: boolean;
}

const PaginationComp: FC<PaginationCompProps> = ({ page = 1, pages, shallow }) => {
    const { setFilter } = useUrlFilters(shallow);

    const goToPage = (newPage: number) => setFilter('page', newPage.toString());

    const generatePageNumbers = () => {
        const visiblePages = [];

        if (pages <= 5) {
            for (let i = 1; i <= pages; i++) {
                visiblePages.push(i);
            }
        } else {
            visiblePages.push(1);
            if (page > 3) visiblePages.push(-1); // -1 will be ellipsis

            const start = Math.max(2, page - 1);
            const end = Math.min(pages - 1, page + 1);

            for (let i = start; i <= end; i++) {
                visiblePages.push(i);
            }

            if (page < pages - 2) visiblePages.push(-1);
            visiblePages.push(pages);
        }

        return visiblePages;
    };

    const pagesArray = generatePageNumbers();

    return (
        <Pagination>
            <PaginationContent>
                <PaginationItem>
                    <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            if (page > 1) goToPage(page - 1);
                        }}
                    />
                </PaginationItem>

                {pagesArray.map((p, index) =>
                    p === -1 ? (
                        <PaginationItem key={`ellipsis-${index}`}>
                            <PaginationEllipsis />
                        </PaginationItem>
                    ) : (
                        <PaginationItem key={p}>
                            <PaginationLink
                                href="#"
                                isActive={p === page}
                                onClick={(e) => {
                                    e.preventDefault();
                                    goToPage(p);
                                }}
                            >
                                {p}
                            </PaginationLink>
                        </PaginationItem>
                    )
                )}

                <PaginationItem>
                    <PaginationNext
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            if (page < pages) goToPage(page + 1);
                        }}
                    />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    );
};

export default PaginationComp;
