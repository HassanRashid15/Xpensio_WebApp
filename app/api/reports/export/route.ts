import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Expense from "@/models/Expense";
import Income from "@/models/Income";
import Budget from "@/models/Budget";
// Dynamic imports for PDF and Excel (to avoid SSR issues)
import { hasFeature } from "@/lib/feature-check";
import { FEATURES } from "@/lib/features";

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "csv";
    const month = searchParams.get("month");
    const year = searchParams.get("year");

    // Check if user has access to PDF/Excel export (Growth plan feature)
    if (format === "pdf" || format === "excel") {
      const hasAccess = await hasFeature(FEATURES.PDF_EXCEL_EXPORT);
      if (!hasAccess) {
        return NextResponse.json(
          { 
            error: "PDF and Excel export are available in the Growth plan. Please upgrade to access this feature.",
            requiresUpgrade: true,
            requiredPlan: "growth"
          },
          { status: 403 }
        );
      }
    }

    if (!["csv", "json", "pdf", "excel"].includes(format)) {
      return NextResponse.json(
        { error: "Invalid format. Use 'csv', 'json', 'pdf', or 'excel'" },
        { status: 400 }
      );
    }

    const now = new Date();
    const targetMonth = month ? parseInt(month) : now.getMonth() + 1;
    const targetYear = year ? parseInt(year) : now.getFullYear();

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    // Fetch data
    const expenses = await Expense.find({
      userId: currentUser.userId,
      date: { $gte: startDate, $lte: endDate },
    }).lean();

    const income = await Income.find({
      userId: currentUser.userId,
      date: { $gte: startDate, $lte: endDate },
    }).lean();

    const budgets = await Budget.find({
      userId: currentUser.userId,
      month: targetMonth,
      year: targetYear,
      isActive: true,
    }).lean();

    // Calculate summary statistics
    const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netBalance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const monthName = monthNames[targetMonth - 1];

    if (format === "csv") {
      // Generate CSV
      let csv = "Type,Date,Amount,Category,Description,Payment Method\n";

      // Add expenses
      expenses.forEach((exp) => {
        csv += `Expense,${new Date(exp.date).toLocaleDateString()},${exp.amount},${exp.category},"${exp.description.replace(/"/g, '""')}",${exp.paymentMethod || "N/A"}\n`;
      });

      // Add income
      income.forEach((inc) => {
        csv += `Income,${new Date(inc.date).toLocaleDateString()},${inc.amount},${inc.category},"${inc.description.replace(/"/g, '""')}",${inc.paymentMethod || "N/A"}\n`;
      });

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="xpensio-report-${targetMonth}-${targetYear}.csv"`,
        },
      });
    } else if (format === "pdf") {
      // Generate PDF using PDFKit
      const PDFDocument = (await import("pdfkit")).default;
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      // Collect PDF data
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));

      // Header
      doc.fontSize(20).text('Xpensio Financial Report', { align: 'center' });
      doc.fontSize(14).text(`${monthName} ${targetYear}`, { align: 'center' });
      doc.moveDown(2);

      // Summary
      doc.fontSize(16).text('Summary', { underline: true });
      doc.fontSize(12);
      doc.text(`Total Income: $${totalIncome.toFixed(2)}`);
      doc.text(`Total Expenses: $${totalExpense.toFixed(2)}`);
      doc.text(`Net Balance: $${netBalance.toFixed(2)}`);
      doc.text(`Savings Rate: ${savingsRate.toFixed(2)}%`);
      doc.moveDown();

      // Expenses
      if (expenses.length > 0) {
        doc.fontSize(16).text('Expenses', { underline: true });
        doc.fontSize(10);
        expenses.forEach((exp) => {
          doc.text(
            `${new Date(exp.date).toLocaleDateString()} - ${exp.category}: $${exp.amount.toFixed(2)} - ${exp.description}`
          );
        });
        doc.moveDown();
      }

      // Income
      if (income.length > 0) {
        doc.fontSize(16).text('Income', { underline: true });
        doc.fontSize(10);
        income.forEach((inc) => {
          doc.text(
            `${new Date(inc.date).toLocaleDateString()} - ${inc.category}: $${inc.amount.toFixed(2)} - ${inc.description}`
          );
        });
        doc.moveDown();
      }

      // Budgets
      if (budgets.length > 0) {
        doc.fontSize(16).text('Budgets', { underline: true });
        doc.fontSize(10);
        budgets.forEach((bud) => {
          const percentage = (bud.currentSpent / bud.monthlyLimit) * 100;
          doc.text(
            `${bud.category}: $${bud.currentSpent.toFixed(2)} / $${bud.monthlyLimit.toFixed(2)} (${percentage.toFixed(1)}%)`
          );
        });
      }

      doc.end();

      // Wait for PDF to finish generating
      await new Promise<void>((resolve) => {
        doc.on('end', resolve);
      });

      const pdfBuffer = Buffer.concat(chunks);

      return new NextResponse(pdfBuffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="xpensio-report-${targetMonth}-${targetYear}.pdf"`,
        },
      });
    } else if (format === "excel") {
      // Generate Excel using ExcelJS
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Financial Report');

      // Summary sheet
      const summarySheet = workbook.addWorksheet('Summary');
      summarySheet.columns = [
        { header: 'Metric', key: 'metric', width: 20 },
        { header: 'Value', key: 'value', width: 20 }
      ];
      summarySheet.addRow({ metric: 'Period', value: `${monthName} ${targetYear}` });
      summarySheet.addRow({ metric: 'Total Income', value: totalIncome.toFixed(2) });
      summarySheet.addRow({ metric: 'Total Expenses', value: totalExpense.toFixed(2) });
      summarySheet.addRow({ metric: 'Net Balance', value: netBalance.toFixed(2) });
      summarySheet.addRow({ metric: 'Savings Rate (%)', value: savingsRate.toFixed(2) });

      // Main data sheet
      worksheet.columns = [
        { header: 'Type', key: 'type', width: 12 },
        { header: 'Date', key: 'date', width: 12 },
        { header: 'Amount', key: 'amount', width: 15 },
        { header: 'Category', key: 'category', width: 20 },
        { header: 'Description', key: 'description', width: 30 },
        { header: 'Payment Method', key: 'paymentMethod', width: 15 }
      ];

      // Add expenses
      expenses.forEach((exp) => {
        worksheet.addRow({
          type: 'Expense',
          date: new Date(exp.date),
          amount: exp.amount,
          category: exp.category,
          description: exp.description,
          paymentMethod: exp.paymentMethod || 'N/A'
        });
      });

      // Add income
      income.forEach((inc) => {
        worksheet.addRow({
          type: 'Income',
          date: new Date(inc.date),
          amount: inc.amount,
          category: inc.category,
          description: inc.description,
          paymentMethod: inc.paymentMethod || 'N/A'
        });
      });

      // Budgets sheet
      if (budgets.length > 0) {
        const budgetSheet = workbook.addWorksheet('Budgets');
        budgetSheet.columns = [
          { header: 'Category', key: 'category', width: 20 },
          { header: 'Monthly Limit', key: 'limit', width: 15 },
          { header: 'Current Spent', key: 'spent', width: 15 },
          { header: 'Remaining', key: 'remaining', width: 15 },
          { header: 'Percentage', key: 'percentage', width: 12 }
        ];
        budgets.forEach((bud) => {
          budgetSheet.addRow({
            category: bud.category,
            limit: bud.monthlyLimit,
            spent: bud.currentSpent,
            remaining: bud.monthlyLimit - bud.currentSpent,
            percentage: ((bud.currentSpent / bud.monthlyLimit) * 100).toFixed(1) + '%'
          });
        });
      }

      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();

      return new NextResponse(buffer, {
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="xpensio-report-${targetMonth}-${targetYear}.xlsx"`,
        },
      });
    } else {
      // Return JSON
      return NextResponse.json({
        expenses,
        income,
        budgets,
        summary: {
          totalIncome,
          totalExpense,
          netBalance,
          savingsRate
        },
        period: {
          month: targetMonth,
          year: targetYear,
        },
      });
    }
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Failed to export report" },
      { status: 500 }
    );
  }
}



