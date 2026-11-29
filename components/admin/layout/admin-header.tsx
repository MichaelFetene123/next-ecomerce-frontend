"use client";

import React from 'react';
import { useTheme } from 'next-themes';
import { AdminBreadcrumbs } from './admin-breadcrumbs';
import { AdminProfileMenu } from './admin-profile-menu';
import { Menu, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdminHeaderProps {
  onOpenMobileNav: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
}

export function AdminHeader({
  onOpenMobileNav,
  onToggleSidebar,
  isSidebarCollapsed = false,
}: AdminHeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="h-16 px-4 md:px-8 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between shrink-0 transition-colors">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3 md:gap-4 min-w-0">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenMobileNav}
          className="md:hidden shrink-0 text-muted-foreground hover:text-foreground"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </Button>

        <AdminBreadcrumbs
          className="hidden sm:flex"
          onToggleSidebar={onToggleSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
        />
      </div>

      {/* Right: Actions & Mobile User Dropdown */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Theme Toggle Button */}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handleToggleTheme}
          className="rounded-lg text-muted-foreground hover:text-foreground"
          aria-label="Toggle color theme"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </Button>

        {/* Mobile-only profile menu; on desktop (md+) it renders at bottom of AdminSidebar */}
        <AdminProfileMenu className="md:hidden" side="bottom" align="end" />
      </div>
    </header>
  );
}
