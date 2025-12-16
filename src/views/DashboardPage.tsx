"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  Calendar,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useFeatures } from "@/hooks/useFeatures";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

interface DashboardStats {
  // Basic Stats
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlySavings: number;
  
  // Breakdowns
  incomeBySource: { [key: string]: number };
  expenseByCategory: { [key: string]: number };
  
  // Trends
  dailyBalance: Array<{ date: string; balance: number }>;
  monthlyTrend: Array<{
    month: number;
    year: number;
    income: number;
    expense: number;
    balance: number;
  }>;
  
  // Budgets
  remainingBudget: Array<{
    category: string;
    monthlyLimit: number;
    currentSpent: number;
    remaining: number;
    percentage: number;
    isOverBudget: boolean;
    shouldAlert: boolean;
  }>;
  
  // Analytics
  percentageSpent: number;
  savingsRate: number;
  averageMonthlyIncome: number;
  highestIncomeSource: {
    source: string;
    amount: number;
  };
  cashFlow: number;
  
  // Advanced Analytics (Growth Plan)
  categoryTrends?: { [category: string]: Array<{ month: number; year: number; amount: number }> };
  financialHealthScore?: number;
  topSpendingCategories?: Array<{ category: string; amount: number; percentage: number }>;
  incomeExpenseRatio?: number;
  projectedMonthlySavings?: number;
  
  // Recent
  recentTransactions: Array<{
    _id: string;
    type: "expense" | "income";
    amount: number;
    description: string;
    category: string;
    date: string;
  }>;
  
  // Metadata
  month: number;
  year: number;
  monthsTracked: number;
}

const DashboardPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { hasFeature } = useFeatures();
  const canViewCharts = hasFeature("visual_charts");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchStats();
    }
  }, [isAuthenticated, selectedMonth, selectedYear]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/dashboard/stats?month=${selectedMonth}&year=${selectedYear}`
      );
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">
              Overview of your financial activity
            </p>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-2 rounded-md border border-border bg-background"
            >
              {monthNames.map((month, index) => (
                <option key={index} value={index + 1}>
                  {month}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-3 py-2 rounded-md border border-border bg-background"
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats ? formatCurrency(stats.monthlyIncome) : "$0.00"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Total: {stats ? formatCurrency(stats.totalIncome) : "$0.00"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats ? formatCurrency(stats.monthlyExpense) : "$0.00"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Total: {stats ? formatCurrency(stats.totalExpense) : "$0.00"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Savings</CardTitle>
              <Wallet className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stats && stats.monthlySavings >= 0 ? "text-green-600" : "text-red-600"}`}>
                {stats ? formatCurrency(stats.monthlySavings) : "$0.00"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Net Balance: {stats ? formatCurrency(stats.netBalance) : "$0.00"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats ? `${stats.savingsRate.toFixed(1)}%` : "0%"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats && stats.remainingBudget ? stats.remainingBudget.length : 0} Active Budgets
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Budget Status */}
          <Card>
            <CardHeader>
              <CardTitle>Budget Status</CardTitle>
              <CardDescription>Current spending vs. budget limits</CardDescription>
            </CardHeader>
            <CardContent>
              {stats && stats.remainingBudget && stats.remainingBudget.length > 0 ? (
                <div className="space-y-4">
                  {stats.remainingBudget.map((budget, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{budget.category}</span>
                        <span className={`text-sm font-semibold ${budget.isOverBudget ? "text-red-600" : ""}`}>
                          {formatCurrency(budget.currentSpent)} / {formatCurrency(budget.monthlyLimit)}
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            budget.isOverBudget
                              ? "bg-red-500"
                              : budget.shouldAlert
                              ? "bg-yellow-500"
                              : "bg-primary"
                          }`}
                          style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                        ></div>
                      </div>
                      {budget.shouldAlert && (
                        <div className="flex items-center gap-1 text-xs text-yellow-600">
                          <AlertCircle className="h-3 w-3" />
                          {budget.isOverBudget ? "Over budget!" : "Approaching limit"}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No budgets set for this month</p>
                  <Link href="/budgets">
                    <Button variant="outline" size="sm" className="mt-4">
                      Create Budget
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Visual Charts - Growth Plan Feature */}
        {canViewCharts && stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Expense Categories Chart */}
            {stats.expenseByCategory && Object.keys(stats.expenseByCategory).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Expense by Category</CardTitle>
                  <CardDescription>Monthly spending breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      category: { label: "Category" },
                      amount: { label: "Amount", color: "hsl(var(--chart-1))" },
                    }}
                    className="h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={Object.entries(stats.expenseByCategory).map(([category, amount]) => ({ category, amount }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="amount" fill="hsl(var(--chart-1))" />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            )}

            {/* Income Sources Chart */}
            {stats.incomeBySource && Object.keys(stats.incomeBySource).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Income by Source</CardTitle>
                  <CardDescription>Monthly income breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      source: { label: "Source" },
                      amount: { label: "Amount", color: "hsl(var(--chart-2))" },
                    }}
                    className="h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={Object.entries(stats.incomeBySource).map(([source, amount]) => ({ source, amount }))}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ source, percent }) => `${source} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="amount"
                        >
                          {Object.entries(stats.incomeBySource).map((_, index) => (
                            <Cell key={`cell-${index}`} fill={`hsl(${index * 60}, 70%, 50%)`} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            )}

            {/* Monthly Trend Chart */}
            {stats.monthlyTrend && stats.monthlyTrend.length > 0 && (
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Monthly Trend</CardTitle>
                  <CardDescription>Income vs Expenses over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      month: { label: "Month" },
                      income: { label: "Income", color: "hsl(var(--chart-2))" },
                      expense: { label: "Expense", color: "hsl(var(--chart-1))" },
                      balance: { label: "Balance", color: "hsl(var(--chart-3))" },
                    }}
                    className="h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={stats.monthlyTrend.map(t => ({
                        month: `${t.month}/${t.year}`,
                        income: t.income,
                        expense: t.expense,
                        balance: t.balance
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line type="monotone" dataKey="income" stroke="hsl(var(--chart-2))" strokeWidth={2} />
                        <Line type="monotone" dataKey="expense" stroke="hsl(var(--chart-1))" strokeWidth={2} />
                        <Line type="monotone" dataKey="balance" stroke="hsl(var(--chart-3))" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>Your latest financial activity</CardDescription>
                </div>
                <Link href="/expenses">
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {stats && stats.recentTransactions.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentTransactions.map((transaction) => (
                    <div
                      key={transaction._id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-full ${
                            transaction.type === "income"
                              ? "bg-green-100 text-green-600"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {transaction.type === "income" ? (
                            <ArrowUpRight className="h-4 w-4" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{transaction.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {transaction.category} • {formatDate(transaction.date)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-semibold ${
                            transaction.type === "income" ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {transaction.type === "income" ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No transactions yet</p>
                  <Link href="/expenses">
                    <Button variant="outline" size="sm" className="mt-4">
                      Add Expense
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Advanced Analytics - Growth Plan Feature */}
        {canViewCharts && stats && stats.financialHealthScore !== undefined && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Financial Health Score */}
            <Card>
              <CardHeader>
                <CardTitle>Financial Health Score</CardTitle>
                <CardDescription>Your overall financial wellness</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center">
                  <div className="relative w-32 h-32">
                    <svg className="transform -rotate-90 w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        className="text-muted"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 56}`}
                        strokeDashoffset={`${2 * Math.PI * 56 * (1 - (stats.financialHealthScore || 0) / 100)}`}
                        className={`${
                          (stats.financialHealthScore || 0) >= 80
                            ? "text-green-500"
                            : (stats.financialHealthScore || 0) >= 60
                            ? "text-yellow-500"
                            : "text-red-500"
                        }`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold">
                        {stats.financialHealthScore || 0}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-center text-sm text-muted-foreground mt-4">
                  {stats.financialHealthScore >= 80
                    ? "Excellent financial health"
                    : stats.financialHealthScore >= 60
                    ? "Good financial health"
                    : "Needs improvement"}
                </p>
              </CardContent>
            </Card>

            {/* Top Spending Categories */}
            {stats.topSpendingCategories && stats.topSpendingCategories.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Top Spending Categories</CardTitle>
                  <CardDescription>Where your money goes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stats.topSpendingCategories.map((cat, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{cat.category}</span>
                          <span className="text-muted-foreground">
                            {formatCurrency(cat.amount)} ({cat.percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${cat.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Income vs Expense Ratio */}
            {stats.incomeExpenseRatio !== undefined && (
              <Card>
                <CardHeader>
                  <CardTitle>Income vs Expense Ratio</CardTitle>
                  <CardDescription>Financial efficiency metric</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-4xl font-bold mb-2">
                      {stats.incomeExpenseRatio.toFixed(2)}:1
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {stats.incomeExpenseRatio >= 1.5
                        ? "Excellent - You're saving well"
                        : stats.incomeExpenseRatio >= 1.2
                        ? "Good - Healthy ratio"
                        : stats.incomeExpenseRatio >= 1.0
                        ? "Breaking even"
                        : "Spending exceeds income"}
                    </p>
                    {stats.projectedMonthlySavings !== undefined && (
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-xs text-muted-foreground">Projected Monthly Savings</p>
                        <p className="text-lg font-semibold mt-1">
                          {formatCurrency(stats.projectedMonthlySavings)}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href="/expenses?action=add">
                <Button variant="outline" className="w-full">
                  <Receipt className="h-4 w-4 mr-2" />
                  Add Expense
                </Button>
              </Link>
              <Link href="/income?action=add">
                <Button variant="outline" className="w-full">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Add Income
                </Button>
              </Link>
              <Link href="/budgets?action=add">
                <Button variant="outline" className="w-full">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Set Budget
                </Button>
              </Link>
              <Link href="/reports">
                <Button variant="outline" className="w-full">
                  <Calendar className="h-4 w-4 mr-2" />
                  View Reports
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;


