"use client";

import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { SidebarProvider, useSidebar } from "@/contexts/SidebarContext";
import { Wallet, ChevronLeft, ChevronRight, Menu } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Settings, User, LogOut, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useFeatures } from "@/hooks/useFeatures";
import SubscriptionLockOverlay from "@/components/SubscriptionLockOverlay";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const { isSubscribed } = useFeatures();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/login");
      return;
    }
    // All authenticated users can access admin routes (per AuthContext: "all users use admin dashboard")
  }, [user, isLoading, router]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const menuItems = [
    {
      label: "Profile",
      href: "/admin/profile",
      icon: User,
    },
  ];

  return (
    <SidebarProvider>
      <AdminLayoutContent user={user} logout={logout} menuItems={menuItems} getInitials={getInitials}>
        {children}
      </AdminLayoutContent>
      {/* Subscription Lock Overlay - Show for admins without subscription */}
      {user && (
        <SubscriptionLockOverlay
          userRole={user.role}
          hasActiveSubscription={isSubscribed}
        />
      )}
    </SidebarProvider>
  );
}

function AdminLayoutContent({
  children,
  user,
  logout,
  menuItems,
  getInitials,
}: {
  children: React.ReactNode;
  user: any;
  logout: () => void;
  menuItems: Array<{ label: string; href: string; icon: React.ComponentType<{ className?: string }> }>;
  getInitials: (name: string) => string;
}) {
  const { isCollapsed, isMobileOpen, toggleSidebar, toggleMobileSidebar, closeMobileSidebar } = useSidebar();

  return (
    <div className="flex h-screen w-full overflow-hidden relative">
      {/* Mobile Overlay Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={closeMobileSidebar}
        />
      )}

      {/* Mobile Sidebar - Slides in from left */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-screen bg-[#0f2e1f] border-r border-[#1a3d2a] transition-transform duration-300 ease-in-out w-64",
          "md:hidden",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <AdminSidebar />
      </aside>

      {/* Desktop Sidebar - Hidden on mobile */}
      <aside
        className={cn(
          "hidden md:flex fixed left-0 top-0 z-10 h-screen bg-[#0f2e1f] transition-all duration-200 ease-linear",
          isCollapsed ? "w-20" : "w-64"
        )}
      >
        <AdminSidebar />
      </aside>

      {/* Main Content */}
      <main
        className={cn(
          "flex-1 flex flex-col min-w-0 transition-all duration-200 ease-linear w-full h-screen bg-background relative z-30 overflow-y-auto",
          "ml-0",
          "md:transition-all md:duration-200 md:ease-linear",
          isCollapsed ? "md:ml-20" : "md:ml-64"
        )}
      >
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 flex-shrink-0 hover:bg-accent md:hidden"
              onClick={toggleMobileSidebar}
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </Button>
            {/* Desktop Toggle Button */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex h-9 w-9 flex-shrink-0 hover:bg-accent"
              onClick={toggleSidebar}
            >
              {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              <span className="sr-only">Toggle Sidebar</span>
            </Button>
            <Link href="/admin" className="flex items-center space-x-2 ml-2 flex-shrink-0">
              <Wallet className="h-5 w-5 text-primary" />
              <span className="text-lg font-bold">Xpensio Admin</span>
            </Link>
          </div>
          <div className="flex items-center gap-4 min-w-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 px-3 gap-2">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  {/* <span className="text-sm font-medium hidden lg:inline-block truncate max-w-[120px]">
                    {user.name.split(" ")[0]}
                  </span> */}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex items-center justify-start gap-2 p-2">
                  
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    <Badge
  variant={user.role === "superadmin" ? "default" : "default"}
  className={
    `w-[70%] items-center justify-center ` +
    (user.role === "superadmin"
      ? "bg-purple-600 hover:bg-purple-700 text-white "
      : "")
  }
>
  {user.role === "superadmin" ? (
    <>
      <Shield className="h-3 w-3 mr-1" />
      Super Admin
    </>
  ) : user.role === "admin" ? (
    <>
      <Shield className="h-3 w-3 mr-1" />
      Admin
    </>
  ) : (
    "User"
  )}
</Badge>


                  </div>
                </div>
                <DropdownMenuSeparator />
                {/* Account Role Display */}
                {/* <div className="px-2 py-1.5">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Account Role</span>
                  </div>
                  <Badge
                    variant={user.role === "superadmin" ? "default" : "default"}
                    className={
                      user.role === "superadmin"
                        ? "bg-purple-600 hover:bg-purple-700 text-white"
                        : ""
                    }
                  >
                    {user.role === "superadmin" ? (
                      <>
                        <Shield className="h-3 w-3 mr-1" />
                        Super Admin
                      </>
                    ) : user.role === "admin" ? (
                      <>
                        <Shield className="h-3 w-3 mr-1" />
                        Admin
                      </>
                    ) : (
                      "User"
                    )}
                  </Badge>
                </div> */}
                <DropdownMenuSeparator />
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link href={item.href} className="cursor-pointer">
                        <Icon className="mr-2 h-4 w-4" />
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={() => logout()}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 md:p-6 min-w-0 overflow-x-hidden">
          {children}
        </div>
      </main>
    </div>
  );
}




