import { useEffect, useState } from 'react';
import {
  Activity,
  BadgePercent,
  BarChart3,
  Boxes,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Gift,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  UsersRound,
} from 'lucide-react';
import AdminCatalog from './AdminCatalog.jsx';
import AdminOperations from './AdminOperations.jsx';
import { readJsonResponse } from '../data/readJsonResponse.js';

function localDateInputValue(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000);
  return localDate.toISOString().slice(0, 10);
}

function getDefaultDateRange() {
  const today = new Date();
  const from = new Date(today);
  from.setDate(from.getDate() - 6);
  return { from: localDateInputValue(from), to: localDateInputValue(today) };
}

function formatDateLabel(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

const navigationSections = [
  {
    title: 'Workspace',
    items: [{ id: 'overview', label: 'Dashboard', icon: LayoutDashboard, href: '#overview', available: true }],
  },
  {
    title: 'Gift catalogue',
    items: [
      { id: 'products', label: 'Products', icon: Package, href: '#products', available: true },
      { id: 'new-arrivals', label: 'New Arrivals', icon: Sparkles, href: '#new-arrivals', available: true },
      { id: 'categories', label: 'Categories', icon: Gift, href: '#categories', available: true },
      { id: 'inventory', label: 'Inventory', icon: Boxes, href: '#inventory', available: true },
    ],
  },
  {
    title: 'Orders & customers',
    items: [
      { id: 'orders', label: 'Orders', icon: ClipboardList, href: '#orders', available: true },
      { id: 'customers', label: 'Customers', icon: UsersRound, href: '#customers', available: true },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { id: 'discounts', label: 'Discounts', icon: BadgePercent, href: '#discounts', available: true },
      { id: 'reviews', label: 'Reviews', icon: Star, href: '#reviews', available: true },
    ],
  },
  {
    title: 'Store settings',
    items: [
      { id: 'store-settings', label: 'Store settings', icon: Settings, href: '#store-settings', available: true },
      { id: 'admin-users', label: 'Admin users', icon: ShieldCheck, href: '#admin-users', available: true },
    ],
  },
  {
    title: 'Inbox',
    items: [{ id: 'enquiries', label: 'Contact enquiries', icon: MessageSquareText, href: '#enquiries', available: true }],
  },
];

const previewOverview = {
  totalEnquiries: 24,
  enquiriesInRange: 7,
  totalProducts: '—',
  outOfStockProducts: '—',
  totalOrders: '—',
  totalCustomers: '—',
  revenueInRange: 0,
};
const previewPageSize = 5;
const previewEnquiries = [
  {
    _id: 'demo-1',
    fullName: 'Ananya Rao',
    email: 'ananya@example.com',
    phone: '',
    subject: 'Anniversary gift enquiry',
    message: 'Could you share options for a personalized photo frame?',
    createdAt: '2026-11-24T10:30:00.000Z',
  },
  {
    _id: 'demo-2',
    fullName: 'Karthik Nair',
    email: 'karthik@example.com',
    phone: '',
    subject: 'Delivery question',
    message: 'Do you deliver gift hampers within Chennai?',
    createdAt: '2026-11-23T08:15:00.000Z',
  },
  {
    _id: 'demo-3',
    fullName: 'Meera Iyer',
    email: 'meera@example.com',
    phone: '',
    subject: 'Custom birthday gift',
    message: 'I would like to know about adding a name to a keepsake.',
    createdAt: '2026-11-21T14:45:00.000Z',
  },
];

function AdminWorkspace({ admin, onLogout, preview = false }) {
  const [defaultDateRange] = useState(getDefaultDateRange);
  const [overview, setOverview] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [activeNavigation, setActiveNavigation] = useState('overview');
  const [isLoading, setIsLoading] = useState(!preview);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState(defaultDateRange);
  const [draftDateRange, setDraftDateRange] = useState(defaultDateRange);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  useEffect(() => {
    if (preview) return;

    let active = true;

    const loadWorkspace = async () => {
      setIsLoading(true);
      setError('');
      const query = new URLSearchParams({ page: String(page), search });
      const overviewQuery = new URLSearchParams({
        ...dateRange,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });

      try {
        const [overviewResponse, enquiriesResponse] = await Promise.all([
          fetch(`/api/admin/overview?${overviewQuery.toString()}`, { cache: 'no-store' }),
          fetch(`/api/admin/enquiries?${query.toString()}`, { cache: 'no-store' }),
        ]);
        if (!active) return;

        if (overviewResponse.status === 401 || enquiriesResponse.status === 401) {
          setError('Your admin session has expired. Please sign in again.');
          await onLogout();
          return;
        }
        const [overviewResult, enquiriesResult] = await Promise.all([
          readJsonResponse(overviewResponse),
          readJsonResponse(enquiriesResponse),
        ]);
        if (!overviewResponse.ok) throw new Error(overviewResult.error || 'Could not load the dashboard.');
        if (!enquiriesResponse.ok) throw new Error(enquiriesResult.error || 'Could not load contact enquiries.');

        setOverview(overviewResult);
        setEnquiries(enquiriesResult.items);
        setPages(Math.max(enquiriesResult.pages, 1));
      } catch (requestError) {
        console.error('Admin workspace data could not be loaded.', requestError);
        if (active) setError(requestError.message || 'Could not load the admin workspace.');
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadWorkspace();
    return () => {
      active = false;
    };
  }, [admin.id, dateRange, onLogout, page, preview, search]);

  const normalizedSearch = search.toLocaleLowerCase();
  const matchingPreviewEnquiries = previewEnquiries.filter((enquiry) =>
    [enquiry.fullName, enquiry.email, enquiry.subject, enquiry.message]
      .some((value) => value.toLocaleLowerCase().includes(normalizedSearch)),
  );
  const visibleOverview = preview ? previewOverview : overview;
  const visibleEnquiries = preview
    ? matchingPreviewEnquiries.slice((page - 1) * previewPageSize, page * previewPageSize)
    : enquiries;
  const visiblePages = preview
    ? Math.max(Math.ceil(matchingPreviewEnquiries.length / previewPageSize), 1)
    : pages;
  const isWorkspaceLoading = !preview && isLoading;
  const today = defaultDateRange.to;
  const isDefaultDateRange = dateRange.from === defaultDateRange.from && dateRange.to === defaultDateRange.to;
  const dateRangeLabel = isDefaultDateRange
    ? 'Last 7 days'
    : dateRange.from === dateRange.to
      ? formatDateLabel(dateRange.from)
      : `${formatDateLabel(dateRange.from)} – ${formatDateLabel(dateRange.to)}`;
  const draftDateRangeDays = draftDateRange.from && draftDateRange.to
    ? (Date.parse(`${draftDateRange.to}T00:00:00Z`) - Date.parse(`${draftDateRange.from}T00:00:00Z`)) / (24 * 60 * 60 * 1000)
    : null;
  const canApplyDateRange = Boolean(
    draftDateRange.from
    && draftDateRange.to
    && draftDateRange.from <= draftDateRange.to
    && draftDateRange.to <= today
    && draftDateRangeDays <= 366,
  );

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const metrics = [
    {
      label: 'Contact enquiries',
      value: visibleOverview?.totalEnquiries ?? '—',
      description: 'All messages received through your website.',
      icon: MessageSquareText,
    },
    {
      label: 'Enquiries in selected range',
      value: visibleOverview?.enquiriesInRange ?? '—',
      description: 'Messages received during the selected date range.',
      icon: Activity,
    },
    {
      label: 'Products',
      value: visibleOverview?.totalProducts ?? '—',
      description: 'Active items in your storefront catalog.',
      icon: Package,
    },
    {
      label: 'Orders',
      value: visibleOverview?.totalOrders ?? '—',
      description: 'Non-cancelled customer orders.',
      icon: ClipboardList,
    },
    {
      label: 'Customers',
      value: visibleOverview?.totalCustomers ?? '—',
      description: 'Customers with an order history.',
      icon: UsersRound,
    },
    {
      label: 'Out of stock',
      value: visibleOverview?.outOfStockProducts ?? '—',
      description: 'Tracked products with no remaining stock.',
      icon: Boxes,
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#F4F7FA] text-[#173C55]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 self-start flex-col border-r border-[#E5EBEF] bg-white px-4 py-6 md:flex">
        <a href="#overview" className="flex items-center gap-3 px-2">
          <img
            src="/Lina's Mr & Mrs Gifts Logo.png"
            alt=""
            className="h-11 w-11 rounded-xl bg-[#EAF7F6] object-contain p-1"
          />
          <span>
            <span className="block font-display text-sm font-semibold leading-5">Lina&apos;s Mr &amp; Mrs Gifts</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8293A0]">Store admin</span>
          </span>
        </a>

        <nav aria-label="Admin navigation" className="mt-8 flex-1 space-y-6 overflow-y-auto">
          {navigationSections.map((section) => (
            <div key={section.title}>
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9AA8B2]">
                {section.title}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  if (item.available) {
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        onClick={() => setActiveNavigation(item.id)}
                        className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
                          activeNavigation === item.id
                            ? 'bg-[#E8F4F2] text-[#167A75]'
                            : 'text-[#526777] hover:bg-[#F4F7F9]'
                        }`}
                      >
                        <Icon size={17} />
                        {item.label}
                      </a>
                    );
                  }
                  return (
                    <div
                      key={item.id}
                      aria-disabled="true"
                      title="Coming soon"
                      className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm text-[#9AA8B2]"
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                      <span className="ml-auto rounded-full bg-[#F1F4F6] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#84939E]">
                        Soon
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-6 border-t border-[#E8EDF0] px-2 pt-4">
          <p className="truncate text-sm font-semibold">{admin.name}</p>
          <p className="mt-1 text-xs capitalize text-[#8293A0]">{admin.role.replaceAll('_', ' ')}</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EBEF] bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 md:hidden">
            <img src="/Lina's Mr & Mrs Gifts Logo.png" alt="" className="h-9 w-9 rounded-lg object-contain" />
            <span className="font-display text-sm font-semibold">Mr &amp; Mrs Gifts</span>
          </div>

          {activeNavigation === 'enquiries' && (
            <form onSubmit={handleSearch} className="order-3 w-full max-w-md sm:order-none sm:flex-1">
            <label className="sr-only" htmlFor="admin-workspace-search">Search contact enquiries</label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A0AB]" />
              <input
                id="admin-workspace-search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search contact enquiries..."
                className="h-10 w-full rounded-xl border border-[#E1E8ED] bg-[#F8FAFB] pl-9 pr-3 text-sm outline-none transition focus:border-[#65A7A0] focus:bg-white focus:ring-4 focus:ring-[#65A7A0]/10"
              />
            </div>
            </form>
          )}

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{admin.name}</p>
              <p className="text-xs capitalize text-[#8293A0]">{admin.role.replaceAll('_', ' ')}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E4F1EF] text-sm font-semibold text-[#167A75]">
              {admin.name?.charAt(0)?.toUpperCase() || 'A'}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DDE5EA] bg-white px-3 text-sm font-medium text-[#526777] transition hover:border-[#A9B7C2] hover:text-[#173C55]"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">{preview ? 'Exit preview' : 'Sign out'}</span>
            </button>
          </div>
        </header>

        <nav aria-label="Mobile admin navigation" className="flex gap-2 overflow-x-auto border-b border-[#E5EBEF] bg-white px-4 py-2 md:hidden">
          {[
            ['overview', 'Dashboard'],
            ['products', 'Products'],
            ['new-arrivals', 'New Arrivals'],
            ['categories', 'Categories'],
            ['inventory', 'Inventory'],
            ['orders', 'Orders'],
            ['customers', 'Customers'],
            ['discounts', 'Discounts'],
            ['reviews', 'Reviews'],
            ['store-settings', 'Settings'],
            ['admin-users', 'Admin users'],
            ['enquiries', 'Enquiries'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveNavigation(id)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                activeNavigation === id ? 'bg-[#E8F4F2] text-[#167A75]' : 'text-[#526777]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#20837D]">Store management</p>
              <h1 className="mt-2 font-display text-3xl font-semibold text-[#173C55] sm:text-4xl">
                {{
                  overview: 'Dashboard',
                  products: 'Products',
                  'new-arrivals': 'New Arrivals',
                  categories: 'Categories',
                  inventory: 'Inventory',
                  enquiries: 'Contact enquiries',
                  orders: 'Orders',
                  customers: 'Customers',
                  discounts: 'Discounts',
                  reviews: 'Reviews',
                  'store-settings': 'Store settings',
                  'admin-users': 'Admin users',
                }[activeNavigation] || 'Dashboard'}
              </h1>
              <p className="mt-2 text-sm text-[#778A98]">
                {activeNavigation === 'overview'
                  ? 'A clear view of your store activity.'
                  : activeNavigation === 'enquiries'
                    ? 'Review messages sent through your website.'
                    : 'Manage your live store catalog.'}
              </p>
            </div>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={datePickerOpen}
                onClick={() => {
                  setDraftDateRange(dateRange);
                  setDatePickerOpen((open) => !open);
                }}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#E2E9ED] bg-white px-4 py-2 text-sm text-[#526777] transition hover:border-[#A9B7C2] hover:text-[#173C55]"
              >
                <CalendarDays size={16} className="text-[#20837D]" />
                <span>Overview · {dateRangeLabel}</span>
              </button>
              {datePickerOpen && (
                <form
                  role="dialog"
                  aria-label="Select dashboard date range"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!canApplyDateRange) return;
                    setDateRange(draftDateRange);
                    setDatePickerOpen(false);
                  }}
                  className="absolute right-0 top-full z-30 mt-2 w-72 rounded-2xl border border-[#E2E9ED] bg-white p-4 shadow-xl"
                >
                  <h2 className="text-sm font-semibold text-[#173C55]">Select date range</h2>
                  <label className="mt-4 block text-xs font-medium text-[#526777]" htmlFor="overview-date-from">
                    From
                    <input
                      id="overview-date-from"
                      type="date"
                      max={today}
                      value={draftDateRange.from}
                      onChange={(event) => setDraftDateRange((range) => ({ ...range, from: event.target.value }))}
                      className="mt-1 h-10 w-full rounded-lg border border-[#DDE5EA] px-2 text-sm outline-none focus:border-[#65A7A0] focus:ring-4 focus:ring-[#65A7A0]/10"
                    />
                  </label>
                  <label className="mt-3 block text-xs font-medium text-[#526777]" htmlFor="overview-date-to">
                    To
                    <input
                      id="overview-date-to"
                      type="date"
                      max={today}
                      value={draftDateRange.to}
                      onChange={(event) => setDraftDateRange((range) => ({ ...range, to: event.target.value }))}
                      className="mt-1 h-10 w-full rounded-lg border border-[#DDE5EA] px-2 text-sm outline-none focus:border-[#65A7A0] focus:ring-4 focus:ring-[#65A7A0]/10"
                    />
                  </label>
                  <p className="mt-2 text-[11px] text-[#8293A0]">Choose a valid range of up to 366 days.</p>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setDatePickerOpen(false)}
                      className="rounded-lg px-3 py-2 text-xs font-semibold text-[#526777] hover:bg-[#F4F7F9]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!canApplyDateRange}
                      className="rounded-lg bg-[#167A75] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#126A65] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {preview && (
            <p role="status" className="mt-6 rounded-xl border border-[#E8D9C9] bg-[#FBF6F0] px-4 py-3 text-sm text-[#795A3F]">
              <strong>UI preview only.</strong> Sample data is shown; sign-in and live database actions are not connected.
            </p>
          )}

          {error && (
            <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}

          {activeNavigation === 'overview' && (
            <section id="overview" aria-labelledby="overview-title" className="mt-8 scroll-mt-24">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="overview-title" className="text-lg font-semibold">Store overview</h2>
                <p className="mt-1 text-sm text-[#7B8C99]">
                  {preview ? 'Sample figures for layout preview only.' : 'Selected dates apply to enquiry and revenue activity.'}
                </p>
              </div>
              {isWorkspaceLoading && (
                <span className="inline-flex items-center gap-2 text-xs text-[#7B8C99]">
                  <RefreshCw size={14} className="animate-spin" />
                  Refreshing
                </span>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              {metrics.map((metric) => {
                const Icon = metric.icon;
                return (
                  <article key={metric.label} className="rounded-2xl border border-[#E2E9ED] bg-white p-4 shadow-[0_8px_24px_rgba(27,55,75,0.04)]">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F4F2] text-[#20837D]">
                        <Icon size={18} />
                      </span>
                      {metric.comingSoon && (
                        <span className="rounded-full bg-[#F1F4F6] px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-[#84939E]">
                          Soon
                        </span>
                      )}
                    </div>
                    <p className="mt-4 text-xs font-medium text-[#718293]">{metric.label}</p>
                    <p className="mt-1 font-display text-3xl font-semibold text-[#173C55]">
                      {isWorkspaceLoading && !metric.comingSoon ? '—' : metric.value}
                    </p>
                    <p className="mt-2 min-h-8 text-[11px] leading-4 text-[#8795A0]">{metric.description}</p>
                  </article>
                );
              })}
            </div>
            </section>
          )}

          {activeNavigation === 'overview' && (
            <section aria-label="Store reports and quick access" className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(260px,0.8fr)]">
            <article className="rounded-2xl border border-[#E2E9ED] bg-white p-5 shadow-[0_8px_24px_rgba(27,55,75,0.04)] sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">Sales overview</h2>
                  <p className="mt-1 text-xs text-[#8795A0]">Captured revenue during the selected date range.</p>
                </div>
                <span className="rounded-full bg-[#F1F4F6] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#84939E]">
                  Live
                </span>
              </div>
              <div className="mt-5 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-[#DDE6EB] bg-[#FAFCFD] px-5 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4F2] text-[#20837D]">
                  <BarChart3 size={21} />
                </span>
                <p className="mt-3 font-display text-4xl font-semibold text-[#173C55]">
                  ₹{Number(visibleOverview?.revenueInRange || 0).toLocaleString('en-IN')}
                </p>
                <p className="mt-1 max-w-sm text-xs leading-5 text-[#8795A0]">
                  Revenue is counted only after payment is confirmed. Recent orders are listed in Orders.
                </p>
              </div>
            </article>

            <article className="rounded-2xl border border-[#E2E9ED] bg-white p-5 shadow-[0_8px_24px_rgba(27,55,75,0.04)] sm:p-6">
              <h2 className="font-semibold">Quick access</h2>
              <p className="mt-1 text-xs text-[#8795A0]">Your active admin tools.</p>
              <a
                href="#enquiries"
                onClick={() => setActiveNavigation('enquiries')}
                className="mt-5 flex items-center gap-3 rounded-xl border border-[#E5EBEF] p-3 transition hover:border-[#B8D7D3] hover:bg-[#F8FCFB]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F4F2] text-[#20837D]">
                  <MessageSquareText size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">Contact enquiries</span>
                  <span className="mt-0.5 block text-xs text-[#8795A0]">Review messages from customers</span>
                </span>
                <span className="font-display text-xl font-semibold">{visibleOverview?.totalEnquiries ?? '—'}</span>
              </a>
              <div className="mt-3 rounded-xl bg-[#F7F9FA] p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#526777]">
                  <ShoppingBag size={15} className="text-[#20837D]" />
                  Commerce modules
                </div>
                <p className="mt-1 text-xs leading-5 text-[#8795A0]">
                  Manage orders, customers, discount codes, reviews, and store settings from the navigation.
                </p>
              </div>
            </article>
            </section>
          )}

          {activeNavigation === 'enquiries' && (
            <section id="enquiries" aria-labelledby="enquiries-title" className="mt-8 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="enquiries-title" className="text-lg font-semibold">Recent contact enquiries</h2>
                <p className="mt-1 text-sm text-[#7B8C99]">
                  {isWorkspaceLoading ? 'Loading messages…' : `${visibleEnquiries.length} ${preview ? 'demo messages' : 'shown on this page'}`}
                </p>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-[#E2E7EB] bg-white shadow-[0_8px_24px_rgba(27,55,75,0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead className="bg-[#F8FAFB] text-xs uppercase tracking-wide text-[#718293]">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Customer</th>
                      <th className="px-5 py-3 font-semibold">Subject</th>
                      <th className="px-5 py-3 font-semibold">Message</th>
                      <th className="px-5 py-3 font-semibold">Received</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF0F2]">
                    {visibleEnquiries.map((enquiry) => (
                      <tr key={enquiry._id} className="align-top">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#29465C]">{enquiry.fullName}</p>
                          <a href={`mailto:${enquiry.email}`} className="mt-1 block text-xs text-[#607D91] hover:underline">{enquiry.email}</a>
                          {enquiry.phone
                            ? <a href={`tel:${enquiry.phone}`} className="mt-1 block text-xs text-[#607D91] hover:underline">{enquiry.phone}</a>
                            : <span className="mt-1 block text-xs text-[#8795A0]">Phone not provided</span>}
                        </td>
                        <td className="px-5 py-4 text-[#526777]">{enquiry.subject}</td>
                        <td className="max-w-sm px-5 py-4 leading-5 text-[#526777]">{enquiry.message}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-[#718293]">
                          {new Date(enquiry.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </td>
                      </tr>
                    ))}
                    {!isWorkspaceLoading && visibleEnquiries.length === 0 && (
                      <tr>
                        <td colSpan="4" className="px-5 py-12 text-center">
                          <MessageSquareText size={22} className="mx-auto text-[#AAB6BF]" />
                          <p className="mt-3 font-medium text-[#526777]">
                            {preview ? 'No demo enquiries match this search' : 'No contact enquiries found'}
                          </p>
                          <p className="mt-1 text-xs text-[#8795A0]">
                            {preview ? 'Try another search to explore the preview.' : 'New messages sent through your website will appear here.'}
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-[#EDF0F2] px-4 py-3 sm:px-5">
                <p className="text-xs text-[#7B8C99]">Page {page} of {visiblePages}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                    disabled={page <= 1 || isWorkspaceLoading}
                    className="flex h-9 items-center gap-1 rounded-lg border border-[#DDE3E8] px-3 text-xs font-medium text-[#526777] transition hover:bg-[#F8FAFB] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={15} />
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((currentPage) => Math.min(visiblePages, currentPage + 1))}
                    disabled={page >= visiblePages || isWorkspaceLoading}
                    className="flex h-9 items-center gap-1 rounded-lg border border-[#DDE3E8] px-3 text-xs font-medium text-[#526777] transition hover:bg-[#F8FAFB] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
            </section>
          )}

          {['products', 'new-arrivals', 'categories', 'inventory'].includes(activeNavigation) && (
            <AdminCatalog
              section={activeNavigation}
              admin={admin}
              onLogout={onLogout}
              preview={preview}
            />
          )}
          {['orders', 'customers', 'discounts', 'reviews', 'store-settings', 'admin-users'].includes(activeNavigation) && (
            <AdminOperations
              section={activeNavigation}
              admin={admin}
              onLogout={onLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminWorkspace;
