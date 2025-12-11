"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Bell,
  Mail,
  User,
  Plus,
  Download,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AdminSidebarMobile } from "./DashboardSidebar";
import { useSidebar } from "@/contexts/SidebarContext";
import { cn } from "@/lib/utils";

export function AdminNavbar() {
  const { user } = useAuth();
  const { isCollapsed, toggleSidebar } = useSidebar();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background">
      <div className="flex flex-col">
        {/* Top Bar */}
        <div className="flex h-16 items-center gap-4 px-6">
          {/* Mobile Sidebar Trigger */}
          <AdminSidebarMobile />

          {/* Desktop Sidebar Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="hidden md:flex"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-5 w-5" />
            ) : (
              <PanelLeftClose className="h-5 w-5" />
            )}
          </Button>

          {/* Search Bar */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search task"
                className="pl-9 pr-20 w-full"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                  <span className="text-xs">⌘</span>F
                </kbd>
              </div>
            </div>
          </div>

          {/* Right Side Actions - Moved to far right */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Mail */}
            <Button variant="ghost" size="icon" className="relative">
              <Mail className="h-5 w-5" />
            </Button>

            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              >
                3
              </Badge>
            </Button>

            {/* User Profile - Moved to right */}
            <div className="flex items-center gap-3 pl-3 border-l border-border">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <User className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-sm font-medium leading-tight">{user?.name || "Admin"}</p>
                <p className="text-xs text-muted-foreground leading-tight">{user?.email || ""}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons Bar */}
        <div className="flex items-center gap-3 px-6 py-3 border-t border-border bg-muted/30">
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            Add Project
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Import Data
          </Button>
        </div>
      </div>
    </header>
  );
}







