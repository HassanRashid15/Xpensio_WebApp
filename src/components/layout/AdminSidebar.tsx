"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Settings,
  Users,
  BarChart3,
  HelpCircle,
  LogOut,
  Wallet,
  TrendingUp,
  TrendingDown,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/contexts/SidebarContext";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const adminNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    title: "Income",
    href: "/admin/income",
    icon: TrendingUp,
  },
  {
    title: "Expenses",
    href: "/admin/expenses",
    icon: TrendingDown,
  },
  {
    title: "Budgets",
    href: "/admin/budgets",
    icon: Wallet,
  },
  {
    title: "Reports",
    href: "/admin/reports",
    icon: FileText,
  },
  {
    title: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    title: "Help",
    href: "/admin/help",
    icon: HelpCircle,
  },
  {
    title: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const { isCollapsed, closeMobileSidebar } = useSidebar();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className={cn(
      "flex flex-col h-full w-full bg-[#0f2e1f] border-l-4 border-[#4ade80] border-r border-[#1a3d2a] transition-all duration-300 relative"
    )} style={{ overflow: 'visible' }}>
      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 py-4 transition-all duration-300 border-b border-[#1a3d2a]",
        isCollapsed ? "px-2 justify-center" : "px-4"
      )}>
        <Link href="/admin" onClick={closeMobileSidebar} className="flex items-center justify-center flex-shrink-0">
          <div className="text-4xl font-bold text-white leading-none tracking-tight">
            <span className="inline-block">D</span>
            <span className="inline-block text-[#4ade80] ml-0.5">=</span>
          </div>
        </Link>
        {!isCollapsed && (
          <div className="flex-1 animate-in fade-in slide-in-from-left-2">
            <h2 className="font-bold text-lg leading-tight text-white">Xpensio</h2>
            <p className="text-xs text-white/60">Admin Panel</p>
          </div>
        )}
      </div>

      {/* Main Navigation */}
      <nav className={cn(
        "relative flex-1 py-4 space-y-1 overflow-y-auto transition-all duration-300",
        isCollapsed ? "px-2" : "px-3"
      )} style={{ overflowX: 'visible' }}>
        {!isCollapsed && (
          <div className="px-3 py-2 mb-2">
            <p className="text-xs font-semibold text-white uppercase tracking-wider">MENU</p>
          </div>
        )}
        <TooltipProvider delayDuration={0}>
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            // For Dashboard, only match exactly. For others, match exact or sub-paths
            const isActive = item.href === "/admin" 
              ? pathname === item.href || pathname === "/admin"
              : pathname === item.href || pathname?.startsWith(item.href + "/");
            
            const linkContent = (
              <div key={item.href} className="relative" style={{ overflow: 'visible' }}>
                <Link
                  href={item.href}
                  onClick={closeMobileSidebar}
                  className={cn(
                    "relative flex items-center text-sm font-medium transition-all duration-200 rounded-md",
                    "hover:bg-white/10 active:bg-white/15",
                    isActive && "bg-white/10",
                    isCollapsed ? "justify-center px-3 py-3 w-full" : "gap-3 px-3 py-2.5"
                  )}
                >
                  {/* Active indicator bar - positioned at sidebar container left edge */}
                  {isActive && (
                    <div 
                      className="absolute top-0 bottom-0 bg-[#4ade80] z-30"
                      style={{ 
                        left: isCollapsed ? '-10px' : '-15px',
                        borderRadius: '0 4px 4px 0',
                        border: '4px solid #4ade80',
                        
                      }} 
                    />
                  )}
                {Icon && (
                  <Icon className={cn(
                    "flex-shrink-0 transition-colors z-10 relative",
                    isActive ? "text-[#4ade80]" : "text-white",
                    "h-5 w-5",
                    isCollapsed && "mx-auto"
                  )} />
                )}
                {!isCollapsed && (
                  <>
                    <span className={cn(
                      "flex-1 z-10 relative",
                      isActive ? "text-white font-semibold" : "text-white/90"
                    )}>
                      {item.title}
                    </span>
                    {item.badge && (
                      <Badge 
                        variant="secondary"
                        className={cn(
                          "text-xs font-semibold px-2 py-0.5 h-5 min-w-[20px] flex items-center justify-center z-10 relative",
                          isActive 
                            ? "bg-[#4ade80]/20 text-[#4ade80] border-0" 
                            : "bg-white/10 text-white/80"
                        )}
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
                </Link>
              </div>
            );

            if (isCollapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    {linkContent}
                  </TooltipTrigger>
                  <TooltipContent side="right" className="ml-2">
                    <p>{item.title}</p>
                    {item.badge && <p className="text-xs text-muted-foreground">{item.badge} items</p>}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return linkContent;
          })}
        </TooltipProvider>
      </nav>

      {/* General Section */}
      <div className={cn(
        "py-4 border-t border-[#1a3d2a] transition-all duration-300",
        isCollapsed ? "px-2" : "px-3"
      )}>
        {/* Avatar */}
        {user && (
          <div className={cn(
            "flex items-center gap-3 mb-4 pb-4 border-b border-[#1a3d2a]",
            isCollapsed ? "justify-center" : "px-3"
          )}>
            <Avatar className="h-10 w-10 flex-shrink-0">
              <AvatarFallback className="bg-[#4ade80] text-[#0f2e1f] font-semibold text-sm">
                {user.name
                  ?.split(" ")
                  .map((word) => word[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2) || "U"}
              </AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <div className="flex-1 min-w-0 animate-in fade-in slide-in-from-left-2">
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <p className="text-xs text-white/60 truncate">{user.email}</p>
              </div>
            )}
          </div>
        )}
        {!isCollapsed && (
          <p className="px-3 py-2 text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">
            General
          </p>
        )}
        <div className="space-y-0.5">
          <TooltipProvider delayDuration={0}>
            <div className="relative" style={{ overflow: 'visible' }}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full text-white hover:text-white rounded-md",
                  "hover:bg-white/10 active:bg-white/15 transition-all duration-200",
                  isCollapsed ? "justify-center px-3 py-3" : "justify-start gap-3 px-3 py-2.5"
                )}
                onClick={handleLogout}
              >
                <LogOut className={cn("h-5 w-5 z-10 relative transition-colors", isCollapsed && "mx-auto")} />
                {!isCollapsed && <span className="z-10 relative">Logout</span>}
              </Button>
            </div>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}

