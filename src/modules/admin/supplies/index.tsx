'use client'
import Table from '@/components/common/table';
import { createSupplyColumns } from '@/components/columns/supplies-columns';
import QueryContent from '@/components/common/query-content';
import TableSkeleton from '@/components/common/skeletons/table-skeleton';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { supplierTransactionFilters } from '@/queries/filters';
import { supplyListOptions, useDeleteSupply } from '@/queries/supplies';
import { useQuery } from '@tanstack/react-query';
import SupplierDatesfilter from '@/components/common/supplier-dates-filters';
import { ISupply } from '@/types/supply';
import React, { FC, useMemo } from 'react';
import { toast } from 'sonner';
import { useErrorMessage } from "@/lib/errors/use-error-message";

export interface SuppliesModuleProps {
    canModify?: boolean;
}

const SuppliesModule: FC<SuppliesModuleProps> = ({ canModify = false }) => {
    const getErrorMessage = useErrorMessage();
    const { searchParams } = useUrlFilters(true);
    const { mutateAsync: deleteSupply } = useDeleteSupply();
    const query = useQuery(supplyListOptions(supplierTransactionFilters(searchParams)));

    const handleDelete = async (item: ISupply) => {
        try {
            await deleteSupply(item._id!);
            toast.success("supply removed successfully!");
        } catch (e: any) {
            toast.error(getErrorMessage(e));
        }
    }

    const columns = useMemo(() => createSupplyColumns(handleDelete, canModify), [canModify]);

    return (
        <div className="flex flex-col gap-3 pb-7">
            <SupplierDatesfilter />
            <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} toolbar />}>
                {(list) => (
                    <Table
                        data={list.data}
                        columns={columns}
                        page={list.page}
                        pages={list.pages}
                        total={list.total}
                        isUpdating={query.isPlaceholderData}
                        shallow
                    />
                )}
            </QueryContent>
        </div>
    );
};

export default SuppliesModule;
