"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser, useLogout } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import {
  LogOut,
  User as UserIcon,
  Store,
  ChevronDown,
  ChevronsUpDown,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

interface AdminProfileMenuProps {
  isCollapsed?: boolean;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  fullWidthTrigger?: boolean;
  showTextInTrigger?: boolean;
  className?: string;
}

export function AdminProfileMenu({
  isCollapsed = false,
  side = 'bottom',
  align = 'end',
  fullWidthTrigger = false,
  showTextInTrigger = false,
  className,
}: AdminProfileMenuProps) {
  const router = useRouter();
  const { data: user } = useUser();
  const { mutate: logout } = useLogout();

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        router.push('/login');
      },
    });
  };

  return (
    <div className={className}>
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(
            'flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-muted/60 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring',
            fullWidthTrigger && 'w-full justify-between px-2.5 py-2 hover:bg-sidebar-accent',
            isCollapsed && 'justify-center p-2',
          )}
          aria-label="User profile menu"
          title={isCollapsed ? user?.name || 'Administrator' : undefined}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 text-primary dark:bg-blue-500/15 dark:border-blue-400/30 dark:text-blue-400 flex items-center justify-center font-bold text-xs uppercase shrink-0">
              {user?.name ? user.name.slice(0, 2) : <UserIcon className="w-4 h-4" />}
            </div>

            {!isCollapsed && (
              <div
                className={cn(
                  'flex-col text-left min-w-0',
                  showTextInTrigger ? 'flex' : 'hidden md:flex',
                )}
              >
                <span className="text-xs font-bold text-foreground leading-none truncate max-w-32">
                  {user?.name || 'Administrator'}
                </span>
                <span className="text-[10px] text-muted-foreground leading-tight truncate max-w-32 mt-0.5">
                  {user?.role === 'admin' ? 'Super Admin' : 'Admin Staff'}
                </span>
              </div>
            )}
          </div>

          {!isCollapsed &&
            (side === 'top' ? (
              <ChevronsUpDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground hidden md:block shrink-0" />
            ))}
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side={side}
          align={align}
          sideOffset={8}
          className="w-60 p-1.5 rounded-xl shadow-lg border-border bg-card text-card-foreground"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="p-2.5 font-normal">
              <div className="flex flex-col space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold leading-none text-foreground truncate">
                    {user?.name || 'Admin'}
                  </p>
                  <Badge variant="secondary" className="text-[10px] uppercase font-bold py-0 h-4">
                    {user?.role === 'admin' ? 'Super Admin' : user?.role || 'Admin'}
                  </Badge>
                </div>
                <p className="text-xs leading-none text-muted-foreground truncate">
                  {user?.email || 'admin@example.com'}
                </p>
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            render={<Link href="/account" />}
            className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium cursor-pointer"
          >
            <UserIcon className="w-4 h-4 text-muted-foreground" />
            <span>My account</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            render={<Link href="/" target="_blank" rel="noopener noreferrer" />}
            className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium cursor-pointer"
          >
            <Store className="w-4 h-4 text-muted-foreground" />
            <span>View Wende Cosmetics</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant="destructive"
            onClick={handleLogout}
            className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/50 dark:text-red-400 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
