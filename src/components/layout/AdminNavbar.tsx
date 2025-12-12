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

  return null;
}








