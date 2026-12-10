import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  Warehouse,
  Factory,
  GitBranch,
  ClipboardCheck,
  Truck,
  AlertOctagon,
  BarChart3,
  Settings,
  LifeBuoy,
  Menu,
  X,
  ChevronRight,
  Search,
  Bell,
  ChevronDown,
  Info,
  Plus,
  Download,
  LogOut,
  RotateCcw,
} from 'lucide-react';
import type { ScreenId, DateRangeOption } from '../types/tracesure';
import { useTraceSure } from '../context/TraceSureContext';
import { AVATAR_ANANYA_URL } from '../data/initialData';

interface LayoutShellProps {
  children: React.ReactNode;
  onPrimaryAction?: () => void;
}

const SCREEN_META: Record<
  ScreenId,
  {
    breadcrumb: string;
    title: string;
    searchPlaceholder: string;
    primaryLabel: string;
    primaryIcon: 'trace' | 'plus' | 'download' | 'recall';
    primaryTone?: 'primary' | 'error';
  }
> = {
  dashboard: {
    breadcrumb: 'Dashboard',
    title: 'Traceability Overview',
    searchPlaceholder: 'Search batch ID, lot, supplier...',
    primaryLabel: 'Trace Batch',
    primaryIcon: 'trace',
  },
  suppliers: {
    breadcrumb: 'Suppliers & Materials',
    title: 'Suppliers & Materials',
    searchPlaceholder: 'Search supplier, lot, or material...',
    primaryLabel: 'Add Supplier',
    primaryIcon: 'plus',
  },
  production: {
    breadcrumb: 'Production & Batches',
    title: 'Production & Batches',
    searchPlaceholder: 'Search order ID, product, or batch...',
    primaryLabel: 'Create Order',
    primaryIcon: 'plus',
  },
  traceability: {
    breadcrumb: 'Traceability',
    title: 'Batch Genealogy & Traceability',
    searchPlaceholder: 'Search batch ID, lot, supplier...',
    primaryLabel: 'Export Audit',
    primaryIcon: 'download',
  },
  quality: {
    breadcrumb: 'Quality Control',
    title: 'Quality Control',
    searchPlaceholder: 'Search batch ID, inspector, or product...',
    primaryLabel: 'Log Inspection',
    primaryIcon: 'plus',
  },
  inventory: {
    breadcrumb: 'Inventory & Shipments',
    title: 'Inventory & Shipments',
    searchPlaceholder: 'Search batch, warehouse, or shipment...',
    primaryLabel: 'Create Shipment',
    primaryIcon: 'plus',
  },
  recalls: {
    breadcrumb: 'Recalls & Incidents',
    title: 'Recalls & Incidents',
    searchPlaceholder: 'Search recall ID, batch, or distributor...',
    primaryLabel: 'Create Recall',
    primaryIcon: 'recall',
    primaryTone: 'error',
  },
  reports: {
    breadcrumb: 'Reports & Analytics',
    title: 'Reports & Analytics',
    searchPlaceholder: 'Search reports or metrics...',
    primaryLabel: 'Download Report',
    primaryIcon: 'download',
  },
};

const NAV_ITEMS: {
  id: ScreenId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'suppliers', label: 'Suppliers & Materials', icon: Warehouse },
  { id: 'production', label: 'Production & Batches', icon: Factory },
  { id: 'traceability', label: 'Traceability', icon: GitBranch },
  { id: 'quality', label: 'Quality Control', icon: ClipboardCheck },
  { id: 'inventory', label: 'Inventory & Shipments', icon: Truck },
  { id: 'recalls', label: 'Recalls & Incidents', icon: AlertOctagon },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
];

const UserAvatar: React.FC<{
  fullName: string;
  isDemo: boolean;
  size?: 'sm' | 'md';
}> = ({ fullName, isDemo, size = 'md' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const dims = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-xs';
  const borderClass = size === 'sm' ? 'border-light-outline-variant' : 'border-light-secondary';
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'TS';

  if (imgFailed || !isDemo) {
    return (
      <span
        className={`${dims} rounded-full bg-light-secondary text-light-on-secondary border ${borderClass} shrink-0 inline-flex items-center justify-center font-label font-semibold`}
        aria-label={fullName}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={AVATAR_ANANYA_URL}
      alt={fullName}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${dims} rounded-full object-cover border ${borderClass} shrink-0`}
    />
  );
};

export const LayoutShell: React.FC<LayoutShellProps> = ({ children, onPrimaryAction }) => {
  const {
    currentUser,
    signOut,
    resetDemoData,
    activeScreen,
    navigateTo,
    recalls,
    alerts,
    dateRange,
    setDateRange,
    globalSearch,
    setGlobalSearch,
    toastMessage,
    setSettingsOpen,
    setHelpOpen,
    settings,
  } = useTraceSure();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const activeRecallsCount = recalls.filter((r) => r.status === 'Active').length;
  const meta = SCREEN_META[activeScreen];
  const displayName = currentUser?.fullName ?? 'Ananya Sharma';
  const displayRole = currentUser?.roleTitle ?? 'QA & Compliance Lead';
  const displayOrg = currentUser?.companyName ?? 'FreshHarvest Foods Pvt. Ltd.';
  const isDemoMode = currentUser?.mode === 'demo';

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleNavClick = (id: ScreenId) => {
    navigateTo(id);
    setSidebarOpen(false);
  };

  const renderPrimaryIcon = () => {
    switch (meta.primaryIcon) {
      case 'trace':
        return <GitBranch className="w-4 h-4 shrink-0" aria-hidden="true" />;
      case 'download':
        return <Download className="w-4 h-4 shrink-0" aria-hidden="true" />;
      case 'recall':
        return <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />;
      default:
        return <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-light-scrim/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Navigation Sidebar */}
      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-navy text-on-navy flex flex-col justify-between transform transition-transform duration-200 ease-out min-h-screen border-r border-light-tertiary ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-6 p-4">
          {/* Brand Logo */}
          <div className="flex items-center justify-between px-2 pt-1">
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary rounded-DEFAULT"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT bg-light-secondary text-light-on-secondary shrink-0">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-on-navy leading-none">
                  TraceSure
                </span>
                <span className="font-label text-label-sm text-light-on-primary-container mt-0.5">
                  Food Traceability
                </span>
              </div>
            </button>
            <button
              type="button"
              className="lg:hidden p-1.5 rounded-DEFAULT text-light-on-primary-container hover:text-on-navy"
              aria-label="Close navigation"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 8 Main Navigation Buttons */}
          <nav aria-label="Primary navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-DEFAULT font-label text-label-lg transition-colors duration-120 text-left whitespace-nowrap ${
                    isActive
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'text-light-surface-dim hover:bg-light-tertiary hover:text-on-navy'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'recalls' && activeRecallsCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm tabular-nums shrink-0">
                      {activeRecallsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Secondary Options + User Profile */}
        <div className="p-4 border-t border-light-tertiary flex flex-col gap-3">
          <div className="flex items-center gap-2 px-1">
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(true);
                setSidebarOpen(false);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-DEFAULT text-light-surface-dim hover:bg-light-tertiary hover:text-on-navy font-label text-label-md transition-colors duration-120 whitespace-nowrap"
              title="Settings"
            >
              <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHelpOpen(true);
                setSidebarOpen(false);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-DEFAULT text-light-surface-dim hover:bg-light-tertiary hover:text-on-navy font-label text-label-md transition-colors duration-120 whitespace-nowrap"
              title="Help & Support"
            >
              <LifeBuoy className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Help</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 px-2 py-2 rounded-DEFAULT bg-light-tertiary/60">
            <UserAvatar fullName={displayName} isDemo={isDemoMode} size="md" />
            <div className="min-w-0 flex-1">
              <p className="font-label text-label-md text-on-navy truncate">{displayName}</p>
              <p className="font-body text-body-sm text-light-on-primary-container truncate">
                {displayRole}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                signOut();
              }}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-1.5 rounded-DEFAULT text-light-surface-dim hover:bg-light-tertiary hover:text-on-navy transition-colors duration-120 shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Consistent Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Breadcrumb & Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden p-2 rounded-DEFAULT border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex flex-col min-w-0">
              <nav
                aria-label="Breadcrumb"
                className="hidden sm:flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant"
              >
                <span>Operations</span>
                <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="text-light-primary">{meta.breadcrumb}</span>
              </nav>
              <div className="flex items-center gap-2.5 min-w-0">
                <h1 className="font-headline text-title-lg text-light-on-surface truncate">
                  {meta.title}
                </h1>
                {isDemoMode && (
                  <span
                    data-testid="demo-mode-badge"
                    title="Viewing preloaded FreshHarvest Foods Pvt. Ltd. sample workspace"
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-warning-container text-on-warning-container border border-warning/30 font-label text-label-sm uppercase tracking-wider whitespace-nowrap shrink-0"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
                    DEMO MODE
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Global Search + Date Filter + Notifications + Profile + Primary Action */}
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block w-60 xl:w-80">
              <Search
                className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="global-search"
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && activeScreen === 'dashboard' && globalSearch.trim()) {
                    navigateTo('traceability', { batchId: globalSearch.trim().toUpperCase() });
                  }
                }}
                placeholder={meta.searchPlaceholder}
                aria-label="Global search"
                className="w-full pl-9 pr-3 py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </div>

            {/* Date Filter */}
            <div className="hidden sm:flex items-center">
              <label htmlFor="global-date-range" className="sr-only">
                Date range
              </label>
              <select
                id="global-date-range"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as DateRangeOption)}
                className="py-2 pl-3 pr-8 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              >
                <option value="30d">Last 30 Days</option>
                <option value="7d">Last 7 Days</option>
                <option value="90d">Last Quarter</option>
                <option value="ytd">Year to Date</option>
              </select>
            </div>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label={`Notifications (${alerts.length} unread)`}
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary transition-colors duration-120"
              >
                <Bell className="w-4 h-4" />
                <span
                  role="status"
                  className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-error text-light-on-error font-label text-label-sm tabular-nums"
                >
                  {alerts.length}
                </span>
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg z-30 p-4">
                  <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
                    <span className="font-title text-title-md text-light-on-surface">
                      Active Alerts ({alerts.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="font-label text-label-sm text-light-primary hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="divide-y divide-light-outline-variant">
                    {alerts.map((al) => (
                      <button
                        key={al.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          if (al.targetScreen === 'traceability') {
                            navigateTo('traceability', { batchId: al.targetId });
                          } else if (al.targetScreen === 'recalls') {
                            navigateTo('recalls', { recallId: al.targetId });
                          } else if (al.targetScreen === 'quality') {
                            navigateTo('quality', { inspectionId: al.targetId });
                          } else {
                            navigateTo(al.targetScreen);
                          }
                        }}
                        className="w-full py-2.5 flex items-start gap-2.5 text-left hover:bg-light-surface-container-low rounded-sm px-1 transition-colors"
                      >
                        <span
                          className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                            al.severity === 'error' ? 'bg-light-error' : 'bg-warning'
                          }`}
                        />
                        <div>
                          <p className="font-label text-label-md text-light-on-surface">
                            {al.title}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {al.subtitle}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu Trigger */}
            <div className="relative hidden xl:block" ref={profileRef}>
              <button
                type="button"
                aria-label="User Profile Menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-DEFAULT hover:bg-light-surface-container-low transition-colors duration-120"
              >
                <UserAvatar fullName={displayName} isDemo={isDemoMode} size="sm" />
                <ChevronDown className="w-3.5 h-3.5 text-light-outline" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-68 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg z-30 p-3 flex flex-col gap-1.5">
                  <div className="pb-2 border-b border-light-outline-variant">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {displayName}
                      </p>
                      {isDemoMode && (
                        <span className="px-1.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm shrink-0">
                          DEMO
                        </span>
                      )}
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {displayOrg} · {settings.defaultHub}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setSettingsOpen(true);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-DEFAULT font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                  >
                    Compliance Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setHelpOpen(true);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-DEFAULT font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                  >
                    FSSAI &amp; ISO 22005 Guide
                  </button>
                  <div className="my-1 border-t border-light-outline-variant" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      resetDemoData();
                    }}
                    className="w-full flex items-center gap-2 text-left px-2.5 py-1.5 rounded-DEFAULT font-label text-label-md text-light-primary hover:bg-light-surface-container-low"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Reset Demo Data</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      signOut();
                    }}
                    className="w-full flex items-center gap-2 text-left px-2.5 py-1.5 rounded-DEFAULT font-label text-label-md text-light-error hover:bg-light-error-container/50"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              onClick={onPrimaryAction}
              className={`shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-DEFAULT font-label text-label-md sm:text-label-lg focus-visible:outline-none focus-visible:ring-2 transition-colors duration-120 ${
                meta.primaryTone === 'error'
                  ? 'bg-light-error text-light-on-error hover:opacity-90 focus-visible:ring-light-error'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:ring-light-secondary'
              }`}
            >
              {renderPrimaryIcon()}
              <span>{meta.primaryLabel}</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Viewport */}
        <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Notice */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-navy text-on-navy px-4 py-3 rounded-md shadow-lg flex items-center gap-3 border border-light-tertiary"
        >
          <Info className="w-4 h-4 text-light-secondary shrink-0" />
          <span className="font-body text-body-sm">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
