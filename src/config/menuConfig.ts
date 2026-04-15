import { Permission } from '@/contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Target, 
  Building2, 
  ShoppingCart, 
  FileText, 
  CreditCard, 
  Package, 
  Layers, 
  BarChart3, 
  Settings 
} from 'lucide-react';

export interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path?: string;
  permission?: Permission;
  children?: MenuItem[];
}

export const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/',
  },
  {
    id: 'crm',
    label: 'CRM',
    icon: Users,
    children: [
      { 
        id: 'leads', 
        label: 'Leads', 
        icon: Target, 
        permission: 'crm.leads.read',
        children: [
          { id: 'leadsv1', label: 'Leads1', icon: Target, path: '/crm/leads/leadsv1', permission: 'crm.leads.read' },
        ],
      },
      { id: 'opportunities', label: 'Opportunities', icon: Target, path: '/crm/opportunities', permission: 'crm.opportunities.read' },
      { id: 'customers', label: 'Customers', icon: Building2, path: '/crm/customers', permission: 'crm.customers.read' },
    ],
  },
  {
    id: 'sales',
    label: 'Sales',
    icon: ShoppingCart,
    children: [
      { id: 'orders', label: 'Orders', icon: ShoppingCart, path: '/sales/orders', permission: 'sales.orders.read' },
      { id: 'invoices', label: 'Invoices', icon: FileText, path: '/sales/invoices', permission: 'sales.invoices.read' },
      { id: 'payments', label: 'Payments', icon: CreditCard, path: '/sales/payments', permission: 'sales.payments.read' },
    ],
  },
  {
    id: 'products',
    label: 'Products',
    icon: Package,
    children: [
      { id: 'inventory', label: 'Inventory', icon: Package, path: '/products/inventory', permission: 'products.inventory.read' },
      { id: 'categories', label: 'Categories', icon: Layers, path: '/products/categories', permission: 'products.categories.read' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: BarChart3,
    path: '/reports',
    permission: 'reports.read',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    path: '/settings',
    permission: 'settings.read',
  },
];
