# Financial Formulas & CRUD Operations Guide

## Overview
This document outlines all financial formulas implemented in Xpensio and the CRUD operations available for Income and Expenses.

## API Endpoints

### Income CRUD Operations

#### 1. **GET** `/api/income` - List all income
**Query Parameters:**
- `month` (optional) - Filter by month (1-12)
- `year` (optional) - Filter by year
- `category` (optional) - Filter by category/source
- `limit` (optional) - Limit results (default: 50)

**Response:**
```json
{
  "income": [
    {
      "_id": "...",
      "amount": 5000,
      "description": "Salary",
      "category": "Salary",
      "paymentMethod": "Bank Transfer",
      "date": "2025-01-15T00:00:00.000Z"
    }
  ]
}
```

#### 2. **POST** `/api/income` - Create new income
**Body:**
```json
{
  "amount": 5000,
  "description": "Monthly Salary",
  "category": "Salary",
  "paymentMethod": "Bank Transfer",
  "date": "2025-01-15"
}
```

#### 3. **GET** `/api/income/[id]` - Get single income
**Response:**
```json
{
  "income": {
    "_id": "...",
    "amount": 5000,
    "description": "Salary",
    "category": "Salary",
    "paymentMethod": "Bank Transfer",
    "date": "2025-01-15T00:00:00.000Z"
  }
}
```

#### 4. **PUT** `/api/income/[id]` - Update income
**Body:** (all fields optional)
```json
{
  "amount": 5500,
  "description": "Updated Salary",
  "category": "Salary",
  "paymentMethod": "Bank Transfer",
  "date": "2025-01-15"
}
```

#### 5. **DELETE** `/api/income/[id]` - Delete income
**Response:**
```json
{
  "message": "Income deleted successfully"
}
```

### Expense CRUD Operations

#### 1. **GET** `/api/expenses` - List all expenses
**Query Parameters:**
- `month` (optional) - Filter by month (1-12)
- `year` (optional) - Filter by year
- `category` (optional) - Filter by category
- `limit` (optional) - Limit results (default: 50)

**Response:**
```json
{
  "expenses": [
    {
      "_id": "...",
      "amount": 100,
      "description": "Groceries",
      "category": "Food",
      "tags": ["grocery", "essential"],
      "receiptUrl": "https://...",
      "paymentMethod": "Credit Card",
      "date": "2025-01-15T00:00:00.000Z"
    }
  ]
}
```

#### 2. **POST** `/api/expenses` - Create new expense
**Body:**
```json
{
  "amount": 100,
  "description": "Groceries",
  "category": "Food",
  "tags": ["grocery", "essential"],
  "receiptUrl": "https://...",
  "paymentMethod": "Credit Card",
  "date": "2025-01-15"
}
```

#### 3. **GET** `/api/expenses/[id]` - Get single expense
**Response:**
```json
{
  "expense": {
    "_id": "...",
    "amount": 100,
    "description": "Groceries",
    "category": "Food",
    "tags": ["grocery"],
    "receiptUrl": "https://...",
    "paymentMethod": "Credit Card",
    "date": "2025-01-15T00:00:00.000Z"
  }
}
```

#### 4. **PUT** `/api/expenses/[id]` - Update expense
**Body:** (all fields optional)
```json
{
  "amount": 120,
  "description": "Updated Groceries",
  "category": "Food",
  "tags": ["grocery", "essential"],
  "receiptUrl": "https://...",
  "paymentMethod": "Credit Card",
  "date": "2025-01-15"
}
```

#### 5. **DELETE** `/api/expenses/[id]` - Delete expense
**Response:**
```json
{
  "message": "Expense deleted successfully"
}
```

### Dashboard Stats API

#### **GET** `/api/dashboard/stats` - Get all financial calculations
**Query Parameters:**
- `month` (optional) - Target month (1-12, default: current month)
- `year` (optional) - Target year (default: current year)

**Response:**
```json
{
  // Basic Stats
  "totalIncome": 50000,           // Formula 1: Σ(all income amounts)
  "totalExpense": 30000,          // Formula 2: Σ(all expense amounts)
  "netBalance": 20000,            // Formula 3: TotalIncome - TotalExpense
  "monthlyIncome": 5000,           // Formula 4: Σ(income in selected month)
  "monthlyExpense": 3000,          // Formula 5: Σ(expense in selected month)
  "monthlySavings": 2000,          // Formula 6: MonthlyIncome - MonthlyExpense
  
  // Breakdowns
  "incomeBySource": {              // Formula 7: Income by source/category
    "Salary": 40000,
    "Freelance": 10000
  },
  "expenseByCategory": {           // Formula 8: Expense by category
    "Food": 10000,
    "Transport": 5000,
    "Entertainment": 15000
  },
  
  // Trends
  "dailyBalance": [                // Formula 9: Daily balance trend
    { "date": "2025-01-01", "balance": 1000 },
    { "date": "2025-01-02", "balance": 1200 }
  ],
  "monthlyTrend": [                 // Formula 9: Monthly trend (last 12 months)
    {
      "month": 1,
      "year": 2025,
      "income": 5000,
      "expense": 3000,
      "balance": 2000
    }
  ],
  
  // Budgets
  "remainingBudget": [              // Formula 10: Remaining budget
    {
      "category": "Food",
      "monthlyLimit": 1000,
      "currentSpent": 800,
      "remaining": 200,
      "percentage": 80,
      "isOverBudget": false,
      "shouldAlert": true
    }
  ],
  
  // Analytics
  "percentageSpent": 60,            // Formula 11: (TotalExpense / TotalIncome) × 100
  "savingsRate": 40,                // Formula 12: (NetBalance / TotalIncome) × 100
  "averageMonthlyIncome": 4166.67,  // Formula 13: TotalIncome / NumberOfMonths
  "highestIncomeSource": {          // Formula 14: Highest income source
    "source": "Salary",
    "amount": 40000
  },
  "cashFlow": 20000,                // Formula 15: TotalIncome - TotalExpense
  
  // Recent
  "recentTransactions": [...],
  
  // Metadata
  "month": 1,
  "year": 2025,
  "monthsTracked": 12
}
```

## Financial Formulas Implementation

### 1. Total Income
```javascript
TotalIncome = Σ(all income amounts)
```
**API:** Available in `/api/dashboard/stats` as `totalIncome`

### 2. Total Expense
```javascript
TotalExpense = Σ(all expense amounts)
```
**API:** Available in `/api/dashboard/stats` as `totalExpense`

### 3. Net Balance
```javascript
NetBalance = TotalIncome – TotalExpense
```
**API:** Available in `/api/dashboard/stats` as `netBalance`

### 4. Monthly Income
```javascript
MonthlyIncome = Σ(income.amount where date is in selected month)
```
**API:** Available in `/api/dashboard/stats` as `monthlyIncome`

### 5. Monthly Expense
```javascript
MonthlyExpense = Σ(expense.amount where date is in selected month)
```
**API:** Available in `/api/dashboard/stats` as `monthlyExpense`

### 6. Monthly Savings
```javascript
MonthlySavings = MonthlyIncome – MonthlyExpense
```
**API:** Available in `/api/dashboard/stats` as `monthlySavings`

### 7. Income by Source
```javascript
IncomeBySource[source] = Σ(income.amount where income.category == source)
```
**API:** Available in `/api/dashboard/stats` as `incomeBySource` object

### 8. Expense by Category
```javascript
ExpenseByCategory[category] = Σ(expense.amount where expense.category == category)
```
**API:** Available in `/api/dashboard/stats` as `expenseByCategory` object

### 9. Balance Trend
```javascript
DailyBalance = Σ(income up to that day) – Σ(expense up to that day)
MonthlyTrend = Income[month] – Expense[month]
```
**API:** Available in `/api/dashboard/stats` as `dailyBalance` and `monthlyTrend` arrays

### 10. Remaining Budget
```javascript
RemainingBudget = BudgetLimit – MonthlyExpense
```
**API:** Available in `/api/dashboard/stats` as `remainingBudget` array

### 11. Percentage of Income Spent
```javascript
PercentageSpent = (TotalExpense / TotalIncome) × 100
```
**API:** Available in `/api/dashboard/stats` as `percentageSpent`

### 12. Savings Rate
```javascript
SavingsRate = (NetBalance / TotalIncome) × 100
```
**API:** Available in `/api/dashboard/stats` as `savingsRate`

### 13. Average Monthly Income
```javascript
AverageMonthlyIncome = TotalIncome / NumberOfMonths
```
**API:** Available in `/api/dashboard/stats` as `averageMonthlyIncome`

### 14. Highest Income Source
```javascript
max(IncomeBySource values)
```
**API:** Available in `/api/dashboard/stats` as `highestIncomeSource` object

### 15. Cash Flow
```javascript
CashFlow = TotalIncome – TotalExpense
```
**API:** Available in `/api/dashboard/stats` as `cashFlow`

## Usage in Frontend

### Fetching Dashboard Stats
```typescript
const fetchStats = async (month?: number, year?: number) => {
  const params = new URLSearchParams();
  if (month) params.append('month', month.toString());
  if (year) params.append('year', year.toString());
  
  const response = await fetch(`/api/dashboard/stats?${params}`);
  const data = await response.json();
  
  // Access all formulas:
  console.log('Total Income:', data.totalIncome);
  console.log('Monthly Savings:', data.monthlySavings);
  console.log('Savings Rate:', data.savingsRate);
  // ... etc
};
```

### Creating Income
```typescript
const createIncome = async (incomeData) => {
  const response = await fetch('/api/income', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(incomeData),
  });
  return response.json();
};
```

### Creating Expense
```typescript
const createExpense = async (expenseData) => {
  const response = await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(expenseData),
  });
  return response.json();
};
```

### Updating Income/Expense
```typescript
const updateIncome = async (id, updates) => {
  const response = await fetch(`/api/income/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  return response.json();
};
```

### Deleting Income/Expense
```typescript
const deleteIncome = async (id) => {
  const response = await fetch(`/api/income/${id}`, {
    method: 'DELETE',
  });
  return response.json();
};
```

## Integration Points

1. **Dashboard Page** (`/dashboard`) - Display all stats and formulas
2. **Income Page** (`/income`) - CRUD operations for income
3. **Expenses Page** (`/expenses`) - CRUD operations for expenses
4. **Reports Page** (`/reports`) - Detailed analytics and trends
5. **Budgets Page** (`/budgets`) - Budget management with remaining budget calculations







