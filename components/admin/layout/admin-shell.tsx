"use client";

import React, { useState, useSyncExternalStore } from 'react';
import { AdminSidebar } from './admin-sidebar';
import { AdminHeader } from './admin-header';
import { AdminMobileNav } from './admin-mobile-nav';

interface AdminShellProps {
  children: React.ReactNode;
}

const SIDEBAR_STORAGE_KEY = 'wende_admin_sidebar_collapsed';
const sidebarListeners = new Set<() => void>();

function subscribeSidebar(callback: () => void) {
  sidebarListeners.add(callback);
  return () => sidebarListeners.delete(callback);
}

function getSidebarSnapshot(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AdminShell({ children }: AdminShellProps) {
  const isCollapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    () => false
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleToggleCollapse = () => {
    try {
      const next = !getSidebarSnapshot();
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      sidebarListeners.forEach((listener) => listener());
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground antialiased selection:bg-secondary selection:text-secondary-foreground">
      {/* Desktop Collapsible Sidebar */}
      <AdminSidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Mobile Slide-out Navigation Drawer */}
      <AdminMobileNav
        open={mobileNavOpen}
        onOpenChange={setMobileNavOpen}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onToggleSidebar={handleToggleCollapse}
          isSidebarCollapsed={isCollapsed}
        />

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}

