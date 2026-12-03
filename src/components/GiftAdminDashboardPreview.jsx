import { useMemo, useState } from 'react';
import './GiftAdminDashboardPreview.css';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BadgePercent,
  BarChart3,
  Bell,
  Boxes,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  CreditCard,
  Download,
  FileBarChart,
  Gift,
  Image as ImageIcon,
  Layers3,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  MoreHorizontal,
  Package,
  PackageCheck,
  Palette,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Tags,
  TicketPercent,
  Truck,
  UserRound,
  UsersRound,
  Video,
  X,
  XCircle,
} from 'lucide-react';

const navigation = [
  { title: 'Workspace', links: [{ id: 'overview', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    title: 'Gift catalogue',
    links: [
      { id: 'products', label: 'All Products', icon: Package },
      { id: 'best-selling', label: 'Best Sellers', icon: Sparkles },
      { id: 'new-arrivals', label: 'New Arrivals', icon: ShoppingBag },
      { id: 'add-product', label: 'Add Product', icon: Plus },
      { id: 'categories', label: 'Gift Categories', icon: Layers3 },
      { id: 'inventory', label: 'Inventory', icon: Boxes },
    ],
  },
  {
    title: 'Orders & people',
    links: [
      { id: 'all-orders', label: 'All Orders', icon: ClipboardList },
      { id: 'pending-orders', label: 'Pending Orders', icon: CircleAlert },
      { id: 'processing-orders', label: 'Processing', icon: PackageCheck },
      { id: 'shipped-orders', label: 'Shipped', icon: Truck },
      { id: 'delivered-orders', label: 'Delivered', icon: Check },
      { id: 'cancelled-orders', label: 'Cancelled', icon: XCircle },
      { id: 'customers', label: 'Customers', icon: UsersRound },
      { id: 'gift-enquiries', label: 'Gift Enquiries', icon: MessageSquareText },
    ],
  },
  {
    title: 'Promote & inspire',
    links: [
      { id: 'discounts', label: 'Discounts', icon: BadgePercent },
      { id: 'coupons', label: 'Gift Coupons', icon: TicketPercent },
      { id: 'collections', label: 'Collections', icon: Gift },
      { id: 'reviews', label: 'Reviews', icon: Star },
      { id: 'storefront', label: 'Homepage & Banners', icon: ImageIcon },
      { id: 'brand-assets', label: 'Brand Assets', icon: Palette },
      { id: 'gift-videos', label: 'Gift Videos', icon: Video },
      { id: 'social-media', label: 'Social Media', icon: BriefcaseBusiness },
    ],
  },
  {
    title: 'Insights',
    links: [
      { id: 'analytics', label: 'Analytics', icon: Activity },
      { id: 'sales-reports', label: 'Sales Reports', icon: BarChart3 },
      { id: 'product-reports', label: 'Product Reports', icon: FileBarChart },
    ],
  },
  {
    title: 'Store settings',
    links: [
      { id: 'general-settings', label: 'General Settings', icon: Settings },
      { id: 'account-settings', label: 'Account Settings', icon: UserRound },
      { id: 'admin-users', label: 'Admin Users', icon: ShieldCheck },
      { id: 'payments', label: 'Payments & Delivery', icon: CreditCard },
    ],
  },
];

const initialProducts = [
  { id: 'GFT-1042', name: 'Personalized Moon Lamp', category: 'Photo Gifts', price: 2499, stock: 8, sold: 142, status: 'Active', tint: 'bg-[#F4E5E8]', icon: Sparkles },
  { id: 'GFT-1038', name: 'Engraved Keepsake Box', category: 'Personalized', price: 1799, stock: 21, sold: 96, status: 'Active', tint: 'bg-[#F2EBDD]', icon: Gift },
  { id: 'GFT-1031', name: 'Crystal Photo Lamp', category: 'Photo Gifts', price: 3299, stock: 4, sold: 84, status: 'Low stock', tint: 'bg-[#EAE5F0]', icon: ImageIcon },
  { id: 'GFT-1026', name: 'Name Pendant Necklace', category: 'Jewellery', price: 1999, stock: 16, sold: 72, status: 'Active', tint: 'bg-[#F5EBDD]', icon: Sparkles },
  { id: 'GFT-1019', name: 'Newborn Memory Gift Set', category: 'Baby Gifts', price: 2899, stock: 2, sold: 61, status: 'Low stock', tint: 'bg-[#E6EEE7]', icon: Gift },
  { id: 'GFT-1012', name: 'Anniversary Surprise Hamper', category: 'Gift Hampers', price: 3499, stock: 12, sold: 55, status: 'Active', tint: 'bg-[#F3E6DC]', icon: ShoppingBag },
];

const orders = [
  { id: '#MG-2084', customer: 'Ananya Rao', item: 'Personalized Moon Lamp', date: 'Today, 10:42 am', amount: 2499, status: 'Pending' },
  { id: '#MG-2083', customer: 'Karthik Nair', item: 'Engraved Keepsake Box', date: 'Today, 9:18 am', amount: 1799, status: 'Processing' },
  { id: '#MG-2082', customer: 'Meera Iyer', item: 'Anniversary Surprise Hamper', date: 'Yesterday, 6:05 pm', amount: 3499, status: 'Shipped' },
  { id: '#MG-2081', customer: 'Rohan Das', item: 'Name Pendant Necklace', date: 'Yesterday, 2:30 pm', amount: 1999, status: 'Delivered' },
  { id: '#MG-2080', customer: 'Isha Menon', item: 'Newborn Memory Gift Set', date: '24 Nov, 11:14 am', amount: 2899, status: 'Cancelled' },
];

const customers = [
  { name: 'Ananya Rao', email: 'ananya@example.com', orders: 6, spent: 12450, joined: '18 Nov 2026' },
  { name: 'Karthik Nair', email: 'karthik@example.com', orders: 4, spent: 8320, joined: '12 Nov 2026' },
  { name: 'Meera Iyer', email: 'meera@example.com', orders: 3, spent: 7140, joined: '06 Nov 2026' },
  { name: 'Rohan Das', email: 'rohan@example.com', orders: 2, spent: 4890, joined: '29 Oct 2026' },
];

const categories = [
  { name: 'Personalized Keepsakes', count: 18, icon: Gift, tint: 'bg-[#F4E5E8]' },
  { name: 'Photo Gifts', count: 12, icon: ImageIcon, tint: 'bg-[#EAE5F0]' },
  { name: 'Gift Hampers', count: 9, icon: ShoppingBag, tint: 'bg-[#F3E6DC]' },
  { name: 'Jewellery', count: 14, icon: Sparkles, tint: 'bg-[#F5EBDD]' },
  { name: 'Baby & Kids', count: 11, icon: Star, tint: 'bg-[#E6EEE7]' },
  { name: 'Corporate Gifts', count: 8, icon: BriefcaseBusiness, tint: 'bg-[#E5EBEF]' },
];

const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

function StatusPill({ children }) {
  const tone = {
    Active: 'bg-[#E8F2E9] text-[#4C7957]',
    'Low stock': 'bg-[#FFF2DF] text-[#A56C22]',
    Pending: 'bg-[#FFF2DF] text-[#A56C22]',
    Processing: 'bg-[#F0EAF5] text-[#765B8B]',
    Shipped: 'bg-[#E9EFF8] text-[#56739B]',
    Delivered: 'bg-[#E8F2E9] text-[#4C7957]',
    Cancelled: 'bg-[#FBE9E7] text-[#A4514B]',
    Published: 'bg-[#E8F2E9] text-[#4C7957]',
    Draft: 'bg-[#F0EDF0] text-[#786E79]',
  }[children] || 'bg-[#F0EDF0] text-[#786E79]';

  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${tone}`}>{children}</span>;
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A56E83]">{eyebrow}</p>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#3D2D3A]">{title}</h2>
        <p className="mt-1 text-sm text-[#887B86]">{description}</p>
      </div>
      {action}
    </div>
  );
}

function Button({ children, onClick, secondary = false, className = '', type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
        secondary
          ? 'border border-[#E8DFE4] bg-white text-[#614B5D] hover:border-[#D9C6D0] hover:bg-[#FCF8FA]'
          : 'bg-[#653D5E] text-white shadow-sm hover:bg-[#754A6C]'
      } ${className}`}
    >
      {children}
    </button>
  );
}

function DemoTable({ columns, rows, emptyText = 'No matching demo records.' }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#EEE6EB] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-[#FCF9FB] text-[11px] uppercase tracking-[0.12em] text-[#897B87]">
            <tr>
              {columns.map((column) => <th key={column.key} className="px-5 py-3.5 font-semibold">{column.label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1EBEF]">
            {rows.map((row) => (
              <tr key={row.id || row.name} className="transition hover:bg-[#FDFBFC]">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 align-middle text-[#5D515B]">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={columns.length} className="px-5 py-12 text-center text-sm text-[#91848F]">{emptyText}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[#F1EBEF] px-5 py-3 text-xs text-[#91848F]">
        <span>Showing {rows.length} sample {rows.length === 1 ? 'record' : 'records'}</span>
        <span>Preview data only</span>
      </div>
    </div>
  );
}

function DashboardView({ products, onNavigate }) {
  const stats = [
    { title: 'Sales today', value: '₹28,450', delta: '+12.8%', icon: ShoppingCart, helper: 'Compared with yesterday', positive: true },
    { title: 'Orders today', value: '18', delta: '+8.2%', icon: ClipboardList, helper: '3 need attention', positive: true },
    { title: 'Active gifts', value: '72', delta: '+4 new', icon: Gift, helper: 'Across 6 collections', positive: true },
    { title: 'Customers', value: '1,284', delta: '+6.4%', icon: UsersRound, helper: 'Returning gift buyers', positive: true },
    { title: 'To be packed', value: '7', delta: 'Action needed', icon: Package, helper: 'Prepare for dispatch', warning: true },
    { title: 'Low stock', value: String(products.filter((product) => product.stock < 10).length), delta: 'Restock soon', icon: Boxes, helper: 'Fewer than 10 pieces', warning: true },
  ];
  const topProducts = [...products].sort((a, b) => b.sold - a.sold).slice(0, 4);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6 sm:gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A56E83] sm:text-[11px] sm:tracking-[0.2em]">GIFT SHOP WORKSPACE</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#3D2D3A] sm:mt-1.5 sm:text-3xl">Your store at a glance</h2>
          <p className="mt-1 max-w-xl text-xs text-[#887B86] sm:text-sm">A little overview of the thoughtful gifts moving through your store.</p>
        </div>
        <Button secondary className="min-h-9 px-3 text-xs" onClick={() => onNavigate('sales-reports')}><Download size={14} /> View reports</Button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-3 2xl:grid-cols-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article key={stat.title} className="rounded-xl border border-[#EEE6EB] bg-white p-3 shadow-[0_8px_24px_rgba(74,43,69,0.035)] sm:rounded-2xl sm:p-4">
              <div className="flex items-start justify-between">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.warning ? 'bg-[#FFF1E2] text-[#B47A37]' : 'bg-[#F5E9EF] text-[#754A6C]'}`}><Icon size={16} /></span>
                <span className={`inline-flex items-center gap-0.5 text-[10px] font-semibold sm:text-[11px] ${stat.warning ? 'text-[#A56C22]' : 'text-[#5A8A65]'}`}>
                  {stat.warning ? <CircleAlert size={12} /> : <ArrowUpRight size={12} />}{stat.delta}
                </span>
              </div>
              <p className="mt-3 text-[11px] font-medium text-[#897B87] sm:mt-4 sm:text-xs">{stat.title}</p>
              <p className="mt-1 text-xl font-semibold tracking-tight text-[#3D2D3A] sm:text-2xl">{stat.value}</p>
              <p className="mt-1 text-[10px] text-[#A0939D] sm:text-[11px]">{stat.helper}</p>
            </article>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:mt-5 sm:gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="rounded-xl border border-[#EEE6EB] bg-white p-4 sm:rounded-2xl sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[#3D2D3A]">Sales overview</h3>
              <p className="mt-1 text-xs text-[#948792]">A steady stream of little moments made special.</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-semibold text-[#3D2D3A] sm:text-2xl">₹2,84,650</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#5A8A65]"><ArrowUpRight size={14} /> 16.8% this month</p>
            </div>
          </div>
          <div className="mt-3 h-40 w-full sm:mt-5 sm:h-56">
            <svg viewBox="0 0 760 220" role="img" aria-label="Sample sales trend chart" className="h-full w-full">
              <defs>
                <linearGradient id="gift-sales-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#C88EA9" stopOpacity=".24" />
                  <stop offset="100%" stopColor="#C88EA9" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[25, 70, 115, 160, 205].map((y) => <line key={y} x1="36" x2="750" y1={y} y2={y} stroke="#F0E9EE" strokeDasharray="4 5" />)}
              <path d="M36 177 C78 164 93 178 130 150 S190 140 226 150 S281 118 321 132 S373 107 411 119 S469 78 507 95 S566 110 604 70 S667 82 706 48 S735 61 750 34 L750 207 L36 207 Z" fill="url(#gift-sales-fill)" />
              <path d="M36 177 C78 164 93 178 130 150 S190 140 226 150 S281 118 321 132 S373 107 411 119 S469 78 507 95 S566 110 604 70 S667 82 706 48 S735 61 750 34" fill="none" stroke="#9B6486" strokeWidth="3" strokeLinecap="round" />
              <circle cx="604" cy="70" r="5" fill="#fff" stroke="#9B6486" strokeWidth="3" />
              {['1 Nov', '5 Nov', '10 Nov', '15 Nov', '20 Nov', '25 Nov', 'Today'].map((day, index) => (
                <text key={day} x={36 + index * 118} y="219" fill="#A0939D" fontSize="10">{day}</text>
              ))}
            </svg>
          </div>
          <div className="mt-1 flex items-center justify-between border-t border-[#F2ECF0] pt-4 text-xs text-[#91848F]">
            <span>Sample sales data · November</span>
            <button type="button" onClick={() => onNavigate('sales-reports')} className="inline-flex items-center gap-1 font-semibold text-[#754A6C] hover:underline">Open sales report <ChevronRight size={14} /></button>
          </div>
        </section>

        <section className="rounded-xl border border-[#EEE6EB] bg-white p-4 sm:rounded-2xl sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-[#3D2D3A]">Customer favourites</h3>
              <p className="mt-1 text-xs text-[#948792]">Gifts making people smile this month</p>
            </div>
            <button type="button" onClick={() => onNavigate('best-selling')} aria-label="View best sellers" className="rounded-lg p-2 text-[#8F7187] hover:bg-[#FAF5F8]"><MoreHorizontal size={19} /></button>
          </div>
          <div className="mt-4 space-y-4">
            {topProducts.map((product, index) => {
              const Icon = product.icon;
              return (
                <div key={product.id} className="flex items-center gap-3">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${product.tint} text-[#76556F}`}><Icon size={19} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#51434F]">{product.name}</p>
                      <span className="text-xs font-semibold text-[#51434F]">{product.sold}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F1EBEF]">
                      <div className="h-full rounded-full bg-[#A97998]" style={{ width: `${Math.max(28, 100 - index * 18)}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <button type="button" onClick={() => onNavigate('products')} className="mt-5 w-full rounded-xl border border-[#EEE6EB] py-2.5 text-xs font-semibold text-[#754A6C] transition hover:bg-[#FCF8FA]">Browse all gifts</button>
        </section>
      </div>

      <section className="mt-4 rounded-xl border border-[#EEE6EB] bg-white p-4 sm:mt-5 sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-[#3D2D3A]">Recent orders</h3>
            <p className="mt-1 text-xs text-[#948792]">Keep every thoughtful delivery on track.</p>
          </div>
          <button type="button" onClick={() => onNavigate('all-orders')} className="text-xs font-semibold text-[#754A6C] hover:underline">See all orders</button>
        </div>
        <DemoTable
          columns={[
            { key: 'id', label: 'Order' },
            { key: 'customer', label: 'Customer' },
            { key: 'item', label: 'Gift' },
            { key: 'amount', label: 'Total', render: (row) => <span className="font-semibold text-[#4B3A48]">{money(row.amount)}</span> },
            { key: 'status', label: 'Status', render: (row) => <StatusPill>{row.status}</StatusPill> },
          ]}
          rows={orders.slice(0, 4)}
        />
      </section>
    </>
  );
}

function GiftProductsView({ products, activePage, search, onAddProduct, notify }) {
  const visibleProducts = useMemo(() => {
    let result = products.filter((product) => `${product.name} ${product.category} ${product.id}`.toLowerCase().includes(search.toLowerCase()));
    if (activePage === 'best-selling') result = [...result].sort((a, b) => b.sold - a.sold);
    if (activePage === 'new-arrivals') result = [...result].reverse();
    if (activePage === 'inventory') result = result.filter((product) => product.stock < 10);
    return result;
  }, [activePage, products, search]);
  const isInventory = activePage === 'inventory';

  return (
    <>
      <SectionHeading
        eyebrow={isInventory ? 'STOCK CONTROL' : 'GIFT CATALOGUE'}
        title={isInventory ? 'Inventory' : activePage === 'best-selling' ? 'Best-selling gifts' : activePage === 'new-arrivals' ? 'New arrivals' : 'All products'}
        description={isInventory ? 'Keep popular keepsakes ready for every special occasion.' : 'Manage personalized gifts, hampers, keepsakes and more.'}
        action={<Button onClick={onAddProduct}><Plus size={16} /> Add gift</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEE6EB] bg-white p-3">
        <p className="px-2 text-sm text-[#897B87]">{visibleProducts.length} sample gifts <span className="text-[#B1A5AE]">·</span> Catalog preview</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => notify('Category filters are a UI preview control.')} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#EEE6EB] px-3 text-xs font-semibold text-[#6D5B69]"><Tags size={14} /> Category</button>
          <button type="button" onClick={() => notify('Sort options are shown for preview only.')} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#EEE6EB] px-3 text-xs font-semibold text-[#6D5B69]"><ChevronDown size={14} /> Sort</button>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#EEE6EB] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-[#FCF9FB] text-[11px] uppercase tracking-[0.12em] text-[#897B87]">
              <tr>{['Gift', 'SKU', 'Category', 'Price', 'Stock', 'Sold', 'Status', ''].map((label, index) => <th key={`${label}-${index}`} className="px-5 py-3.5 font-semibold">{label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#F1EBEF]">
              {visibleProducts.map((product) => {
                const Icon = product.icon;
                return (
                  <tr key={product.id} className="hover:bg-[#FDFBFC]">
                    <td className="px-5 py-4"><div className="flex items-center gap-3"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${product.tint} text-[#76556F]`}><Icon size={18} /></span><span className="font-semibold text-[#51434F]">{product.name}</span></div></td>
                    <td className="px-5 py-4 text-xs text-[#938590]">{product.id}</td>
                    <td className="px-5 py-4 text-[#756874]">{product.category}</td>
                    <td className="px-5 py-4 font-semibold text-[#51434F]">{money(product.price)}</td>
                    <td className="px-5 py-4"><span className={product.stock < 10 ? 'font-semibold text-[#A56C22]' : 'text-[#756874]'}>{product.stock} pcs</span></td>
                    <td className="px-5 py-4 text-[#756874]">{product.sold}</td>
                    <td className="px-5 py-4"><StatusPill>{product.status}</StatusPill></td>
                    <td className="px-5 py-4"><button type="button" aria-label={`Edit ${product.name}`} onClick={() => notify('Product editing will be connected when the store database is ready.')} className="rounded-lg p-2 text-[#917B8B] hover:bg-[#F6EFF3]"><Pencil size={15} /></button></td>
                  </tr>
                );
              })}
              {visibleProducts.length === 0 && <tr><td colSpan="8" className="px-5 py-12 text-center text-sm text-[#91848F]">No sample gifts match this search.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#F1EBEF] px-5 py-3 text-xs text-[#91848F]">Sample catalogue · Changes are kept in this browser session only</div>
      </div>
    </>
  );
}

function GiftOrdersView({ activePage, search, notify }) {
  const pageStatus = {
    'pending-orders': 'Pending',
    'processing-orders': 'Processing',
    'shipped-orders': 'Shipped',
    'delivered-orders': 'Delivered',
    'cancelled-orders': 'Cancelled',
  }[activePage];
  const visibleOrders = orders.filter((order) => {
    const matchesStatus = !pageStatus || order.status === pageStatus;
    const matchesSearch = `${order.id} ${order.customer} ${order.item}`.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });
  const title = pageStatus ? `${pageStatus} orders` : 'All orders';

  return (
    <>
      <SectionHeading
        eyebrow="ORDER MANAGEMENT"
        title={title}
        description="Follow each gift from checkout to a happy delivery."
        action={<Button secondary onClick={() => notify('Sample order report is ready to preview.')}><Download size={15} /> Export</Button>}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Awaiting packing', '7', 'bg-[#FFF2DF] text-[#A56C22]', CircleAlert],
          ['Being prepared', '5', 'bg-[#F0EAF5] text-[#765B8B]', Package],
          ['On the way', '12', 'bg-[#E9EFF8] text-[#56739B]', Truck],
          ['Delivered today', '9', 'bg-[#E8F2E9] text-[#4C7957]', Check],
        ].map(([label, value, style, Icon]) => (
          <article key={label} className="flex items-center gap-3 rounded-2xl border border-[#EEE6EB] bg-white p-4">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${style}`}><Icon size={18} /></span>
            <div><p className="text-xs text-[#897B87]">{label}</p><p className="mt-1 text-xl font-semibold text-[#3D2D3A]">{value}</p></div>
          </article>
        ))}
      </div>
      <DemoTable
        columns={[
          { key: 'id', label: 'Order ID', render: (row) => <span className="font-semibold text-[#63425C]">{row.id}</span> },
          { key: 'customer', label: 'Customer' },
          { key: 'item', label: 'Gift item' },
          { key: 'date', label: 'Date' },
          { key: 'amount', label: 'Total', render: (row) => <span className="font-semibold">{money(row.amount)}</span> },
          { key: 'status', label: 'Status', render: (row) => <StatusPill>{row.status}</StatusPill> },
          { key: 'actions', label: '', render: () => <button type="button" onClick={() => notify('Order details are demo-only until the database is connected.')} className="rounded-lg p-2 text-[#917B8B] hover:bg-[#F6EFF3]" aria-label="View order"><MoreHorizontal size={18} /></button> },
        ]}
        rows={visibleOrders}
      />
    </>
  );
}

function CustomersView({ activePage, search }) {
  const visibleCustomers = customers.filter((customer) => `${customer.name} ${customer.email}`.toLowerCase().includes(search.toLowerCase()));

  if (activePage === 'gift-enquiries') {
    return (
      <>
        <SectionHeading eyebrow="CUSTOMER CARE" title="Gift enquiries" description="Thoughtful questions from shoppers, all in one place." />
        <DemoTable
          columns={[
            { key: 'id', label: 'Enquiry' },
            { key: 'customer', label: 'Customer' },
            { key: 'topic', label: 'Gift question' },
            { key: 'date', label: 'Received' },
            { key: 'status', label: 'Status', render: (row) => <StatusPill>{row.status}</StatusPill> },
          ]}
          rows={[
            { id: 'ENQ-042', customer: 'Ananya Rao', topic: 'Can I add a message to the moon lamp?', date: 'Today, 10:12 am', status: 'Pending' },
            { id: 'ENQ-041', customer: 'Karthik Nair', topic: 'Delivery timeline for a birthday hamper', date: 'Yesterday, 4:35 pm', status: 'Processing' },
            { id: 'ENQ-039', customer: 'Meera Iyer', topic: 'Bulk gifts for a family celebration', date: '23 Nov, 1:08 pm', status: 'Delivered' },
          ].filter((enquiry) => `${enquiry.id} ${enquiry.customer} ${enquiry.topic}`.toLowerCase().includes(search.toLowerCase()))}
        />
      </>
    );
  }

  return (
    <>
      <SectionHeading eyebrow="CUSTOMER RELATIONSHIPS" title={activePage === 'customer-details' ? 'Customer details' : 'Customers'} description="See the people and special moments behind each order." action={<Button secondary><Download size={15} /> Export list</Button>} />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {[['Total customers', '1,284'], ['Returning customers', '38%'], ['Average lifetime spend', '₹6,420']].map(([label, value]) => <article key={label} className="rounded-2xl border border-[#EEE6EB] bg-white p-4"><p className="text-xs text-[#897B87]">{label}</p><p className="mt-2 text-2xl font-semibold text-[#3D2D3A]">{value}</p></article>)}
      </div>
      <DemoTable
        columns={[
          { key: 'name', label: 'Customer', render: (row) => <div><p className="font-semibold text-[#51434F]">{row.name}</p><p className="mt-1 text-xs text-[#938590]">{row.email}</p></div> },
          { key: 'orders', label: 'Orders' },
          { key: 'spent', label: 'Lifetime spend', render: (row) => money(row.spent) },
          { key: 'joined', label: 'Customer since' },
          { key: 'action', label: '', render: () => <button type="button" className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#754A6C] hover:bg-[#FAF5F8]">View profile</button> },
        ]}
        rows={visibleCustomers.map((customer) => ({ ...customer, id: customer.email }))}
      />
    </>
  );
}

function FeatureCards({ items, notify }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article key={item.title} className="rounded-2xl border border-[#EEE6EB] bg-white p-5 shadow-[0_8px_24px_rgba(74,43,69,0.025)]">
            <div className="flex items-start justify-between gap-3">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tint || 'bg-[#F5E9EF]'} text-[#754A6C]`}><Icon size={20} /></span>
              {item.status && <StatusPill>{item.status}</StatusPill>}
            </div>
            <h3 className="mt-4 font-semibold text-[#4A3B47]">{item.title}</h3>
            <p className="mt-1.5 min-h-10 text-sm leading-6 text-[#897B87]">{item.description}</p>
            {item.meta && <p className="mt-3 text-xs font-semibold text-[#A56E83]">{item.meta}</p>}
            <button type="button" onClick={() => notify(`${item.title} is a UI preview; its live settings will connect with the store database.`)} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#754A6C] hover:underline">
              {item.action || 'Manage'} <ChevronRight size={14} />
            </button>
          </article>
        );
      })}
    </div>
  );
}

function GiftCategoriesView({ notify }) {
  return (
    <>
      <SectionHeading eyebrow="GIFT CATALOGUE" title="Gift categories" description="Help shoppers find the perfect gift for every person and moment." action={<Button onClick={() => notify('Category creation will be connected to the database later.')}><Plus size={16} /> New category</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const Icon = category.icon;
          return <article key={category.name} className="flex items-center gap-4 rounded-2xl border border-[#EEE6EB] bg-white p-5"><span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.tint} text-[#754A6C]`}><Icon size={23} /></span><div className="min-w-0 flex-1"><h3 className="font-semibold text-[#4A3B47]">{category.name}</h3><p className="mt-1 text-xs text-[#938590]">{category.count} sample gifts</p></div><button type="button" onClick={() => notify(`${category.name} is a sample category.`)} aria-label={`Manage ${category.name}`} className="rounded-lg p-2 text-[#917B8B] hover:bg-[#F6EFF3]"><MoreHorizontal size={18} /></button></article>;
        })}
      </div>
    </>
  );
}

function MarketingView({ activePage, notify }) {
  const coupon = activePage === 'coupons';
  return (
    <>
      <SectionHeading
        eyebrow="GIFT SHOP MARKETING"
        title={coupon ? 'Gift coupons' : 'Discounts & offers'}
        description={coupon ? 'Create a little extra joy with store gift cards and coupon codes.' : 'Seasonal offers to make thoughtful gifting even sweeter.'}
        action={<Button onClick={() => notify(coupon ? 'Gift coupon setup will be connected later.' : 'Discount creation will be connected later.')}><Plus size={16} /> {coupon ? 'Create coupon' : 'Create offer'}</Button>}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {(coupon ? [['Active gift coupons', '3'], ['Redeemed this month', '28'], ['Coupon value', '₹18,400']] : [['Active offers', '4'], ['Orders with offers', '86'], ['Average offer', '12%']]).map(([label, value]) => <article key={label} className="rounded-2xl border border-[#EEE6EB] bg-white p-4"><p className="text-xs text-[#897B87]">{label}</p><p className="mt-2 text-2xl font-semibold text-[#3D2D3A]">{value}</p></article>)}
      </div>
      <FeatureCards
        notify={notify}
        items={coupon ? [
          { title: 'A little something', description: '₹500 gift coupon for a friend or family member.', meta: 'GIFT500 · 14 uses', status: 'Active', icon: TicketPercent },
          { title: 'Celebration treat', description: '₹1,000 off on gift orders over ₹5,000.', meta: 'CELEBRATE1K · 9 uses', status: 'Active', icon: Gift },
          { title: 'Welcome gift', description: 'A warm welcome offer for first-time customers.', meta: 'HELLOGIFT · 5 uses', status: 'Draft', icon: Sparkles },
        ] : [
          { title: 'Anniversary moments', description: 'Save 10% on personalized keepsakes for couples.', meta: 'Runs through 30 Nov · 42 orders', status: 'Active', icon: HeartIcon },
          { title: 'Bundle a little joy', description: 'Buy a photo gift and add a keepsake at a special price.', meta: 'Runs through 05 Dec · 27 orders', status: 'Active', icon: Gift },
          { title: 'New customer welcome', description: 'A first-order thank-you for new gift shoppers.', meta: 'Scheduled · Starts 01 Dec', status: 'Draft', icon: Sparkles },
        ]}
      />
    </>
  );
}

function HeartIcon(props) {
  return <Gift {...props} />;
}

function ContentView({ activePage, notify }) {
  const content = {
    collections: {
      eyebrow: 'CURATED GIFT EDITS',
      title: 'Collections',
      description: 'Group meaningful gifts into thoughtful edits for every occasion.',
      items: [
        { title: 'For the two of you', description: 'Romantic keepsakes, photo gifts and anniversary surprises.', meta: '12 gifts · Updated 2 days ago', status: 'Published', icon: Gift },
        { title: 'Tiny new beginnings', description: 'Welcome-home gifts and keepsakes for little ones.', meta: '8 gifts · Updated 5 days ago', status: 'Published', icon: Sparkles },
        { title: 'Made just for them', description: 'Personalized picks that carry a name or special date.', meta: '16 gifts · 2 items in draft', status: 'Draft', icon: Palette },
      ],
    },
    reviews: {
      eyebrow: 'CUSTOMER LOVE',
      title: 'Reviews',
      description: 'Read customer notes and feature the little moments they share.',
      items: [
        { title: '“It made our anniversary feel so special.”', description: 'Ananya R. · Personalized Moon Lamp', meta: '★★★★★ · 2 hours ago', status: 'Published', icon: Star },
        { title: '“Beautiful packaging and arrived right on time.”', description: 'Karthik N. · Anniversary Surprise Hamper', meta: '★★★★★ · Yesterday', status: 'Published', icon: Star },
        { title: '“The engraving was perfect. Such a lovely gift.”', description: 'Meera I. · Engraved Keepsake Box', meta: '★★★★★ · Awaiting review', status: 'Draft', icon: Star },
      ],
    },
    storefront: {
      eyebrow: 'STORE STORY',
      title: 'Homepage & banners',
      description: 'Shape the first impression for every person looking for a thoughtful gift.',
      items: [
        { title: 'Hero: Gifts made personal', description: 'Homepage feature with a warm gifting message and featured collection.', meta: 'Desktop + mobile · Last updated 20 Nov', status: 'Published', icon: ImageIcon },
        { title: 'Celebration season strip', description: 'Announcement bar for delivery dates and seasonal gifting.', meta: 'Announcement bar · 1 active', status: 'Published', icon: Sparkles },
        { title: 'Corporate gifting feature', description: 'A dedicated story for teams, clients and bulk gifting.', meta: 'Homepage section · Not scheduled', status: 'Draft', icon: BriefcaseBusiness },
      ],
    },
    'brand-assets': {
      eyebrow: 'VISUAL IDENTITY',
      title: 'Brand assets',
      description: 'Keep your logo, colours and gift-shop imagery in one tidy place.',
      items: [
        { title: 'Primary logo', description: "Lina's Mr & Mrs Gifts logo for light backgrounds.", meta: 'PNG · Updated 12 Nov', status: 'Published', icon: ImageIcon },
        { title: 'Gift-shop colour palette', description: 'Plum, soft rose, warm ivory and keepsake gold.', meta: '4 saved colours', status: 'Published', icon: Palette },
        { title: 'Corporate gifting images', description: 'A small set of images for bulk and business gifts.', meta: '6 sample images', status: 'Draft', icon: BriefcaseBusiness },
      ],
    },
    'gift-videos': {
      eyebrow: 'GIFT STORIES',
      title: 'Gift videos',
      description: 'Preview short product stories and gift-unboxing moments.',
      items: [
        { title: 'Moon lamp glow-up', description: 'A 20-second look at the personalized crystal lamp.', meta: '0:20 · Product page', status: 'Published', icon: Video },
        { title: 'Packing a keepsake box', description: 'A behind-the-scenes look at thoughtful gift wrapping.', meta: '0:34 · Social cut', status: 'Draft', icon: Gift },
        { title: 'A hamper for two', description: 'Showcase the details inside an anniversary hamper.', meta: '0:28 · Homepage feature', status: 'Draft', icon: ShoppingBag },
      ],
    },
    'social-media': {
      eyebrow: 'COMMUNITY & SHARING',
      title: 'Social media',
      description: 'Connect the places where customers find and share your gifts.',
      items: [
        { title: 'Instagram', description: 'Gift inspiration, customer stories and new arrivals.', meta: '@mrandmrsgifts · Link not connected in preview', status: 'Draft', icon: ImageIcon },
        { title: 'Facebook', description: 'Store updates and seasonal gift collections.', meta: 'Page connection needed', status: 'Draft', icon: UsersRound },
        { title: 'Shareable gift links', description: 'Make it easy to send a gift idea to someone special.', meta: 'Link previews enabled in live store', status: 'Published', icon: Gift },
      ],
    },
  }[activePage];

  return (
    <>
      <SectionHeading eyebrow={content.eyebrow} title={content.title} description={content.description} action={<Button onClick={() => notify('Content editing is preview-only until a database is configured.')}><Plus size={16} /> Add content</Button>} />
      <FeatureCards items={content.items} notify={notify} />
    </>
  );
}

function AnalyticsView({ activePage, notify }) {
  const title = activePage === 'sales-reports' ? 'Sales reports' : activePage === 'product-reports' ? 'Product reports' : 'Store analytics';
  return (
    <>
      <SectionHeading eyebrow="GIFT SHOP INSIGHTS" title={title} description="Understand what customers love and when they like to celebrate." action={<Button secondary onClick={() => notify('A sample report export is not connected yet.')}><Download size={15} /> Export report</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[['Gross sales', '₹8,42,650', '+14.2%', ArrowUpRight], ['Orders fulfilled', '426', '+9.8%', ArrowUpRight], ['Average order value', '₹1,980', '+4.1%', ArrowUpRight], ['Cancelled orders', '12', '-1.6%', ArrowDownRight]].map(([label, value, change, ChangeIcon]) => (
          <article key={label} className="rounded-2xl border border-[#EEE6EB] bg-white p-5"><p className="text-xs text-[#897B87]">{label}</p><p className="mt-2 text-2xl font-semibold text-[#3D2D3A]">{value}</p><p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#5A8A65]"><ChangeIcon size={14} /> {change} vs last month</p></article>
        ))}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-[#EEE6EB] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><h3 className="font-semibold text-[#3D2D3A]">Revenue by week</h3><p className="mt-1 text-xs text-[#948792]">Sample figures · Last 8 weeks</p></div><span className="rounded-lg bg-[#F7F0F4] px-3 py-1.5 text-xs font-semibold text-[#754A6C]">This month</span></div>
          <div className="mt-5 flex h-60 items-end gap-3 border-b border-l border-[#F0E9EE] px-4 pb-0 pt-3">
            {[48, 62, 54, 74, 67, 82, 71, 94].map((height, index) => <div key={index} className="group relative flex h-full flex-1 items-end"><div title={`Sample week ${index + 1}`} className={`w-full rounded-t-lg ${index === 7 ? 'bg-[#9B6486]' : 'bg-[#E5D2DE]'} transition hover:bg-[#B783A0]`} style={{ height: `${height}%` }} /></div>)}
          </div>
          <div className="mt-2 flex justify-between pl-4 text-[10px] text-[#A0939D]">{['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'].map((week) => <span key={week}>{week}</span>)}</div>
        </section>
        <section className="rounded-2xl border border-[#EEE6EB] bg-white p-5 sm:p-6">
          <h3 className="font-semibold text-[#3D2D3A]">Gifts customers love</h3><p className="mt-1 text-xs text-[#948792]">Top sample products by orders</p>
          <div className="mt-5 space-y-4">{initialProducts.slice(0, 4).map((product, index) => <div key={product.id} className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5E9EF] text-xs font-bold text-[#754A6C]">{index + 1}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-[#51434F]">{product.name}</p><div className="mt-1.5 h-1.5 rounded-full bg-[#F1EBEF]"><div className="h-1.5 rounded-full bg-[#A97998]" style={{ width: `${Math.max(24, 100 - index * 19)}%` }} /></div></div><span className="text-xs font-semibold text-[#7D6E7A]">{product.sold}</span></div>)}</div>
          <button type="button" onClick={() => notify('Product insights are sample data for this UI preview.')} className="mt-5 text-xs font-semibold text-[#754A6C] hover:underline">Explore product insights</button>
        </section>
      </div>
    </>
  );
}

function SettingsView({ activePage, notify }) {
  const adminUsers = [
    { id: '1', name: 'Store Admin', email: 'admin@example.com', role: 'Super admin', access: 'Full access' },
    { id: '2', name: 'Gift Team', email: 'team@example.com', role: 'Order manager', access: 'Orders & customers' },
  ];
  if (activePage === 'admin-users') {
    return (
      <>
        <SectionHeading eyebrow="ACCESS & PERMISSIONS" title="Admin users" description="Preview the roles that can help run your gift store." action={<Button onClick={() => notify('Inviting admin users needs the live admin service.')}><Plus size={16} /> Invite admin</Button>} />
        <DemoTable columns={[{ key: 'name', label: 'Team member' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role' }, { key: 'access', label: 'Access' }, { key: 'status', label: 'Status', render: () => <StatusPill>Active</StatusPill> }]} rows={adminUsers} />
      </>
    );
  }
  if (activePage === 'payments') {
    return (
      <>
        <SectionHeading eyebrow="CHECKOUT EXPERIENCE" title="Payments & delivery" description="Preview the checkout options your customers can use." />
        <FeatureCards notify={notify} items={[
          { title: 'Payment methods', description: 'UPI, cards, net banking and cash on delivery.', meta: 'Payment provider not connected', status: 'Draft', icon: CreditCard },
          { title: 'Delivery settings', description: 'Gift wrapping, delivery zones and estimated dates.', meta: 'Service areas · Sample setup', status: 'Draft', icon: Truck },
          { title: 'Order notifications', description: 'Order confirmation and dispatch updates for customers.', meta: 'Email/SMS provider not configured', status: 'Draft', icon: Bell },
        ]} />
      </>
    );
  }
  const account = activePage === 'account-settings';
  return (
    <>
      <SectionHeading eyebrow="STORE PREFERENCES" title={account ? 'Account settings' : 'General settings'} description={account ? 'Manage your profile and sign-in preferences.' : 'Set up how your gift shop appears to customers.'} />
      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={(event) => { event.preventDefault(); notify('Saved in this preview only. No settings were sent to a server.'); }} className="space-y-4 rounded-2xl border border-[#EEE6EB] bg-white p-5 sm:p-6">
          <h3 className="font-semibold text-[#4A3B47]">{account ? 'Your profile' : 'Store profile'}</h3>
          <label className="block text-xs font-semibold text-[#746674]">{account ? 'Display name' : 'Store name'}<input defaultValue={account ? 'Store Admin' : "Lina's Mr & Mrs Gifts"} className="mt-2 h-11 w-full rounded-xl border border-[#E9E0E6] bg-[#FDFBFC] px-3 text-sm font-normal text-[#51434F] outline-none focus:border-[#A97998]" /></label>
          <label className="block text-xs font-semibold text-[#746674]">Contact email<input type="email" defaultValue="hello@example.com" className="mt-2 h-11 w-full rounded-xl border border-[#E9E0E6] bg-[#FDFBFC] px-3 text-sm font-normal text-[#51434F] outline-none focus:border-[#A97998]" /></label>
          {!account && <label className="block text-xs font-semibold text-[#746674]">Store description<textarea defaultValue="Thoughtful personalized gifts for life's little celebrations." rows="3" className="mt-2 w-full rounded-xl border border-[#E9E0E6] bg-[#FDFBFC] px-3 py-2.5 text-sm font-normal text-[#51434F] outline-none focus:border-[#A97998]" /></label>}
          <Button type="submit"><Check size={15} /> Save changes</Button>
        </form>
        <div className="space-y-4">
          <article className="rounded-2xl border border-[#EEE6EB] bg-white p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5E9EF] text-[#754A6C]"><Palette size={19} /></span><h3 className="mt-4 font-semibold text-[#4A3B47]">Gift-shop look & feel</h3><p className="mt-1 text-sm leading-6 text-[#897B87]">Warm plum and soft rose accents are used across this dashboard preview.</p><button type="button" onClick={() => notify('Theme settings are a UI preview control.')} className="mt-3 text-xs font-semibold text-[#754A6C] hover:underline">Preview theme</button></article>
          <article className="rounded-2xl border border-[#EEE6EB] bg-white p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3E6DC] text-[#9A6E51]"><ShieldCheck size={19} /></span><h3 className="mt-4 font-semibold text-[#4A3B47]">Account security</h3><p className="mt-1 text-sm leading-6 text-[#897B87]">Real admin access remains protected by the existing sign-in flow.</p><button type="button" onClick={() => notify('Security controls are available after admin sign-in is configured.')} className="mt-3 text-xs font-semibold text-[#754A6C] hover:underline">Security overview</button></article>
        </div>
      </div>
    </>
  );
}

function GiftAdminDashboardPreview({ onExit }) {
  const [activePage, setActivePage] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState('Today');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [products, setProducts] = useState(initialProducts);
  const [showProductForm, setShowProductForm] = useState(false);
  const [toast, setToast] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', category: 'Personalized', price: '', stock: '' });
  const notify = (message) => setToast(message);
  const activeLink = navigation.flatMap((group) => group.links).find((link) => link.id === activePage) || navigation[0].links[0];
  const pageTitle = activePage === 'overview' ? 'Dashboard' : activeLink.label;

  const navigateTo = (id) => {
    if (id === 'add-product') {
      setShowProductForm(true);
      setActivePage('products');
    } else {
      setActivePage(id);
    }
    setSearch('');
    setMobileMenuOpen(false);
  };

  const handleProductSubmit = (event) => {
    event.preventDefault();
    const product = {
      id: `GFT-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newProduct.name.trim(),
      category: newProduct.category,
      price: Number(newProduct.price),
      stock: Number(newProduct.stock),
      sold: 0,
      status: Number(newProduct.stock) < 10 ? 'Low stock' : 'Active',
      tint: 'bg-[#F4E5E8]',
      icon: Gift,
    };
    setProducts((current) => [product, ...current]);
    setNewProduct({ name: '', category: 'Personalized', price: '', stock: '' });
    setShowProductForm(false);
    notify('Gift added to this preview session only. It is not saved to a database.');
  };

  const moduleContent = () => {
    if (activePage === 'overview') return <DashboardView products={products} onNavigate={navigateTo} />;
    if (['products', 'best-selling', 'new-arrivals', 'inventory'].includes(activePage)) {
      return <GiftProductsView products={products} activePage={activePage} search={search} onAddProduct={() => setShowProductForm(true)} notify={notify} />;
    }
    if (activePage === 'categories') return <GiftCategoriesView notify={notify} />;
    if (activePage.includes('orders')) return <GiftOrdersView activePage={activePage} search={search} notify={notify} />;
    if (['customers', 'customer-details', 'gift-enquiries'].includes(activePage)) return <CustomersView activePage={activePage} search={search} />;
    if (['discounts', 'coupons'].includes(activePage)) return <MarketingView activePage={activePage} notify={notify} />;
    if (['collections', 'reviews', 'storefront', 'brand-assets', 'gift-videos', 'social-media'].includes(activePage)) return <ContentView activePage={activePage} notify={notify} />;
    if (['analytics', 'sales-reports', 'product-reports'].includes(activePage)) return <AnalyticsView activePage={activePage} notify={notify} />;
    return <SettingsView activePage={activePage} notify={notify} />;
  };

  return (
    <div className="gift-admin-preview min-h-screen bg-[#F9F6F3] text-[#3D2D3A]">
      {mobileMenuOpen && <button type="button" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 z-30 bg-[#241823]/45 lg:hidden" />}
      <aside style={{ width: collapsed ? '82px' : '270px' }} className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#E9E0E6] bg-white transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className={`flex h-[72px] shrink-0 items-center border-b border-[#F0E9EE] ${collapsed ? 'justify-center px-3' : 'gap-3 px-5'}`}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#653D5E] text-[#F4D6D5]"><Gift size={21} /></span>
          {!collapsed && <div className="min-w-0"><p className="truncate text-sm font-bold tracking-wide text-[#493546]">LINA&apos;S MR &amp; MRS GIFTS</p><p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A18498]">Store studio</p></div>}
          <button type="button" onClick={() => setMobileMenuOpen(false)} className="ml-auto rounded-lg p-1.5 text-[#8B7B88] lg:hidden" aria-label="Close menu"><X size={18} /></button>
        </div>

        {!collapsed && <button type="button" onClick={() => notify('This preview contains one sample gift store.')} className="mx-3 mt-4 flex items-center gap-3 rounded-xl border border-[#EEE6EB] bg-[#FCF9FB] p-3 text-left hover:bg-[#F8F1F5]">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F1E3EB] text-[#754A6C]"><ShoppingBag size={17} /></span>
          <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-[#584656]">Lina&apos;s Mr &amp; Mrs Gifts</span><span className="mt-0.5 block text-[10px] text-[#9A8B96]">Online gift store</span></span><ChevronDown size={15} className="text-[#9A8B96]" />
        </button>}

        <nav aria-label="Gift shop admin navigation" className={`mt-4 flex-1 space-y-4 overflow-y-auto pb-5 ${collapsed ? 'px-2' : 'px-3'}`}>
          {navigation.map((group) => (
            <div key={group.title}>
              {!collapsed && <p className="mb-1.5 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-[#A695A3]">{group.title}</p>}
              <div className="space-y-0.5">
                {group.links.map((link) => {
                  const Icon = link.icon;
                  const selected = link.id === activePage || (link.id === 'products' && ['best-selling', 'new-arrivals', 'inventory'].includes(activePage));
                  return (
                    <button key={link.id} type="button" title={collapsed ? link.label : undefined} onClick={() => navigateTo(link.id)} className={`flex min-h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-[12px] transition ${selected ? 'bg-[#F5E9EF] font-semibold text-[#653D5E]' : 'text-[#746873] hover:bg-[#FAF6F8] hover:text-[#563A50]'} ${collapsed ? 'justify-center px-0' : ''}`}>
                      <Icon size={16} strokeWidth={1.8} className={selected ? 'text-[#8D5E7D]' : 'text-[#9A8C98]'} />
                      {!collapsed && <span className="truncate">{link.label}</span>}
                      {!collapsed && link.id === 'pending-orders' && <span className="ml-auto rounded-full bg-[#F9E8D0] px-1.5 py-0.5 text-[9px] font-bold text-[#A56C22]">7</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {!collapsed && <div className="mx-3 mb-3 rounded-xl border border-[#EEE6EB] bg-[#FCF9FB] p-3"><p className="text-xs font-semibold text-[#5E4A5B]">Need a hand?</p><p className="mt-1 text-[10px] text-[#958794]">Your gift-shop help centre</p><button type="button" onClick={() => notify('Help centre links are not connected in this preview.')} className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-[#754A6C]">Visit help centre <ChevronRight size={12} /></button></div>}
        <button type="button" onClick={() => setCollapsed((value) => !value)} className="hidden h-12 shrink-0 items-center justify-center gap-2 border-t border-[#F0E9EE] text-xs font-medium text-[#877A85] hover:bg-[#FCF9FB] lg:flex">
          <ChevronRight size={15} className={collapsed ? '' : 'rotate-180'} />{!collapsed && 'Collapse sidebar'}
        </button>
      </aside>

      <div className={`min-w-0 lg:-mt-[100vh] ${collapsed ? 'lg:ml-[82px]' : 'lg:ml-[270px]'}`}>
        <header className="sticky top-0 z-20 flex h-[68px] items-center gap-3 border-b border-[#EEE6EB] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button type="button" onClick={() => setMobileMenuOpen(true)} className="rounded-lg p-2 text-[#6E5B6C] hover:bg-[#F8F1F5] lg:hidden" aria-label="Open menu"><Menu size={19} /></button>
          <div className="hidden items-center gap-2 text-xs text-[#A0939D] sm:flex"><span>Store admin</span><ChevronRight size={13} /><span className="font-semibold text-[#584656]">{pageTitle}</span></div>
          <label className="relative ml-auto hidden w-full max-w-[360px] sm:block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0939D]" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products, orders, customers..." className="h-10 w-full rounded-xl border border-[#EEE6EB] bg-[#FCF9FB] pl-9 pr-3 text-xs text-[#51434F] outline-none placeholder:text-[#AA9EAA] focus:border-[#C79EB5] focus:bg-white" />
          </label>
          <div className="relative">
            <button type="button" onClick={() => setNotificationsOpen((value) => !value)} className="relative rounded-xl p-2.5 text-[#796A77] hover:bg-[#F8F1F5]" aria-label="Notifications"><Bell size={18} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#C97973]" /></button>
            {notificationsOpen && <div className="absolute right-0 top-12 z-30 w-64 rounded-xl border border-[#EEE6EB] bg-white p-4 shadow-xl"><p className="text-sm font-semibold text-[#493546]">Store notes</p><p className="mt-2 text-xs leading-5 text-[#897B87]">7 sample orders are waiting to be packed.</p><p className="mt-2 text-xs leading-5 text-[#897B87]">2 popular gifts are running low on stock.</p></div>}
          </div>
          <button type="button" onClick={() => notify('Signed in as Demo Store Admin for this local preview.')} className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-1 sm:pl-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1E3EB] text-xs font-bold text-[#653D5E]">G</span>
            <span className="hidden text-left sm:block"><span className="block text-xs font-semibold text-[#51434F]">Store Admin</span><span className="block text-[10px] text-[#9A8B96]">Demo workspace</span></span>
            <ChevronDown size={14} className="hidden text-[#958794] sm:block" />
          </button>
        </header>

        <main className="mx-auto max-w-[1600px] px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EADCE5] bg-[#F7EEF3] px-3 py-2.5 text-[11px] text-[#694D62] sm:mb-6 sm:gap-3 sm:px-4 sm:py-3 sm:text-xs">
            <p><strong>UI preview only.</strong> Sample gift-shop data; no MongoDB or live admin actions are connected.</p>
            <button type="button" onClick={onExit} className="inline-flex shrink-0 items-center gap-1 font-semibold hover:underline"><LogOut size={14} /> Exit preview</button>
          </div>

          {activePage === 'overview' && (
            <div className="mb-5 flex justify-end">
              <label className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#EEE6EB] bg-white px-3 text-xs text-[#756874]"><CalendarDays size={14} className="text-[#977487]" /><select value={dateRange} onChange={(event) => setDateRange(event.target.value)} className="bg-transparent font-semibold text-[#5F4B5B] outline-none">{['Today', 'Last 7 days', 'Last 30 days'].map((range) => <option key={range}>{range}</option>)}</select><ChevronDown size={13} /></label>
            </div>
          )}

          <section aria-label={pageTitle}>{moduleContent()}</section>

          <footer className="mt-8 border-t border-[#EBE2E8] py-4 text-center text-[10px] text-[#A0939D]">Lina&apos;s Mr &amp; Mrs Gifts · Local dashboard preview · Demo data is not connected to a store</footer>
        </main>
      </div>

      {showProductForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241823]/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowProductForm(false); }}>
          <form onSubmit={handleProductSubmit} className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A56E83]">LOCAL DEMO</p><h2 className="mt-1 text-xl font-semibold text-[#3D2D3A]">Add a gift</h2><p className="mt-1 text-xs text-[#897B87]">This sample product stays in this browser session only.</p></div><button type="button" onClick={() => setShowProductForm(false)} aria-label="Close form" className="rounded-lg p-2 text-[#897B87] hover:bg-[#F8F1F5]"><X size={18} /></button></div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#746674] sm:col-span-2">Gift name<input required value={newProduct.name} onChange={(event) => setNewProduct({ ...newProduct, name: event.target.value })} placeholder="e.g. Personalized keepsake" className="mt-2 h-11 w-full rounded-xl border border-[#E9E0E6] px-3 text-sm font-normal outline-none focus:border-[#A97998]" /></label>
              <label className="text-xs font-semibold text-[#746674]">Category<select value={newProduct.category} onChange={(event) => setNewProduct({ ...newProduct, category: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-[#E9E0E6] bg-white px-3 text-sm font-normal outline-none focus:border-[#A97998]">{['Personalized', 'Photo Gifts', 'Gift Hampers', 'Jewellery', 'Baby Gifts'].map((category) => <option key={category}>{category}</option>)}</select></label>
              <label className="text-xs font-semibold text-[#746674]">Price (₹)<input required type="number" min="1" value={newProduct.price} onChange={(event) => setNewProduct({ ...newProduct, price: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-[#E9E0E6] px-3 text-sm font-normal outline-none focus:border-[#A97998]" /></label>
              <label className="text-xs font-semibold text-[#746674]">Stock quantity<input required type="number" min="0" value={newProduct.stock} onChange={(event) => setNewProduct({ ...newProduct, stock: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-[#E9E0E6] px-3 text-sm font-normal outline-none focus:border-[#A97998]" /></label>
            </div>
            <div className="mt-6 flex justify-end gap-2"><Button secondary onClick={() => setShowProductForm(false)}>Cancel</Button><Button type="submit"><Plus size={15} /> Add to preview</Button></div>
          </form>
        </div>
      )}

      {toast && <div role="status" className="fixed bottom-5 right-5 z-[60] flex max-w-sm items-start gap-3 rounded-xl border border-[#E8D9E3] bg-white px-4 py-3 text-xs leading-5 text-[#5C4B59] shadow-xl"><span className="mt-0.5 text-[#754A6C]"><Check size={15} /></span><p className="flex-1">{toast}</p><button type="button" onClick={() => setToast('')} aria-label="Dismiss message" className="text-[#998B96]"><X size={15} /></button></div>}
    </div>
  );
}

export default GiftAdminDashboardPreview;
