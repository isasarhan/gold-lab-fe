export enum ExpenseType {
    OneTime = 'one-time',
    Monthly = 'monthly'
}

export const EXPENSE_TYPE_LABELS: Record<ExpenseType, string> = {
    [ExpenseType.OneTime]: 'One-time',
    [ExpenseType.Monthly]: 'Monthly',
}

export interface IExpenseCategory {
    _id: string
    name: string
}

export interface IExpense {
    _id: string
    /** In USD. */
    amount: number
    description?: string
    /** The day it was paid, at midnight UTC. Read it with `fromDay`. */
    date: string
    category: IExpenseCategory | null
    type: ExpenseType
}

export interface ISaveExpense {
    amount: number
    description?: string
    /** yyyy-MM-dd */
    date: string
    category: string
    type: ExpenseType
}
