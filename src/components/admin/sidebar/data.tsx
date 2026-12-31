import type { ReactNode } from "react"
import { ArrowLeftRight, Banknote, CircleDollarSign, ClipboardCheck, ClipboardList, Clock, CreditCard, Factory, Flame, History, IdCard, LayoutDashboard, Package, ReceiptText, Scale, Settings, Tags, TrendingDown, Truck, Upload, UserCog, UserPlus, Users, Wallet, Weight } from "lucide-react"
import type messages from "../../../../messages/en/common.json"
import { Role } from "@/types/user"
import { canRead, canWrite, isAdmin } from "@/lib/permissions"

type SidebarMessages = typeof messages.sidebar

export interface NavLink {
    /** Key of the page's name in `common.sidebar.pages`. */
    page: keyof SidebarMessages["pages"]
    url: string
    isActive: boolean
    /** Shown alone when the sidebar is collapsed, so give each page its own. */
    icon: ReactNode
}

interface NavGroup {
    /** Key of the group's name in `common.sidebar.groups`. */
    group: keyof SidebarMessages["groups"]
    items: NavLink[]
}

export const generateSidebar = (pathName: string, role?: Role | string): { navMain: (NavLink | NavGroup)[] } => {
    return {
        navMain: [
            {
                page: "dashboard",
                url: "/admin/dashboard",
                isActive: pathName === "/admin/dashboard",
                icon: <LayoutDashboard />
            },

            // Users — Admin only
            ...(isAdmin(role) ? [{
                group: "users",
                items: [
                    {
                        page: "users",
                        url: "/admin/users",
                        isActive: pathName === "/admin/users",
                        icon: <UserCog />
                    },
                    {
                        page: "newUser",
                        url: "/admin/users/add",
                        isActive: pathName === "/admin/users/add",
                        icon: <UserPlus />
                    },
                ],
            }] satisfies NavGroup[] : []),

            {
                group: "customers",
                items: [
                    {
                        page: "customers",
                        url: "/admin/customers",
                        isActive: pathName === "/admin/customers",
                        icon: <Users />
                    },
                    {
                        page: "balances",
                        url: "/admin/balances",
                        isActive: pathName === "/admin/balances",
                        icon: <Weight />
                    }
                ],
            },

            // Transactions — Admin, Manager, Moderator only
            ...(canRead(role, 'invoices') ? [{
                group: "transactions",
                items: [
                    {
                        page: "invoices",
                        url: "/admin/invoices",
                        isActive: pathName === "/admin/invoices",
                        icon: <ReceiptText />
                    },
                    {
                        page: "receipts",
                        url: "/admin/receipts",
                        isActive: pathName === "/admin/receipts",
                        icon: <CreditCard />
                    }
                ],
            }] satisfies NavGroup[] : []),

            {
                group: "supplies",
                items: [
                    {
                        page: "suppliers",
                        url: "/admin/suppliers",
                        isActive: pathName === "/admin/suppliers",
                        icon: <Truck />
                    },
                    {
                        page: "supplies",
                        url: "/admin/supplies",
                        isActive: pathName === "/admin/supplies",
                        icon: <Package />
                    },
                    {
                        page: "supplierPayments",
                        url: "/admin/payments",
                        isActive: pathName === "/admin/payments",
                        icon: <Banknote />
                    },
                ],
            },

            // Expenses — Admin, Manager, Moderator only
            ...(canRead(role, 'expenses') ? [{
                group: "expenses",
                items: [
                    {
                        page: "expenses",
                        url: "/admin/expenses",
                        isActive: pathName === "/admin/expenses",
                        icon: <Wallet />
                    },
                    {
                        page: "expenseCategories",
                        url: "/admin/expenses/categories",
                        isActive: pathName === "/admin/expenses/categories",
                        icon: <Tags />
                    },
                ],
            }] satisfies NavGroup[] : []),

            // Factory gold — Admin, Manager (the accountant), Moderator (read-only)
            ...(canRead(role, 'factory') ? [{
                group: "factory",
                items: [
                    {
                        page: "factory",
                        url: "/admin/factory",
                        isActive: pathName === "/admin/factory",
                        icon: <Factory />
                    },
                    ...(canWrite(role, 'factory') ? [{
                        page: "handover",
                        url: "/admin/factory/handover",
                        isActive: pathName === "/admin/factory/handover",
                        icon: <ArrowLeftRight />
                    }] satisfies NavLink[] : []),
                    {
                        page: "melting",
                        url: "/admin/factory/melting",
                        isActive: pathName === "/admin/factory/melting",
                        icon: <Flame />
                    },
                    {
                        page: "closing",
                        url: "/admin/factory/closing",
                        isActive: pathName === "/admin/factory/closing",
                        icon: <ClipboardCheck />
                    },
                    {
                        page: "losses",
                        url: "/admin/factory/losses",
                        isActive: pathName === "/admin/factory/losses",
                        icon: <TrendingDown />
                    },
                    {
                        page: "goldHistory",
                        url: "/admin/factory/movements",
                        isActive: pathName === "/admin/factory/movements",
                        icon: <History />
                    },
                    ...(isAdmin(role) ? [{
                        page: "openingBalance",
                        url: "/admin/factory/opening",
                        isActive: pathName === "/admin/factory/opening",
                        icon: <Scale />
                    }, {
                        page: "factorySettings",
                        url: "/admin/factory/settings",
                        isActive: pathName === "/admin/factory/settings",
                        icon: <Settings />
                    }] satisfies NavLink[] : []),
                ],
            }] satisfies NavGroup[] : []),

            {
                group: "dailyWorkflow",
                items: [
                    {
                        page: "dailyReport",
                        url: "/admin/daily-workflow",
                        isActive: pathName === "/admin/daily-workflow",
                        icon: <ClipboardList />
                    },
                ],
            },

            {
                group: "employees",
                items: [
                    {
                        page: "employees",
                        url: "/admin/employees",
                        isActive: pathName === "/admin/employees",
                        icon: <IdCard />
                    },
                    // Salary Payment — Admin and Manager only (financial)
                    ...(canRead(role, 'salary-payment') ? [{
                        page: "salaryPayments",
                        url: "/admin/employees/payments",
                        isActive: pathName === "/admin/employees/payments",
                        icon: <CircleDollarSign />
                    }] satisfies NavLink[] : []),
                    {
                        page: "attendances",
                        url: "/admin/employees/attendence",
                        isActive: pathName === "/admin/employees/attendence",
                        icon: <Clock />
                    },
                    // Upload Attendances — write action, Admin and Manager only
                    ...(canWrite(role, 'attendances') ? [{
                        page: "uploadAttendances",
                        url: "/admin/employees/attendence/upload",
                        isActive: pathName === "/admin/employees/attendence/upload",
                        icon: <Upload />
                    }] satisfies NavLink[] : []),
                ],
            },

        ],
    }
}
