'use client'
import Table from '@/components/common/table';
import { createBalanceColumns } from '@/components/columns/balances-columns';
import { Card } from '@/components/ui/card';
import { BalancessSort, IBalance, IBalanceTotals } from '@/types/balance';
import React, { FC, useMemo } from 'react';
export interface BalancesModuleProps {
    data: {
        data: IBalance[];
        total: number;
        page: number;
        pages: number;
    }
    total: IBalanceTotals
    canModify?: boolean;
}
const BalancesModule: FC<BalancesModuleProps> = ({ data, total, canModify = false }) => {
    const columns = useMemo(() => createBalanceColumns(canModify), [canModify]);

    return (
        <div className='flex flex-col gap-3 pb-7'>
            <div className="flex flex-col lg:flex-row gap-6 ">
                <Card className="w-full p-6 gap-0">
                    <div className="flex justify-between lg:flex-row flex-col gap-3">
                        <span>Gold In Market</span>
                        <div className="flex items-center gap-3 min-w-0">
                            <span className="text-sm text-gray-500 shrink-0">Debit + :</span>
                            <span className="text-lg font-semibold text-yellow-700 truncate">{total.totalGoldPositive.toFixed(2)}gr</span>
                        </div>

                        <div className="flex items-center gap-3 min-w-0">
                            <span className="text-sm text-gray-500 shrink-0">Credit - :</span>
                            <span className="text-lg font-semibold text-yellow-900 truncate">{total.totalGoldNegative.toFixed(2)}gr</span>
                        </div>
                    </div>
                </Card>
                <Card className="w-full p-6 gap-0">
                    <div className="flex justify-between lg:flex-row flex-col gap-3">

                        <span>Cash In Market</span>
                        <div className="flex items-center gap-3 min-w-0">
                            <span className="text-sm text-gray-500 shrink-0">Debit + :</span>
                            <span className="text-lg font-semibold text-green-700 truncate">{total.totalCashPositive.toFixed(2)}$</span>
                        </div>

                        <div className="flex items-center gap-3 min-w-0">
                            <span className="text-sm text-gray-500 shrink-0">Credit - :</span>
                            <span className="text-lg font-semibold text-red-700 truncate">{total.totalCashNegative.toFixed(2)}$</span>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="w-full">
                <Table
                    data={data.data}
                    columns={columns}
                    page={data.page}
                    pages={data.pages}
                    total={data.total}
                    sortOptions={Object.values(BalancessSort).map((op) => ({
                        label: op, value: op
                    }))}
                />
            </div>

        </div>
    );
};

export default BalancesModule;