'use client'
import Table from '@/components/common/table';
import { createBalanceColumns } from '@/components/columns/balances-columns';
import QueryContent from '@/components/common/query-content';
import TableSkeleton from '@/components/common/skeletons/table-skeleton';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { balanceListOptions } from '@/queries/balances';
import { BalancessSort } from '@/types/balance';
import { useQuery } from '@tanstack/react-query';
import React, { FC, useMemo } from 'react';
import BalanceTotals from './totals';

export interface BalancesModuleProps {
    canModify?: boolean;
}

const SORT_OPTIONS = Object.values(BalancessSort).map((sort) => ({ label: sort, value: sort }));

const BalancesModule: FC<BalancesModuleProps> = ({ canModify = false }) => {
    const { searchParams } = useUrlFilters(true);
    const query = useQuery(
        balanceListOptions({
            searchTerm: searchParams.get('query') ?? undefined,
            sort: searchParams.get('sort') ?? undefined,
            page: searchParams.get('page') ?? undefined,
        }),
    );
    const columns = useMemo(() => createBalanceColumns(canModify), [canModify]);

    return (
        <div className='flex flex-col gap-3 pb-7'>
            <BalanceTotals />
            <div className="w-full">
                <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} toolbar />}>
                    {(balances) => (
                        <Table
                            data={balances.data}
                            columns={columns}
                            page={balances.page}
                            pages={balances.pages}
                            total={balances.total}
                            sortOptions={SORT_OPTIONS}
                            isUpdating={query.isPlaceholderData}
                            shallow
                        />
                    )}
                </QueryContent>
            </div>
        </div>
    );
};

export default BalancesModule;
