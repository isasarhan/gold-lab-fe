import type { ReactNode } from "react"
import { Banknote, CircleDollarSign, ClipboardList, Clock, CreditCard, IdCard, LayoutDashboard, Package, ReceiptText, Tags, Truck, Upload, UserCog, UserPlus, Users, Wallet, Weight } from "lucide-react"
import { Role } from "@/types/user"
import { canRead, canWrite, isAdmin } from "@/lib/permissions"

export interface NavLink {
    title: string
    url: string
    isActive: boolean
    /** Shown alone when the sidebar is collapsed, so give each page its own. */
    icon: ReactNode
}

interface NavGroup {
    title: string
    items: NavLink[]
}

export const generateSidebar = (pathName: string, role?: Role | string): { navMain: (NavLink | NavGroup)[] } => {
    return {
        navMain: [
            {
                title: "Dashboard",
                url: "/admin/dashboard",
                isActive: pathName === "/admin/dashboard",
                icon: <LayoutDashboard />
            },

            // Users — Admin only
            ...(isAdmin(role) ? [{
                title: "Users",
                items: [
                    {
                        title: "View Users",
                        url: "/admin/users",
                        isActive: pathName === "/admin/users",
                        icon: <UserCog />
                    },
                    {
                        title: "New User",
                        url: "/admin/users/add",
                        isActive: pathName === "/admin/users/add",
                        icon: <UserPlus />
                    },
                ],
            }] : []),

            {
                title: "Customers",
                items: [
                    {
                        title: "View Customers",
                        url: "/admin/customers",
                        isActive: pathName === "/admin/customers",
                        icon: <Users />
                    },
                    {
                        title: "View Balances",
                        url: "/admin/balances",
                        isActive: pathName === "/admin/balances",
                        icon: <Weight />
                    }
                ],
            },

            // Transactions — Admin, Manager, Moderator only
            ...(canRead(role, 'invoices') ? [{
                title: "Transactions",
                items: [
                    {
                        title: "Invoices",
                        url: "/admin/invoices",
                        isActive: pathName === "/admin/invoices",
                        icon: <ReceiptText />
                    },
                    {
                        title: "Receipts",
                        url: "/admin/receipts",
                        isActive: pathName === "/admin/receipts",
                        icon: <CreditCard />
                    }
                ],
            }] : []),

            {
                title: "Supplies",
                items: [
                    {
                        title: "View Suppliers",
                        url: "/admin/suppliers",
                        isActive: pathName === "/admin/suppliers",
                        icon: <Truck />
                    },
                    {
                        title: "View Supplies",
                        url: "/admin/supplies",
                        isActive: pathName === "/admin/supplies",
                        icon: <Package />
                    },
                    {
                        title: "Payments",
                        url: "/admin/payments",
                        isActive: pathName === "/admin/payments",
                        icon: <Banknote />
                    },
                ],
            },

            // Expenses — Admin, Manager, Moderator only
            ...(canRead(role, 'expenses') ? [{
                title: "Expenses",
                items: [
                    {
                        title: "View Expenses",
                        url: "/admin/expenses",
                        isActive: pathName === "/admin/expenses",
                        icon: <Wallet />
                    },
                    {
                        title: "Categories",
                        url: "/admin/expenses/categories",
                        isActive: pathName === "/admin/expenses/categories",
                        icon: <Tags />
                    },
                ],
            }] : []),

            {
                title: "Daily Workflow",
                items: [
                    {
                        title: "View Daily Report",
                        url: "/admin/daily-workflow",
                        isActive: pathName === "/admin/daily-workflow",
                        icon: <ClipboardList />
                    },
                ],
            },

            {
                title: "Employees",
                items: [
                    {
                        title: "View Employees",
                        url: "/admin/employees",
                        isActive: pathName === "/admin/employees",
                        icon: <IdCard />
                    },
                    // Salary Payment — Admin and Manager only (financial)
                    ...(canRead(role, 'salary-payment') ? [{
                        title: "Salary Payment",
                        url: "/admin/employees/payments",
                        isActive: pathName === "/admin/employees/payments",
                        icon: <CircleDollarSign />
                    }] : []),
                    {
                        title: "View Attendences",
                        url: "/admin/employees/attendence",
                        isActive: pathName === "/admin/employees/attendence",
                        icon: <Clock />
                    },
                    // Upload Attendances — write action, Admin and Manager only
                    ...(canWrite(role, 'attendances') ? [{
                        title: "Upload Attendences",
                        url: "/admin/employees/attendence/upload",
                        isActive: pathName === "/admin/employees/attendence/upload",
                        icon: <Upload />
                    }] : []),
                ],
            },

        ],
    }
}
