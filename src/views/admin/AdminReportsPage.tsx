"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Calculator,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

interface FinancialReport {
  // Core Formulas
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlySavings: number;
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

export default function AdminReportsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number | null>(new Date().getFullYear());
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    // All authenticated users can access reports
    fetchReport();
  }, [user, router, selectedMonth, selectedYear, showAll]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      let url = "/api/admin/reports";
      if (!showAll && selectedMonth && selectedYear) {
        url += `?month=${selectedMonth}&year=${selectedYear}`;
      }
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setReport(data);
      } else {
        // Fallback: use dashboard stats
        const statsResponse = await fetch("/api/admin/analytics/overview");
        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          // Transform analytics data to report format
          setReport({
            totalIncome: statsData.financial?.totalIncome || 0,
            totalExpense: statsData.financial?.totalExpenses || 0,
            netBalance: statsData.financial?.netBalance || 0,
            monthlyIncome: statsData.financial?.monthlyIncome || 0,
            monthlyExpense: statsData.financial?.monthlyExpenses || 0,
            monthlySavings: (statsData.financial?.monthlyIncome || 0) - (statsData.financial?.monthlyExpenses || 0),
            incomeBySource: {},
            expenseByCategory: {},
            percentageSpent: 0,
            savingsRate: 0,
            averageMonthlyIncome: 0,
            highestIncomeSource: { source: "N/A", amount: 0 },
            cashFlow: statsData.financial?.netBalance || 0,
            month: selectedMonth || new Date().getMonth() + 1,
            year: selectedYear || new Date().getFullYear(),
          });
        }
      }
    } catch (error) {
      console.error("Failed to fetch report:", error);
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
      .slice(0, limit)
      .map(([key, value]) => ({ name: key, value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading financial reports...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No report data available
      </div>
    );
  }

  // Calculate formulas
  const percentageSpent = report.totalIncome > 0 
    ? (report.totalExpense / report.totalIncome) * 100 
    : 0;
  const savingsRate = report.totalIncome > 0 
    ? (report.netBalance / report.totalIncome) * 100 
    : 0;

  const topIncomeSources = getTopCategories(report.incomeBySource);
  const topExpenseCategories = getTopCategories(report.expenseByCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Financial Reports</h1>
          <p className="text-muted-foreground">Comprehensive financial analysis across the platform</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => window.location.href = '/reports/monthly'}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Monthly Reports
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Report Period</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="showAll"
                checked={showAll}
                onChange={(e) => setShowAll(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="showAll">Show All Time</Label>
            </div>
            {!showAll && (
              <>
                <Select
                  value={selectedMonth?.toString() || ""}
                  onValueChange={(value) => setSelectedMonth(parseInt(value))}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select month" />
                  </SelectTrigger>
                  <SelectContent>
                    {monthNames.map((month, index) => (
                      <SelectItem key={index} value={(index + 1).toString()}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  placeholder="Year"
                  value={selectedYear || ""}
                  onChange={(e) => setSelectedYear(e.target.value ? parseInt(e.target.value) : null)}
                  className="w-[120px]"
                />
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Core Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(report.totalIncome)}</div>
            <p className="text-xs text-muted-foreground mt-1">Formula: Σ (all income amounts)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Expense</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(report.totalExpense)}</div>
            <p className="text-xs text-muted-foreground mt-1">Formula: Σ (all expense amounts)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${report.netBalance >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(report.netBalance)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Formula: TotalIncome – TotalExpense</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Cash Flow</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${report.cashFlow >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(report.cashFlow)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Formula: TotalIncome – TotalExpense</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(report.monthlyIncome)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {monthNames[report.month - 1]} {report.year}
            </p>
            <p className="text-xs text-muted-foreground">Formula: Σ (income where date is in selected month)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Monthly Expense</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(report.monthlyExpense)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {monthNames[report.month - 1]} {report.year}
            </p>
            <p className="text-xs text-muted-foreground">Formula: Σ (expense where date is in selected month)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Monthly Savings</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${report.monthlySavings >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(report.monthlySavings)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {monthNames[report.month - 1]} {report.year}
            </p>
            <p className="text-xs text-muted-foreground">Formula: MonthlyIncome – MonthlyExpense</p>
          </CardContent>
        </Card>
      </div>

      {/* Financial Ratios */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Percentage of Income Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{percentageSpent.toFixed(2)}%</div>
            <p className="text-xs text-muted-foreground mt-2">
              Formula: (TotalExpense / TotalIncome) × 100
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${savingsRate >= 0 ? "text-green-600" : "text-red-600"}`}>
              {savingsRate.toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Formula: (NetBalance / TotalIncome) × 100
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Average Monthly Income</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {formatCurrency(report.averageMonthlyIncome || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Formula: TotalIncome / NumberOfMonths
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Income Sources */}
      {topIncomeSources.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Income Sources</CardTitle>
            <CardDescription>Income by Source: Σ (income.amount where income.source == source)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topIncomeSources.map((source, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-xs font-bold text-green-600">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium">{source.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {((source.value / report.totalIncome) * 100).toFixed(1)}% of total
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(source.value)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Expense Categories */}
      {topExpenseCategories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Expense Categories</CardTitle>
            <CardDescription>
              Expense by Category: Σ (expense.amount where expense.category == category)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topExpenseCategories.map((category, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                      <span className="text-xs font-bold text-red-600">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium">{category.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {((category.value / report.totalExpense) * 100).toFixed(1)}% of total
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-red-600">{formatCurrency(category.value)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Highest Income Source */}
      {report.highestIncomeSource && report.highestIncomeSource.amount > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Highest Income Source</CardTitle>
            <CardDescription>max(IncomeBySource values)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{report.highestIncomeSource.source}</p>
                <p className="text-sm text-muted-foreground mt-1">Top earning source</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-green-600">
                  {formatCurrency(report.highestIncomeSource.amount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}



