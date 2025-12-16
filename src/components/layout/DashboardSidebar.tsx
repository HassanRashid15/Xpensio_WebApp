"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Settings,
  Users,
  Car,
  FileText,
  BarChart3,
  Calendar,
  HelpCircle,
  LogOut,
  Menu,
  Smartphone,
  ChevronLeft,
  Wallet,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useSidebar } from "@/contexts/SidebarContext";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useFeatures } from "@/hooks/useFeatures";
import { FEATURES } from "@/lib/features";
import { Lock } from "lucide-react";
import SubscriptionRequestModal from "@/components/SubscriptionRequestModal";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  feature?: string; // Feature key that controls access
}

const navItems: NavItem[] = [
  {
    title: "Expenses",
    href: "/expenses",
    icon: TrendingDown,
    feature: FEATURES.EXPENSE_TRACKING, // Requires subscription
  },
  {
    title: "Income",
    href: "/income",
    icon: TrendingUp,
    feature: FEATURES.INCOME_TRACKING, // Requires subscription
  },
  {
    title: "Budgets",
    href: "/budgets",
    icon: Wallet,
    feature: FEATURES.BASIC_BUDGET, // Requires subscription
  },
  {
    title: "Reports",
    href: "/reports",
    icon: BarChart3,
    feature: FEATURES.BASIC_REPORTS, // Requires subscription
  },
  {
    title: "Monthly Reports",
    href: "/reports/monthly",
    icon: FileText,
    feature: FEATURES.MONTHLY_REPORTS, // Growth plan feature
  },
];

const generalItems: NavItem[] = [
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
  // {
  //   title: "Help",
  //   href: "/help",
  //   icon: HelpCircle,
  // },
  {
    title: "Logout",
    href: "#",
    icon: LogOut,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const { isCollapsed, closeMobileSidebar } = useSidebar();
  const { theme } = useTheme();
  const { hasFeature, getRequiredPlan, planDisplayName, plan } = useFeatures();
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"starter" | "growth" | null>(null);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className={cn(
      "flex flex-col h-full w-full transition-all duration-300 relative",
      theme === "dark" ? "bg-[#0f2e1f]" : "bg-slate-50"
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
          {navItems.map((item) => {
            const Icon = item.icon;
            // Match exact or sub-paths
            const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
            const hasAccess = !item.feature || hasFeature(item.feature);
            const requiredPlan = item.feature ? getRequiredPlan(item.feature) : null;
            
            const linkContent = (
              <div key={item.href} className="relative" style={{ overflow: 'visible' }}>
                <Link
                  href={hasAccess ? item.href : "/pricing"}
                  onClick={(e) => {
                    if (!hasAccess) {
                      e.preventDefault();
                      return;
                    }
                    closeMobileSidebar();
                  }}
                  className={cn(
                    "relative flex items-center text-sm font-medium transition-all duration-200 rounded-md",
                    theme === "dark" 
                      ? "hover:bg-white/15 active:bg-white/20" 
                      : "hover:bg-emerald-50 active:bg-emerald-100",
                    isActive && (theme === "dark" ? "bg-[#4ade80]/20" : "bg-emerald-100"),
                    !hasAccess && "opacity-60 cursor-not-allowed",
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
                  <div className="relative flex-shrink-0">
                    <Icon className={cn(
                      "transition-colors z-10 relative h-5 w-5",
                      isActive 
                        ? (theme === "dark" ? "text-[#4ade80]" : "text-emerald-700")
                        : (theme === "dark" ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-900"),
                      isCollapsed && "mx-auto"
                    )} />
                    {isCollapsed && !hasAccess && (
                      <Lock className={cn(
                        "absolute -top-1 -right-1 h-3 w-3 z-20",
                        theme === "dark" ? "text-yellow-400" : "text-yellow-600"
                      )} />
                    )}
                  </div>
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
                    {!hasAccess && (
                      <Lock className={cn(
                        "h-3.5 w-3.5 z-10 relative flex-shrink-0",
                        theme === "dark" ? "text-yellow-400" : "text-yellow-600"
                      )} />
                    )}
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
                    {!hasAccess && requiredPlan && (
                      <p className="text-xs text-muted-foreground">
                        Requires {requiredPlan === "growth" ? "Growth" : "Starter"} plan
                      </p>
                    )}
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
              </div>
            )}
          </div>
        )}
        {/* {!isCollapsed && (
          <p className={cn(
            "px-3 py-2 text-xs font-semibold uppercase tracking-wider mb-2",
            theme === "dark" ? "text-white/60" : "text-slate-600"
          )}>
            General
          </p>
        )} */}
        <div className="space-y-0.5">
          <TooltipProvider delayDuration={0}>
            {generalItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              const isLogout = item.title === "Logout";
              
              const buttonContent = isLogout ? (
                <Button
                  key={item.title}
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
                  {Icon && <Icon className={cn("h-5 w-5 z-10 relative transition-colors", isCollapsed && "mx-auto")} />}
                  {!isCollapsed && <span className="z-10 relative">{item.title}</span>}
                </Button>
              ) : (
                <div key={item.href} className="relative" style={{ overflow: 'visible' }}>
                  {isActive && (
                    <div 
                      className={cn(
                        "absolute top-0 bottom-0 z-30",
                        theme === "dark" ? "bg-[#4ade80]" : "bg-emerald-600"
                      )}
                      style={{ 
                        left: isCollapsed ? '-12px' : '-16px',
                        border: `5px solid ${theme === "dark" ? "#4ade80" : "#059669"}`,
                        borderRadius: '0 4px 4px 0'
                      }} 
                    />
                  )}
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
                    {Icon && (
                      <Icon className={cn(
                        "h-5 w-5 z-10 relative transition-colors",
                        isActive 
                          ? (theme === "dark" ? "text-[#4ade80]" : "text-emerald-700")
                          : (theme === "dark" ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-900"),
                        isCollapsed && "mx-auto"
                      )} />
                    )}
                    {!isCollapsed && (
                      <span className={cn(
                        "z-10 relative",
                        isActive 
                          ? (theme === "dark" ? "text-[#4ade80] font-semibold" : "text-emerald-700 font-semibold")
                          : (theme === "dark" ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-900")
                      )}>
                        {item.title}
                      </span>
                    )}
                  </Link>
                </div>
              );

              if (isCollapsed) {
                return (
                  <Tooltip key={item.title}>
                    <TooltipTrigger asChild>
                      {buttonContent}
                    </TooltipTrigger>
                    <TooltipContent side="right" className="ml-2">
                      <p>{item.title}</p>
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return buttonContent;
            })}
          </TooltipProvider>
        </div>
      </div>

      {/* Subscription Request Modal */}
      {selectedPlan && (
        <SubscriptionRequestModal
          isOpen={subscriptionModalOpen}
          onClose={() => {
            setSubscriptionModalOpen(false);
            setSelectedPlan(null);
          }}
          plan={{
            name: selectedPlan === "starter" ? "Starter" : "Growth",
            planId: selectedPlan,
            price: selectedPlan === "starter" ? 25 : 50,
          }}
          currentPlan={plan ? {
            planId: plan,
            price: plan === "starter" ? 25 : 50,
          } : null}
          onSuccess={() => {
            setSubscriptionModalOpen(false);
            setSelectedPlan(null);
          }}
        />
      )}
    </div>
  );
}

// Mobile Sidebar (Sheet)
// Export alias for DashboardSidebar
export const DashboardSidebar = AdminSidebar;

export function AdminSidebarMobile() {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { theme } = useTheme();
  const { hasFeature, getRequiredPlan } = useFeatures();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className={cn(
        "w-64 p-0 border-r",
        theme === "dark" ? "bg-[#0f2e1f] border-[#1a3d2a]" : "bg-slate-50 border-slate-200"
      )}>
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
          <SheetDescription>Admin dashboard navigation menu</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-6">
            <div className="flex items-center justify-center flex-shrink-0">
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
            </div>
            <div>
              <h2 className={cn(
                "font-bold text-lg leading-tight",
                theme === "dark" ? "text-white" : "text-slate-900"
              )}>Xpensio</h2>
              <p className={cn(
                "text-xs",
                theme === "dark" ? "text-white/60" : "text-slate-600"
              )}>Admin Panel</p>
            </div>
          </div>

          {/* Main Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
            <div className="px-3 py-2 mb-2">
              <p className={cn(
                "text-xs font-semibold uppercase tracking-wider",
                theme === "dark" ? "text-white" : "text-slate-700"
              )}>MENU</p>
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              // For Dashboard (/admin), only match exactly. For others, match exact or sub-paths
              const isActive = item.href === "/admin" 
                ? pathname === item.href
                : pathname === item.href || pathname?.startsWith(item.href + "/");
              const hasAccess = !item.feature || hasFeature(item.feature);
              const requiredPlan = item.feature ? getRequiredPlan(item.feature) : null;
              
              return (
                <Link
                  key={item.href}
                  href={hasAccess ? item.href : "/pricing"}
                  onClick={(e) => {
                    if (!hasAccess) {
                      e.preventDefault();
                    }
                  }}
                  className={cn(
                    "relative flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all duration-200 rounded-md",
                    theme === "dark" ? "hover:bg-white/10" : "hover:bg-emerald-50",
                    isActive && (theme === "dark" ? "bg-[#4ade80]/20" : "bg-emerald-100"),
                    !hasAccess && "opacity-60 cursor-not-allowed",
                    isActive 
                      ? (theme === "dark" ? "text-[#4ade80]" : "text-emerald-700")
                      : (theme === "dark" ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-900")
                  )}
                >
                  {isActive && (
                    <div className={cn(
                      "absolute -left-3 top-0 bottom-0 w-1 rounded-r",
                      theme === "dark" ? "bg-[#4ade80]" : "bg-emerald-600"
                    )} />
                  )}
                  <Icon className={cn(
                    "h-5 w-5 flex-shrink-0 transition-colors",
                    isActive 
                      ? (theme === "dark" ? "text-[#4ade80]" : "text-emerald-700")
                      : (theme === "dark" ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-900")
                  )} />
                  <span className={cn(
                    "flex-1",
                    isActive && "font-semibold"
                  )}>{item.title}</span>
                  {!hasAccess && (
                    <Lock className={cn(
                      "h-3.5 w-3.5 flex-shrink-0",
                      theme === "dark" ? "text-yellow-400" : "text-yellow-600"
                    )} />
                  )}
                  {item.badge && (
                    <Badge 
                      variant="secondary"
                      className={cn(
                        "text-xs font-semibold px-2 py-0.5 h-5 min-w-[20px] flex items-center justify-center",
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
                </Link>
              );
            })}
          </nav>

          {/* General Section */}
          <div className={cn(
            "px-3 py-4 border-t",
            theme === "dark" ? "border-[#1a3d2a]" : "border-slate-200"
          )}>
            {/* <p className={cn(
              "px-3 py-2 text-xs font-semibold uppercase tracking-wider mb-2",
              theme === "dark" ? "text-white/60" : "text-slate-600"
            )}>
              General
            </p> */}
            <div className="space-y-0.5">
              {generalItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                const isLogout = item.title === "Logout";
                
                if (isLogout) {
                  return (
                    <Button
                      key={item.title}
                      variant="ghost"
                      className={cn(
                        "w-full justify-start transition-all duration-200 gap-3 px-3 py-2.5",
                        theme === "dark" 
                          ? "text-white hover:text-white hover:bg-white/5" 
                          : "text-slate-700 hover:text-slate-900 hover:bg-slate-200/50"
                      )}
                      onClick={handleLogout}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.title}</span>
                    </Button>
                  );
                }
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all duration-200 rounded-md",
                      theme === "dark" ? "hover:bg-white/10" : "hover:bg-emerald-50",
                      isActive && (theme === "dark" ? "bg-[#4ade80]/20" : "bg-emerald-100"),
                      isActive 
                        ? (theme === "dark" ? "text-[#4ade80]" : "text-emerald-700")
                        : (theme === "dark" ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-900")
                    )}
                  >
                    {isActive && (
                      <div className={cn(
                        "absolute -left-3 top-0 bottom-0 w-1",
                        theme === "dark" ? "bg-[#4ade80]" : "bg-emerald-600"
                      )} />
                    )}
                    <Icon className={cn(
                      "h-5 w-5",
                      isActive 
                        ? (theme === "dark" ? "text-[#4ade80]" : "text-emerald-700")
                        : (theme === "dark" ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-900")
                    )} />
                    <span className={cn(
                      isActive && "font-semibold"
                    )}>{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
