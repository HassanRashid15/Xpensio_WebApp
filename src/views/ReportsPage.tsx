"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  PieChart,
  Calendar,
  Download,
  FileText,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useFeatures } from "@/hooks/useFeatures";

interface DashboardStats {
  totalIncome: number; // Lifetime income
  totalExpense: number; // Lifetime expense
  netBalance: number; // Lifetime net balance
  monthlyIncome: number; // Monthly income
  monthlyExpense: number; // Monthly expense
  monthlySavings: number; // Monthly savings
  incomeBySource: { [key: string]: number };
  expenseByCategory: { [key: string]: number };
  percentageSpent: number;
  savingsRate: number;
  averageMonthlyIncome: number;
  highestIncomeSource: { source: string; amount: number };
  cashFlow: number;
  month: number;
  year: number;
}

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function ReportsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasFeature } = useFeatures();
  const canExportPDFExcel = hasFeature("pdf_excel_export");
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number | null>(new Date().getFullYear());
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchStats();
    }
  }, [isAuthenticated, selectedMonth, selectedYear, showAll]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      let url = "/api/dashboard/stats";
      if (!showAll && selectedMonth && selectedYear) {
        url += `?month=${selectedMonth}&year=${selectedYear}`;
      } else {
        // For "Show All", use current month/year for monthly calculations but show overall stats
        const now = new Date();
        url += `?month=${now.getMonth() + 1}&year=${now.getFullYear()}`;
      }
      const response = await fetch(url);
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

  const getTopCategories = (data: { [key: string]: number }, limit: number = 5) => {
    return Object.entries(data)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit);
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading reports...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No data available</p>
      </div>
    );
  }

  const topIncomeSources = getTopCategories(stats.incomeBySource || {});
  const topExpenseCategories = getTopCategories(stats.expenseByCategory || {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Financial Reports</h1>
          <p className="text-muted-foreground">View detailed analytics and insights</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => window.location.href = '/reports/monthly'}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Monthly Reports
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              try {
                const url = `/api/reports/export?format=csv${
                  !showAll && selectedMonth && selectedYear
                    ? `&month=${selectedMonth}&year=${selectedYear}`
                    : ""
                }`;
                const response = await fetch(url);
                if (response.ok) {
                  const blob = await response.blob();
                  const downloadUrl = window.URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = downloadUrl;
                  a.download = `xpensio-report-${selectedMonth || "all"}-${selectedYear || new Date().getFullYear()}.csv`;
                  document.body.appendChild(a);
                  a.click();
                  window.URL.revokeObjectURL(downloadUrl);
                  document.body.removeChild(a);
                }
              } catch (error) {
                console.error("Export failed:", error);
              }
            }}
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          {canExportPDFExcel && (
            <>
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    const url = `/api/reports/export?format=pdf${
                      !showAll && selectedMonth && selectedYear
                        ? `&month=${selectedMonth}&year=${selectedYear}`
                        : ""
                    }`;
                    const response = await fetch(url);
                    if (response.ok) {
                      const blob = await response.blob();
                      const downloadUrl = window.URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = downloadUrl;
                      a.download = `xpensio-report-${selectedMonth || "all"}-${selectedYear || new Date().getFullYear()}.pdf`;
                      document.body.appendChild(a);
                      a.click();
                      window.URL.revokeObjectURL(downloadUrl);
                      document.body.removeChild(a);
                    } else {
                      const error = await response.json();
                      alert(error.error || "Failed to export PDF");
                    }
                  } catch (error) {
                    console.error("Export failed:", error);
                    alert("Failed to export PDF");
                  }
                }}
              >
                <FileText className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    const url = `/api/reports/export?format=excel${
                      !showAll && selectedMonth && selectedYear
                        ? `&month=${selectedMonth}&year=${selectedYear}`
                        : ""
                    }`;
                    const response = await fetch(url);
                    if (response.ok) {
                      const blob = await response.blob();
                      const downloadUrl = window.URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = downloadUrl;
                      a.download = `xpensio-report-${selectedMonth || "all"}-${selectedYear || new Date().getFullYear()}.xlsx`;
                      document.body.appendChild(a);
                      a.click();
                      window.URL.revokeObjectURL(downloadUrl);
                      document.body.removeChild(a);
                    } else {
                      const error = await response.json();
                      alert(error.error || "Failed to export Excel");
                    }
                  } catch (error) {
                    console.error("Export failed:", error);
                    alert("Failed to export Excel");
                  }
                }}
              >
                <FileText className="h-4 w-4 mr-2" />
                Export Excel
              </Button>
            </>
          )}
          <Button
            variant={showAll ? "default" : "outline"}
            onClick={() => {
              setShowAll(!showAll);
            }}
          >
            {showAll ? "Show Filtered" : "Show All"}
          </Button>
          <Select
            value={selectedMonth?.toString() || ""}
            onValueChange={(value) => setSelectedMonth(parseInt(value))}
            disabled={showAll}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent>
              {monthNames.map((month, index) => (
                <SelectItem key={index} value={(index + 1).toString()}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={selectedYear?.toString() || ""}
            onValueChange={(value) => setSelectedYear(parseInt(value))}
            disabled={showAll}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 50 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(stats.totalIncome)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(stats.totalExpense)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.netBalance >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(stats.netBalance)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Overall</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.savingsRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Of total income</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Income by Source */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Income by Source
            </CardTitle>
            <CardDescription>Top income sources</CardDescription>
          </CardHeader>
          <CardContent>
            {topIncomeSources.length > 0 ? (
              <div className="space-y-4">
                {topIncomeSources.map(([source, amount]) => {
                  const percentage = (amount / stats.totalIncome) * 100;
                  return (
                    <div key={source} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{source}</span>
                        <span className="text-muted-foreground">{formatCurrency(amount)}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {percentage.toFixed(1)}% of total income
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No income data available</p>
            )}
          </CardContent>
        </Card>

        {/* Expenses by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Expenses by Category
            </CardTitle>
            <CardDescription>Top spending categories</CardDescription>
          </CardHeader>
          <CardContent>
            {topExpenseCategories.length > 0 ? (
              <div className="space-y-4">
                {topExpenseCategories.map(([category, amount]) => {
                  const percentage = (amount / stats.totalExpense) * 100;
                  return (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{category}</span>
                        <span className="text-muted-foreground">{formatCurrency(amount)}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-red-500 h-2 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {percentage.toFixed(1)}% of total expenses
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No expense data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Spending Ratio</CardTitle>
            <CardDescription>Percentage of income spent</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats.percentageSpent.toFixed(1)}%
            </div>
            <div className="mt-2 w-full bg-muted rounded-full h-2">
              <div
                className={`h-2 rounded-full ${stats.percentageSpent > 100 ? "bg-red-500" : stats.percentageSpent > 80 ? "bg-orange-500" : "bg-green-500"}`}
                style={{ width: `${Math.min(stats.percentageSpent, 100)}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Average Monthly Income</CardTitle>
            <CardDescription>Based on all transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {formatCurrency(stats.averageMonthlyIncome)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Highest Income Source</CardTitle>
            <CardDescription>Top earning category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.highestIncomeSource?.source || "N/A"}
            </div>
            {stats.highestIncomeSource && (
              <p className="text-sm text-muted-foreground mt-2">
                {formatCurrency(stats.highestIncomeSource.amount || 0)}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Monthly Summary
          </CardTitle>
          <CardDescription>
            {showAll
              ? "All Time Overview"
              : selectedMonth && selectedYear
              ? `${monthNames[selectedMonth - 1]} ${selectedYear}`
              : "Select a period"}
          </CardDescription>
        </CardHeader>
          <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Monthly Income</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(stats.monthlyIncome || 0)}
              </p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Monthly Expenses</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(stats.monthlyExpense || 0)}
              </p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Monthly Savings</p>
              <p className={`text-2xl font-bold ${stats.monthlySavings >= 0 ? "text-green-600" : "text-red-600"}`}>
                {formatCurrency(stats.monthlySavings)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

