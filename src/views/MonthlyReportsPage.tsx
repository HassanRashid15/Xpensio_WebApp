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
import { FileText, Download, Mail, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { PremiumFeature } from "@/components/PremiumFeature";
import { useFeatures } from "@/hooks/useFeatures";
import { FEATURES } from "@/lib/features";

interface MonthlyReport {
  _id: string;
  month: number;
  year: number;
  reportData: {
    totalIncome: number;
    totalExpense: number;
    netBalance: number;
    savingsRate: number;
    topExpenseCategories: Array<{ category: string; amount: number }>;
    topIncomeSources: Array<{ source: string; amount: number }>;
    budgetStatus: Array<{
      category: string;
      limit: number;
      spent: number;
      percentage: number;
    }>;
  };
  sentAt?: string;
  createdAt: string;
}

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function MonthlyReportsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { hasFeature } = useFeatures();
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [report, setReport] = useState<MonthlyReport | null>(null);

  // Check if user has access to monthly reports
  if (!hasFeature(FEATURES.MONTHLY_REPORTS)) {
    return (
      <PremiumFeature feature={FEATURES.MONTHLY_REPORTS}>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Monthly Reports</h1>
              <p className="text-muted-foreground">
                Generate and view automated monthly financial reports
              </p>
            </div>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Generate Report</CardTitle>
              <CardDescription>Select a month and year to generate a report</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Month</label>
                  <Select value={selectedMonth.toString()} disabled>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </Select>
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Year</label>
                  <Select value={selectedYear.toString()} disabled>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </Select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button disabled>
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
                <Button variant="outline" disabled>
                  <Mail className="h-4 w-4 mr-2" />
                  Generate & Email
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </PremiumFeature>
    );
  }

  const handleGenerate = async (sendEmail: boolean = false) => {
    try {
      setLoading(true);
      const response = await fetch("/api/reports/monthly/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: selectedMonth,
          year: selectedYear,
          sendEmail,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setReport(data.report);
        toast({
          title: "Report Generated",
          description: sendEmail
            ? "Monthly report has been generated and sent to your email."
            : "Monthly report has been generated successfully.",
        });
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to generate report",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate report",
        variant: "destructive",
      });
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Monthly Reports</h1>
          <p className="text-muted-foreground">
            Generate and view automated monthly financial reports
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generate Report</CardTitle>
          <CardDescription>Select a month and year to generate a report</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Month</label>
              <Select
                value={selectedMonth.toString()}
                onValueChange={(value) => setSelectedMonth(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {monthNames.map((month, idx) => (
                    <SelectItem key={idx} value={(idx + 1).toString()}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Year</label>
              <Select
                value={selectedYear.toString()}
                onValueChange={(value) => setSelectedYear(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(
                    (year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleGenerate(false)} disabled={loading}>
              <FileText className="h-4 w-4 mr-2" />
              {loading ? "Generating..." : "Generate Report"}
            </Button>
            <Button
              variant="outline"
              onClick={() => handleGenerate(true)}
              disabled={loading}
            >
              <Mail className="h-4 w-4 mr-2" />
              Generate & Email
            </Button>
          </div>
        </CardContent>
      </Card>

      {report && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>
                  Report - {monthNames[report.month - 1]} {report.year}
                </CardTitle>
                <CardDescription>
                  Generated {new Date(report.createdAt).toLocaleDateString()}
                  {report.sentAt && ` • Sent ${new Date(report.sentAt).toLocaleDateString()}`}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Income</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(report.reportData.totalIncome)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(report.reportData.totalExpense)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Net Balance</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(report.reportData.netBalance)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Savings Rate</p>
                <p className="text-2xl font-bold">
                  {report.reportData.savingsRate.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Top Expense Categories</h3>
                <div className="space-y-2">
                  {report.reportData.topExpenseCategories.map((cat, idx) => (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-sm">{cat.category}</span>
                      <span className="font-semibold">{formatCurrency(cat.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Top Income Sources</h3>
                <div className="space-y-2">
                  {report.reportData.topIncomeSources.map((src, idx) => (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-sm">{src.source}</span>
                      <span className="font-semibold">{formatCurrency(src.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {report.reportData.budgetStatus.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Budget Status</h3>
                <div className="space-y-2">
                  {report.reportData.budgetStatus.map((budget, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{budget.category}</span>
                        <span>
                          {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)} (
                          {budget.percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            budget.percentage > 100
                              ? "bg-red-500"
                              : budget.percentage > 80
                              ? "bg-yellow-500"
                              : "bg-green-500"
                          }`}
                          style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}



