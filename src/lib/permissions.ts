import { Role } from '@/types/user';

type Resource =
  | 'users'
  | 'invoices'
  | 'receipts'
  | 'supply-payments'
  | 'salary-payment'
  | 'expenses'
  | 'factory'
  | 'analytics'
  | 'customers'
  | 'suppliers'
  | 'supplies'
  | 'balances'
  | 'employees'
  | 'attendances'
  | 'daily-workflow'
  | 'orders'
  | 'inventories';

export function canWrite(role: Role | string | undefined, resource: Resource): boolean {
  if (!role) return false;

  switch (resource) {
    case 'users':
      return role === Role.Admin;

    case 'invoices':
    case 'receipts':
    case 'supply-payments':
    case 'salary-payment':
    case 'expenses':
    case 'factory':
      return role === Role.Admin || role === Role.Manager;

    case 'analytics':
      return false;

    case 'customers':
    case 'suppliers':
    case 'supplies':
    case 'balances':
    case 'employees':
    case 'attendances':
    case 'daily-workflow':
    case 'orders':
    case 'inventories':
      return role === Role.Admin || role === Role.Manager;

    default:
      return false;
  }
}

export function canRead(role: Role | string | undefined, resource: Resource): boolean {
  if (!role) return false;

  switch (resource) {
    case 'users':
      return role === Role.Admin;

    case 'invoices':
    case 'receipts':
    case 'supply-payments':
    case 'salary-payment':
    case 'expenses':
    case 'factory':
      return role === Role.Admin || role === Role.Manager || role === Role.Moderator;

    case 'analytics':
      return role === Role.Admin || role === Role.Manager;

    case 'customers':
    case 'suppliers':
    case 'supplies':
    case 'balances':
    case 'employees':
    case 'attendances':
    case 'daily-workflow':
    case 'orders':
    case 'inventories':
      return true;

    default:
      return false;
  }
}

export function isAdmin(role: Role | string | undefined): boolean {
  return role === Role.Admin;
}

export function isElevated(role: Role | string | undefined): boolean {
  return role === Role.Admin || role === Role.Manager;
}
