'use client'
import CustomerDatesfilter from '@/components/common/customer-dates-filters';
import Table from '@/components/common/table';
import { createReceiptColumns } from '@/components/columns/receipts-columns';
import QueryContent from '@/components/common/query-content';
import TableSkeleton from '@/components/common/skeletons/table-skeleton';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { transactionFilters } from '@/queries/filters';
import { useCustomerSelect } from '@/hooks/use-customer-select';
import { receiptListOptions, useDeleteReceipt } from '@/queries/receipts';
import { IِReceipt } from '@/types/receipts';
import { useQuery } from '@tanstack/react-query';
import React, { FC, useMemo } from 'react';
import { toast } from 'sonner';
import { useErrorMessage } from "@/lib/errors/use-error-message";

export interface ReceiptsModuleProps {
    canModify?: boolean;
}

const ReceiptsModule: FC<ReceiptsModuleProps> = ({ canModify = false }) => {
    const getErrorMessage = useErrorMessage();
    const { searchParams } = useUrlFilters(true);
    const { customers, emptyText } = useCustomerSelect();
    const { mutateAsync: deleteReceipt } = useDeleteReceipt();

    const filters = transactionFilters(searchParams);
    const query = useQuery(receiptListOptions(filters));

    const handleDelete = async (item: IِReceipt) => {
        try {
            await deleteReceipt(item?._id!);
            toast.success("receipt removed successfully!");
        } catch (e: any) {
            toast.error(getErrorMessage(e));
        }
    }

    const columns = useMemo(() => createReceiptColumns(handleDelete, canModify), [canModify]);

    return (
        <div className="flex flex-col gap-3 pb-7">
            <CustomerDatesfilter customers={customers} emptyText={emptyText} shallow />
            <QueryContent
                query={query}
                // The API only lists receipts once a customer is chosen, so there's no total bar before that.
                skeleton={<TableSkeleton columns={columns.length} toolbar={!!filters.customer} />}
            >
                {(receipts) => (
                    <Table
                        data={receipts.data}
                        columns={columns}
                        page={receipts.page}
                        pages={receipts.pages}
                        total={receipts.total}
                        isUpdating={query.isPlaceholderData}
                        shallow
                    />
                )}
            </QueryContent>
        </div>
    );
};

export default ReceiptsModule;
