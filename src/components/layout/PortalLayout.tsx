import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Home, LogOut, Menu, X } from 'lucide-react';
import { useDriverNet } from '../../context/DriverNetContext';
import { UserRole } from '../../types/drivernet';

export interface PortalNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
}

interface PortalLayoutProps {
  role: UserRole;
  portalTitle: string;
  userName: string;
  userSubtitle: string;
  navItems: PortalNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

const THEME_CONFIG: Record<
  UserRole,
  {
    sidebarBg: string;
    sidebarBorder: string;
    activeItem: string;
    inactiveItem: string;
    brandText: string;
    accentBadge: string;
    canvasBg: string;
    topBarAccent: string;
  }
> = {
  customer: {
    sidebarBg: 'bg-blue-950 text-white',
    sidebarBorder: 'border-blue-900',
    activeItem: 'bg-blue-600 text-white shadow-sm',
    inactiveItem: 'text-blue-100/80 hover:bg-blue-900/70 hover:text-white',
    brandText: 'text-white',
    accentBadge: 'bg-cyan-400 text-slate-950',
    canvasBg: 'bg-slate-50',
    topBarAccent: 'text-blue-700',
  },
  driver: {
    sidebarBg: 'bg-teal-950 text-white',
    sidebarBorder: 'border-teal-900',
    activeItem: 'bg-teal-600 text-white shadow-sm',
    inactiveItem: 'text-teal-100/80 hover:bg-teal-900/70 hover:text-white',
    brandText: 'text-white',
    accentBadge: 'bg-amber-400 text-slate-950',
    canvasBg: 'bg-slate-50',
    topBarAccent: 'text-teal-700',
  },
  admin: {
    sidebarBg: 'bg-slate-950 text-white',
    sidebarBorder: 'border-slate-800',
    activeItem: 'bg-cyan-600 text-white shadow-sm',
    inactiveItem: 'text-slate-300 hover:bg-slate-800/80 hover:text-white',
    brandText: 'text-white',
    accentBadge: 'bg-amber-400 text-slate-950',
    canvasBg: 'bg-slate-100/70',
    topBarAccent: 'text-slate-900',
  },
};

export function PortalLayout({
  role,
  portalTitle,
  userName,
  userSubtitle,
  navItems,
  activeTab,
  onSelectTab,
  headerAction,
  children,
}: PortalLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { logout } = useDriverNet();
  const navigate = useNavigate();
  const theme = THEME_CONFIG[role];

  const handleSignOut = () => {
    logout();
    navigate('/auth');
  };

  const currentLabel = navItems.find((n) => n.id === activeTab)?.label ?? 'Overview';

  const SidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full">
      <div className={`h-16 px-4 flex items-center justify-between border-b ${theme.sidebarBorder}`}>
        {(!collapsed || isMobile) && (
          <Link to="/" className={`font-display font-bold text-xl tracking-tight ${theme.brandText} whitespace-nowrap`}>
            DriverNet
          </Link>
        )}
        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/80 ml-auto"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/80"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {(!collapsed || isMobile) && (
        <div className={`px-4 py-4 border-b ${theme.sidebarBorder}`}>
          <div className="text-xs text-white/60">{portalTitle}</div>
          <div className="font-display font-semibold text-sm text-white mt-0.5 truncate">{userName}</div>
          <div className="text-xs text-white/65 truncate">{userSubtitle}</div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                if (isMobile) setMobileOpen(false);
              }}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active ? theme.activeItem : theme.inactiveItem
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1 text-left truncate">{item.label}</span>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className={`text-[11px] font-mono tabular-nums font-bold px-1.5 py-0.5 rounded ${theme.accentBadge}`}>
                      {item.badgeCount}
                    </span>
                  ) : null}
                </>
              )}
            </button>
          );
        })}
      </nav>

      <div className={`p-3 border-t ${theme.sidebarBorder} space-y-1`}>
        <Link
          to="/"
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${theme.inactiveItem}`}
        >
          <Home className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Public Website</span>}
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${theme.inactiveItem}`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Switch / Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex ${theme.canvasBg}`}>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${theme.sidebarBg} ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {SidebarContent(false)}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl flex flex-col">
            <div className={`flex-1 flex flex-col ${theme.sidebarBg}`}>{SidebarContent(true)}</div>
          </div>
          <div
            className="flex-1 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">{portalTitle}</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className={`font-display font-semibold text-base sm:text-lg truncate ${theme.topBarAccent}`}>
                {currentLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 whitespace-nowrap">
              Frontend Demo · LocalStorage
            </span>
            {headerAction}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
