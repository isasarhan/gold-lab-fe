import { CircleDollarSign, Clock, CreditCard, LayoutDashboard, Package, ReceiptText, Tags, Upload, Wallet, User, Users, Weight } from "lucide-react"
import { Role } from "@/types/user"
import { canRead, canWrite, isAdmin } from "@/lib/permissions"

export const generateSidebar = (pathName: string, role?: Role | string) => {
    return {
        navMain: [
            {
                title: "Dashboard",
                url: "/",
                icon: <LayoutDashboard />
            },

            // Users — Admin only
            ...(isAdmin(role) ? [{
                title: "Users",
                url: "#",
                items: [
                    {
                        title: "View Users",
                        url: "/admin/users",
                        isActive: pathName === "/admin/users",
                        icon: <Users />
                    },
                    {
                        title: "New User",
                        url: "/admin/users/add",
                        isActive: pathName === "/admin/users/add",
                        icon: <User />
                    },
                ],
            }] : []),

            {
                title: "Customers",
                url: "#",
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
                url: "#",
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
                url: "#",
                items: [
                    {
                        title: "View Suppliers",
                        url: "/admin/suppliers",
                        isActive: pathName === "/admin/suppliers",
                        icon: <Package />
                    },
                    {
                        title: "View Supplies",
                        url: "/admin/supplies",
                        isActive: pathName === "/admin/supplies",
                        icon: <Users />
                    },
                    {
                        title: "Payments",
                        url: "/admin/payments",
                        isActive: pathName === "/admin/payments",
                        icon: <Package />
                    },
                ],
            },

            // Expenses — Admin, Manager, Moderator only
            ...(canRead(role, 'expenses') ? [{
                title: "Expenses",
                url: "#",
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
                url: "#",
                items: [
                    {
                        title: "View Daily Report",
                        url: "/admin/daily-workflow",
                        isActive: pathName === "/admin/daily-workflow",
                        icon: <Users />
                    },
                ],
            },

            {
                title: "Employees",
                url: "#",
                items: [
                    {
                        title: "View Employees",
                        url: "/admin/employees",
                        isActive: pathName === "/admin/employees",
                        icon: <Users />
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
