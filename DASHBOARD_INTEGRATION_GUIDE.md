# Dashboard Integration Guide - Financial Formulas & CRUD Operations

## Overview
This guide explains how all 15 financial formulas are integrated into the dashboard and how to use CRUD operations in the Expenses and Income pages.

## ✅ What's Been Implemented

### 1. **Dashboard Stats API** (`/api/dashboard/stats`)
All 15 formulas are calculated and returned in a single API call:

```typescript
GET /api/dashboard/stats?month=1&year=2025

Response:
{
  // Basic Stats (Formulas 1-6)
  totalIncome: 50000,           // Formula 1
  totalExpense: 30000,          // Formula 2
  netBalance: 20000,            // Formula 3
  monthlyIncome: 5000,          // Formula 4
  monthlyExpense: 3000,          // Formula 5
  monthlySavings: 2000,          // Formula 6
  
  // Breakdowns (Formulas 7-8)
  incomeBySource: {...},         // Formula 7
  expenseByCategory: {...},      // Formula 8
  
  // Trends (Formula 9)
  dailyBalance: [...],          // Daily balance trend
  monthlyTrend: [...],          // Monthly trend (12 months)
  
  // Budgets (Formula 10)
  remainingBudget: [...],       // Remaining budget per category
  
  // Analytics (Formulas 11-15)
  percentageSpent: 60,          // Formula 11
  savingsRate: 40,              // Formula 12
  averageMonthlyIncome: 4166.67, // Formula 13
  highestIncomeSource: {...},    // Formula 14
  cashFlow: 20000,              // Formula 15
  
  // Additional
  recentTransactions: [...],
  month: 1,
  year: 2025,
  monthsTracked: 12
}
```

### 2. **CRUD Operations**

#### Expenses CRUD (`/api/expenses`)
- ✅ **CREATE**: `POST /api/expenses`
- ✅ **READ**: `GET /api/expenses` (with filters: month, year, category)
- ✅ **UPDATE**: `PUT /api/expenses/[id]`
- ✅ **DELETE**: `DELETE /api/expenses/[id]`

#### Income CRUD (`/api/income`)
- ✅ **CREATE**: `POST /api/income`
- ✅ **READ**: `GET /api/income` (with filters: month, year, category)
- ✅ **UPDATE**: `PUT /api/income/[id]`
- ✅ **DELETE**: `DELETE /api/income/[id]`

### 3. **Frontend Pages**

#### Dashboard Page (`/dashboard`)
- Displays all key financial metrics
- Shows monthly income, expenses, savings
- Displays budget status
- Shows recent transactions
- All formulas are calculated automatically

#### Expenses Page (`/expenses`)
- Full CRUD interface for expenses
- Add, Edit, Delete expenses
- Filter by month/year
- View monthly summary
- Table view of all expenses

#### Income Page (`/income`)
- Full CRUD interface for income
- Add, Edit, Delete income entries
- Filter by month/year
- View monthly summary
- Table view of all income

## How to Use in Dashboard Tabs

### Accessing Formulas in Any Component

```typescript
// In any dashboard page component
const fetchDashboardStats = async (month?: number, year?: number) => {
  const params = new URLSearchParams();
  if (month) params.append('month', month.toString());
  if (year) params.append('year', year.toString());
  
  const response = await fetch(`/api/dashboard/stats?${params}`);
  const data = await response.json();
  
  // Access any formula:
  const totalIncome = data.totalIncome;              // Formula 1
  const totalExpense = data.totalExpense;             // Formula 2
  const netBalance = data.netBalance;                 // Formula 3
  const monthlyIncome = data.monthlyIncome;           // Formula 4
  const monthlyExpense = data.monthlyExpense;         // Formula 5
  const monthlySavings = data.monthlySavings;         // Formula 6
  const incomeBySource = data.incomeBySource;          // Formula 7
  const expenseByCategory = data.expenseByCategory;   // Formula 8
  const dailyBalance = data.dailyBalance;             // Formula 9
  const monthlyTrend = data.monthlyTrend;             // Formula 9
  const remainingBudget = data.remainingBudget;       // Formula 10
  const percentageSpent = data.percentageSpent;      // Formula 11
  const savingsRate = data.savingsRate;               // Formula 12
  const avgMonthlyIncome = data.averageMonthlyIncome; // Formula 13
  const highestSource = data.highestIncomeSource;     // Formula 14
  const cashFlow = data.cashFlow;                     // Formula 15
};
```

### Example: Using Formulas in Reports Page

```typescript
"use client";

import { useState, useEffect } from "react";

export default function ReportsPage() {
  const [stats, setStats] = useState(null);
  
  useEffect(() => {
    fetchStats();
  }, []);
  
  const fetchStats = async () => {
    const response = await fetch('/api/dashboard/stats');
    const data = await response.json();
    setStats(data);
  };
  
  if (!stats) return <div>Loading...</div>;
  
  return (
    <div>
      <h1>Financial Reports</h1>
      
      {/* Formula 11: Percentage of Income Spent */}
      <div>
        <h2>Spending Ratio</h2>
        <p>{stats.percentageSpent.toFixed(1)}% of income spent</p>
      </div>
      
      {/* Formula 12: Savings Rate */}
      <div>
        <h2>Savings Rate</h2>
        <p>{stats.savingsRate.toFixed(1)}% savings rate</p>
      </div>
      
      {/* Formula 13: Average Monthly Income */}
      <div>
        <h2>Average Monthly Income</h2>
        <p>${stats.averageMonthlyIncome.toFixed(2)}</p>
      </div>
      
      {/* Formula 14: Highest Income Source */}
      <div>
        <h2>Top Income Source</h2>
        <p>{stats.highestIncomeSource.source}: ${stats.highestIncomeSource.amount}</p>
      </div>
      
      {/* Formula 15: Cash Flow */}
      <div>
        <h2>Cash Flow</h2>
        <p>${stats.cashFlow}</p>
      </div>
      
      {/* Formula 7: Income by Source Chart */}
      <div>
        <h2>Income by Source</h2>
        {Object.entries(stats.incomeBySource).map(([source, amount]) => (
          <div key={source}>
            {source}: ${amount}
          </div>
        ))}
      </div>
      
      {/* Formula 8: Expense by Category Chart */}
      <div>
        <h2>Expense by Category</h2>
        {Object.entries(stats.expenseByCategory).map(([category, amount]) => (
          <div key={category}>
            {category}: ${amount}
          </div>
        ))}
      </div>
      
      {/* Formula 9: Monthly Trend Chart */}
      <div>
        <h2>12-Month Trend</h2>
        {stats.monthlyTrend.map((month, index) => (
          <div key={index}>
            {month.month}/{month.year}: Income ${month.income} - Expense ${month.expense} = Balance ${month.balance}
          </div>
        ))}
      </div>
    </div>
  );
}
```

## CRUD Operations Usage Examples

### Creating an Expense

```typescript
const createExpense = async () => {
  const response = await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: 100.50,
      description: "Groceries",
      category: "Food",
      tags: ["grocery", "essential"],
      paymentMethod: "Credit Card",
      date: "2025-01-15"
    }),
  });
  
  const data = await response.json();
  // Refresh expenses list
  fetchExpenses();
};
```

### Updating an Expense

```typescript
const updateExpense = async (id: string, updates: Partial<Expense>) => {
  const response = await fetch(`/api/expenses/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  
  const data = await response.json();
  // Refresh expenses list
  fetchExpenses();
};
```

### Deleting an Expense

```typescript
const deleteExpense = async (id: string) => {
  const response = await fetch(`/api/expenses/${id}`, {
    method: 'DELETE',
  });
  
  // Refresh expenses list
  fetchExpenses();
};
```

### Filtering Expenses

```typescript
// Get expenses for specific month
const expenses = await fetch('/api/expenses?month=1&year=2025');

// Get expenses by category
const foodExpenses = await fetch('/api/expenses?category=Food');

// Get expenses with limit
const recentExpenses = await fetch('/api/expenses?limit=10');
```

## Formula Calculations Explained

### Lifetime vs Monthly Calculations

- **Lifetime Formulas** (use all data):
  - Total Income (Formula 1)
  - Total Expense (Formula 2)
  - Net Balance (Formula 3)
  - Income by Source (Formula 7)
  - Expense by Category (Formula 8)
  - Percentage Spent (Formula 11)
  - Savings Rate (Formula 12)
  - Average Monthly Income (Formula 13)
  - Highest Income Source (Formula 14)
  - Cash Flow (Formula 15)

- **Monthly Formulas** (use selected month):
  - Monthly Income (Formula 4)
  - Monthly Expense (Formula 5)
  - Monthly Savings (Formula 6)
  - Remaining Budget (Formula 10)

- **Trend Formulas** (use time series):
  - Daily Balance (Formula 9)
  - Monthly Trend (Formula 9)

## Integration Checklist

✅ Dashboard page displays key metrics
✅ Expenses page has full CRUD operations
✅ Income page has full CRUD operations
✅ All formulas calculated in stats API
✅ Monthly/Yearly filtering works
✅ Category filtering works
✅ Data updates automatically after CRUD operations

## Next Steps

1. **Reports Page** - Use formulas 9, 11-15 for detailed analytics
2. **Charts** - Visualize trends and breakdowns using formulas 7-9
3. **Budget Page** - Use formula 10 (remaining budget) for budget management
4. **Export** - Add export functionality using calculated data







