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
import { useTheme } from "@/contexts/ThemeContext";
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
  const { theme } = useTheme();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className={cn(
      "flex flex-col h-full w-full transition-all duration-300 relative",
      theme === "dark" 
        ? "bg-[#0f2e1f] border-[#4ade80] border-[#1a3d2a]"
        : "bg-slate-50 border-emerald-500 border-slate-200"
    )} style={{ overflow: 'visible' }}>
      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 py-4 transition-all duration-300 border-b",
        theme === "dark" ? "border-[#1a3d2a]" : "border-slate-200",
        isCollapsed ? "px-2 justify-center" : "px-4"
      )}>
        <Link href="/admin" onClick={closeMobileSidebar} className="flex items-center justify-center flex-shrink-0">
          <div className={cn(
            "text-4xl font-bold leading-none tracking-tight",
            theme === "dark" ? "text-white" : "text-slate-900"
          )}>
            <span className="inline-block">D</span>
            <span className={cn(
              "inline-block ml-0.5",
              theme === "dark" ? "text-[#4ade80]" : "text-emerald-600"
            )}>=</span>
          </div>
        </Link>
        {!isCollapsed && (
          <div className="flex-1 animate-in fade-in slide-in-from-left-2">
            <h2 className={cn(
              "font-bold text-lg leading-tight",
              theme === "dark" ? "text-white" : "text-slate-900"
            )}>Xpensio</h2>
            <p className={cn(
              "text-xs",
              theme === "dark" ? "text-white/60" : "text-slate-600"
            )}>Admin Panel</p>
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
            <p className={cn(
              "text-xs font-semibold uppercase tracking-wider",
              theme === "dark" ? "text-white" : "text-slate-700"
            )}>MENU</p>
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
                    theme === "dark" 
                      ? "hover:bg-white/15 active:bg-white/20" 
                      : "hover:bg-emerald-50 active:bg-emerald-100",
                    isActive && (theme === "dark" ? "bg-[#4ade80]/20" : "bg-emerald-100"),
                    isCollapsed ? "justify-center px-3 py-3 w-full" : "gap-3 px-3 py-2.5"
                  )}
                >
                  {/* Active indicator bar - positioned at sidebar container left edge */}
                  {isActive && (
                    <div 
                      className={cn(
                        "absolute top-0 bottom-0 z-30",
                        theme === "dark" ? "bg-[#4ade80]" : "bg-emerald-600"
                      )}
                      style={{ 
                        left: isCollapsed ? '-10px' : '-15px',
                        borderRadius: '0 4px 4px 0',
                        border: `4px solid ${theme === "dark" ? "#4ade80" : "#059669"}`,
                      }} 
                    />
                  )}
                {Icon && (
                  <Icon className={cn(
                    "flex-shrink-0 transition-colors z-10 relative h-5 w-5",
                    isActive 
                      ? (theme === "dark" ? "text-[#4ade80]" : "text-emerald-700")
                      : (theme === "dark" ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-900"),
                    isCollapsed && "mx-auto"
                  )} />
                )}
                {!isCollapsed && (
                  <>
                    <span className={cn(
                      "flex-1 z-10 relative",
                      isActive 
                        ? (theme === "dark" ? "text-[#4ade80] font-semibold" : "text-emerald-700 font-semibold")
                        : (theme === "dark" ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-900")
                    )}>
                      {item.title}
                    </span>
                    {item.badge && (
                      <Badge 
                        variant="secondary"
                        className={cn(
                          "text-xs font-semibold px-2 py-0.5 h-5 min-w-[20px] flex items-center justify-center z-10 relative",
                          isActive 
                            ? (theme === "dark" 
                                ? "bg-[#4ade80]/20 text-[#4ade80] border-0" 
                                : "bg-emerald-100 text-emerald-700 border-0")
                            : (theme === "dark" 
                                ? "bg-white/10 text-white/80" 
                                : "bg-slate-200 text-slate-600")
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
        "py-4 border-t transition-all duration-300",
        theme === "dark" ? "border-[#1a3d2a]" : "border-slate-200",
        isCollapsed ? "px-2" : "px-3"
      )}>
        {/* Avatar */}
        {user && (
          <div className={cn(
            "flex items-center gap-3 mb-4 pb-4 border-b",
            theme === "dark" ? "border-[#1a3d2a]" : "border-slate-200",
            isCollapsed ? "justify-center" : "px-3"
          )}>
            <Avatar className="h-10 w-10 flex-shrink-0">
              <AvatarFallback className={cn(
                "font-semibold text-sm",
                theme === "dark" ? "bg-[#4ade80] text-[#0f2e1f]" : "bg-emerald-600 text-white"
              )}>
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
                <p className={cn(
                  "text-sm font-semibold truncate",
                  theme === "dark" ? "text-white" : "text-slate-900"
                )}>{user.name}</p>
                <p className={cn(
                  "text-xs truncate",
                  theme === "dark" ? "text-white/60" : "text-slate-600"
                )}>{user.email}</p>
                 <p className={cn(
                  "text-xs truncate",
                  theme === "dark" ? "text-white/60" : "text-slate-600"
                )}>{user.role}</p>
              </div>
            )}
          </div>
        )}
        {!isCollapsed && (
          <p className={cn(
            "px-3 py-2 text-xs font-semibold uppercase tracking-wider mb-2",
            theme === "dark" ? "text-white/60" : "text-slate-600"
          )}>
            General
          </p>
        )}
        <div className="space-y-0.5">
          <TooltipProvider delayDuration={0}>
            <div className="relative" style={{ overflow: 'visible' }}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full rounded-md transition-all duration-200",
                  theme === "dark" 
                    ? "text-white hover:text-white hover:bg-white/10 active:bg-white/15"
                    : "text-slate-700 hover:text-slate-900 hover:bg-slate-200/50 active:bg-slate-200",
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

