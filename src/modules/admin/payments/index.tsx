'use client'
import Table from '@/components/common/table';
import { createPaymentColumns } from '@/components/columns/payments-columns';
import QueryContent from '@/components/common/query-content';
import TableSkeleton from '@/components/common/skeletons/table-skeleton';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { supplierTransactionFilters } from '@/queries/filters';
import { supplyPaymentListOptions, useDeleteSupplyPayment } from '@/queries/supply-payments';
import { useQuery } from '@tanstack/react-query';
import SupplierDatesfilter from '@/components/common/supplier-dates-filters';
import { ISupplyPayment } from '@/types/supply-payments';
import React, { FC, useMemo } from 'react';
import { toast } from 'sonner';
import { useErrorMessage } from "@/lib/errors/use-error-message";

export interface PaymentsModuleProps {
    canModify?: boolean;
}

const PaymentsModule: FC<PaymentsModuleProps> = ({ canModify = false }) => {
    const getErrorMessage = useErrorMessage();
    const { searchParams } = useUrlFilters(true);
    const { mutateAsync: deleteSupplyPayment } = useDeleteSupplyPayment();
    const query = useQuery(supplyPaymentListOptions(supplierTransactionFilters(searchParams)));

    const handleDelete = async (item: ISupplyPayment) => {
        try {
            await deleteSupplyPayment(item._id!);
            toast.success("supply payment removed successfully!");
        } catch (e: any) {
            toast.error(getErrorMessage(e));
        }
    }

    const columns = useMemo(() => createPaymentColumns(handleDelete, canModify), [canModify]);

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

export default PaymentsModule;
