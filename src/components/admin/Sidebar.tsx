import Link from 'next/link';
import { LayoutDashboard, Package, ShoppingBag, Users, Settings, TrendingUp } from 'lucide-react';

export default function AdminSidebar() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Resumo', href: '/admin' },
    { icon: Package, label: 'Produtos', href: '/admin/products' },
    { icon: ShoppingBag, label: 'Pedidos', href: '/admin/orders' },
    { icon: Users, label: 'Clientes', href: '/admin/customers' },
    { icon: TrendingUp, label: 'Relatórios', href: '/admin/analytics' },
    { icon: Settings, label: 'Configurações', href: '/admin/settings' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 border-r bg-white p-6 hidden lg:block z-40">
      <div className="mb-10">
        <Link href="/admin" className="text-xl font-bold tracking-tight">
          Admin <span className="text-gray-400">AG</span>
        </Link>
      </div>
      <nav className="space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-black transition-all"
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
