export enum PaymentTypeEnum {
    Bonus = 'bonus',
    Advance = 'advance',
    Overtime = 'overtime',
    Commission = 'commission',
    Monthly = 'monthly'
}

export interface ISalaryPayment {
    _id: string
    /** The employee as they were when paid. */
    employee: { _id: string; name: string; salary: number }
    /** The day it was paid, at midnight UTC. Read it with `fromDay`. */
    date: string
    amount: number
    type: PaymentTypeEnum
    description?: string
}

export interface IAddSalaryPayment {
    employee: string
    /** yyyy-MM-dd */
    date: string
    amount: number
    type: PaymentTypeEnum
    description?: string
}

export type IUpdateSalaryPayment = Omit<IAddSalaryPayment, 'employee'>
