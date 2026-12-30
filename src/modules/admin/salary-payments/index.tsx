"use client";
import { Card, CardContent } from '@/components/ui/card';
import QueryContent from '@/components/common/query-content';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { salaryFilters } from '@/queries/filters';
import { salaryReportsOptions } from '@/queries/salaries';
import { useQuery } from '@tanstack/react-query';
import React, { FC } from 'react';
import PaymentsDialog from './components/payments-dialog';
import { Pen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import ReportsFilter from './components/reports-filter';
import SalaryCardsSkeleton, { SALARY_GRID } from './skeleton';
import { cn } from '@/lib/utils';

export interface EmployeePaymentsModuleProps {
    canModify?: boolean;
}

const EmployeePaymentsModule: FC<EmployeePaymentsModuleProps> = ({ canModify = false }) => {
    const { searchParams } = useUrlFilters();
    const query = useQuery(salaryReportsOptions(salaryFilters(searchParams)));

    return (
        <div className='flex flex-col gap-5'>
            {/* The key makes the form follow the URL, e.g. when going back. */}
            <ReportsFilter key={searchParams.toString()} />
            <QueryContent query={query} skeleton={<SalaryCardsSkeleton />}>
                {(reports) => (
            <div aria-busy={query.isPlaceholderData} className={cn(SALARY_GRID, query.isPlaceholderData && 'opacity-60')}>
                {reports.length === 0 && (
                    <p className="col-span-full py-10 text-center text-sm text-muted-foreground">No salary payments for this month.</p>
                )}
                {
                    reports.map((report) => {
                        return (
                            <Card key={report._id} >
                                <CardContent>
                                    <div className='flex justify-between items-center mb-3'>
                                        <div className='font-bold text-lg'>{report.employee.name}</div>
                                        <div className='flex gap-3'>
                                            {canModify && <Button variant="outline" size={'icon'}><Pen /></Button>}
                                            <PaymentsDialog report={report} />
                                        </div>
                                    </div>
                                    <div>{report.date.month} - {report.date.year}</div>
                                    <div> Salary: <span className='text-green-700'>{report.employee.salary}$</span></div>
                                    <div className="flex justify-between">
                                        <div>Number of Payments: </div>
                                        <Badge>{report.payments.length}</Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })
                }
            </div>
                )}
            </QueryContent>
        </div>
    );
};

export default EmployeePaymentsModule;