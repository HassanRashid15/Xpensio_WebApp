"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  UserPlus,
  BarChart3,
  Shield,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import type { ChartConfig } from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AnalyticsData {
  users: {
    total: number;
    verified: number;
    admins: number;
    active: number;
    newThisMonth: number;
    newLastMonth: number;
    growthRate: number;
  };
  financial: {
    totalExpenses: number;
    totalIncome: number;
    netBalance: number;
    monthlyExpenses: number;
    monthlyIncome: number;
    monthlyNetBalance: number;
    totalTransactions: number;
    averageTransactionValue: number;
  };
  budgets: {
    totalActive: number;
  };
  categories: {
    topExpenseCategories: Array<{ category: string; total: number; count: number }>;
    topIncomeSources: Array<{ source: string; total: number; count: number }>;
  };
}

interface AdminUser {
  _id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  role: string;
}

const AdminDashboard = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [selectedAdminId, setSelectedAdminId] = useState<string>("all");
  const isSuperAdmin = user?.role === "superadmin";

  useEffect(() => {
    // All authenticated users can access the dashboard
    if (isSuperAdmin) {
      fetchAdmins();
    }
    fetchAnalytics();
  }, [user, router, isSuperAdmin]);

  useEffect(() => {
    // Refetch analytics when admin selection changes (only for superadmin)
    if (isSuperAdmin) {
      fetchAnalytics();
    }
  }, [selectedAdminId, isSuperAdmin]);

  const fetchAdmins = async () => {
    try {
      const response = await fetch("/api/admin/users?role=admin&limit=100", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        // Filter to get only admin and superadmin users
        const adminUsers = data.users.filter(
          (u: AdminUser) => u.role === "admin" || u.role === "superadmin"
        );
        setAdmins(adminUsers);
      }
    } catch (error) {
      console.error("Failed to fetch admins:", error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const url =
        selectedAdminId === "all" || !isSuperAdmin
          ? "/api/admin/analytics/overview"
          : `/api/admin/analytics/overview?userId=${selectedAdminId}`;
      const response = await fetch(url, {
        credentials: "include", // Ensure cookies are sent for authentication
      });
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      } else if (response.status === 403) {
        console.error("Access denied: Admin privileges required");
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <p className="text-muted-foreground">Failed to load analytics</p>
      </div>
    );
  }

  const selectedAdmin = admins.find((admin) => admin._id === selectedAdminId);
  const displayName = selectedAdminId === "all" 
    ? "the platform" 
    : `${selectedAdmin?.firstName} ${selectedAdmin?.lastName}`;

  return (
    <div className="w-full">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2 flex-wrap">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          {isSuperAdmin && (
            <Select value={selectedAdminId} onValueChange={setSelectedAdminId}>
              <SelectTrigger className="w-[250px]">
                <SelectValue placeholder="Select an admin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Admins (Platform View)</SelectItem>
                {admins.map((admin) => (
                  <SelectItem key={admin._id} value={admin._id}>
                    {admin.firstName} {admin.lastName} ({admin.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <p className="text-muted-foreground">
          {selectedAdminId === "all" || !isSuperAdmin
            ? `Welcome back, ${user?.name}! Here's what's happening across the platform.`
            : `Viewing insights for ${displayName}.`}
        </p>
        {/* Account Role Display */}
  
      </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.users.total}</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                {analytics.users.verified} verified • {analytics.users.active} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">New Users This Month</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.users.newThisMonth}</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                {analytics.users.growthRate >= 0 ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                )}
                {Math.abs(analytics.users.growthRate).toFixed(1)}% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Platform Balance</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${
                  analytics.financial.netBalance >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {formatCurrency(analytics.financial.netBalance)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCurrency(analytics.financial.totalIncome)} income -{" "}
                {formatCurrency(analytics.financial.totalExpenses)} expenses
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.financial.totalTransactions}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Avg: {formatCurrency(analytics.financial.averageTransactionValue)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(analytics.financial.monthlyIncome)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(analytics.financial.monthlyExpenses)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Budgets</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.budgets.totalActive}</div>
            </CardContent>
          </Card>
        </div>

        {/* Category Analysis with Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Expense Categories</CardTitle>
              <CardDescription>Most popular spending categories</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  expenses: {
                    label: "Expenses",
                    color: "hsl(var(--destructive))",
                  },
                } satisfies ChartConfig}
                className="min-h-[300px] w-full"
              >
                <BarChart
                  accessibilityLayer
                  data={
                    analytics.categories.topExpenseCategories.length > 0
                      ? analytics.categories.topExpenseCategories.map((cat) => ({
                          category: cat.category,
                          expenses: cat.total,
                          count: cat.count,
                        }))
                      : [{ category: "No Data", expenses: 0 }]
                  }
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="category"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    angle={analytics.categories.topExpenseCategories.length > 0 ? -45 : 0}
                    textAnchor={analytics.categories.topExpenseCategories.length > 0 ? "end" : "middle"}
                    height={analytics.categories.topExpenseCategories.length > 0 ? 80 : 40}
                    className="text-xs"
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    className="text-xs"
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dashed" />}
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar
                    dataKey="expenses"
                    fill="var(--color-expenses)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Income Sources</CardTitle>
              <CardDescription>Most popular income sources</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  income: {
                    label: "Income",
                    color: "hsl(142 76% 36%)",
                  },
                } satisfies ChartConfig}
                className="min-h-[300px] w-full"
              >
                <BarChart
                  accessibilityLayer
                  data={
                    analytics.categories.topIncomeSources.length > 0
                      ? analytics.categories.topIncomeSources.map((src) => ({
                          source: src.source,
                          income: src.total,
                          count: src.count,
                        }))
                      : [{ source: "No Data", income: 0 }]
                  }
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="source"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    angle={analytics.categories.topIncomeSources.length > 0 ? -45 : 0}
                    textAnchor={analytics.categories.topIncomeSources.length > 0 ? "end" : "middle"}
                    height={analytics.categories.topIncomeSources.length > 0 ? 80 : 40}
                    className="text-xs"
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    className="text-xs"
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dashed" />}
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar
                    dataKey="income"
                    fill="var(--color-income)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Demo Charts Section - Always Visible */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Overview</CardTitle>
              <CardDescription>Income vs Expenses over the last 6 months</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  desktop: {
                    label: "Income",
                    color: "hsl(var(--chart-1))",
                  },
                  mobile: {
                    label: "Expenses",
                    color: "hsl(var(--chart-2))",
                  },
                } satisfies ChartConfig}
                className="min-h-[200px] w-full"
              >
                <BarChart
                  accessibilityLayer
                  data={[
                    { month: "January", desktop: 186, mobile: 80 },
                    { month: "February", desktop: 305, mobile: 200 },
                    { month: "March", desktop: 237, mobile: 120 },
                    { month: "April", desktop: 73, mobile: 190 },
                    { month: "May", desktop: 209, mobile: 130 },
                    { month: "June", desktop: 214, mobile: 140 },
                  ]}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
                  <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
              <CardDescription>Platform revenue over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  revenue: {
                    label: "Revenue",
                    color: "hsl(var(--chart-3))",
                  },
                } satisfies ChartConfig}
                className="min-h-[200px] w-full"
              >
                <AreaChart
                  accessibilityLayer
                  data={[
                    { month: "Jan", revenue: 5000 },
                    { month: "Feb", revenue: 7500 },
                    { month: "Mar", revenue: 6200 },
                    { month: "Apr", revenue: 8800 },
                    { month: "May", revenue: 9200 },
                    { month: "Jun", revenue: 10500 },
                  ]}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => `$${value / 1000}k`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    dataKey="revenue"
                    type="natural"
                    fill="var(--color-revenue)"
                    fillOpacity={0.4}
                    stroke="var(--color-revenue)"
                    stackId="a"
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

    </div>
  );
};

export default AdminDashboard;
