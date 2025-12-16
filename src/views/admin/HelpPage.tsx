"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  HelpCircle,
  ArrowLeft,
  Search,
  BookOpen,
  User,
  Settings,
  BarChart3,
  Wallet,
  TrendingUp,
  TrendingDown,
  FileText,
  Shield,
  Mail,
  Phone,
  MessageCircle,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface HelpSection {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  articles: {
    id: string;
  title: string;
  content: string;
  }[];
}

const helpSections: HelpSection[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    icon: BookOpen,
    description: "Learn the basics of using Xpensio",
    articles: [
      {
        id: "1",
        title: "Welcome to Xpensio",
        content: "Xpensio is a comprehensive expense management platform designed to help you track, manage, and analyze your financial data efficiently. This guide will help you get started with the platform.",
      },
      {
        id: "2",
        title: "Creating Your First Expense",
        content: "To create your first expense, navigate to the Expenses section from the sidebar. Click the 'Add Expense' button, fill in the required details including amount, category, date, and description. You can also attach receipts for record-keeping.",
      },
      {
        id: "3",
        title: "Setting Up Your Profile",
        content: "Go to Settings to update your profile information, change your password, set your preferences, and configure notification settings. Make sure to verify your email address for account security.",
      },
    ],
  },
  {
    id: "account-management",
    title: "Account Management",
    icon: User,
    description: "Manage your account settings and preferences",
    articles: [
      {
        id: "4",
        title: "How to Update Your Profile",
        content: "Navigate to Settings > Profile to update your personal information, including your name, email address, and profile picture. Changes are saved automatically.",
      },
      {
        id: "5",
        title: "Changing Your Password",
        content: "To change your password, go to Settings > Security. Enter your current password and your new password (must be at least 8 characters). Click 'Update Password' to save changes.",
      },
      {
        id: "6",
        title: "Two-Factor Authentication",
        content: "Enable two-factor authentication (2FA) for enhanced security. Go to Settings > Security and follow the setup instructions. You'll need an authenticator app like Google Authenticator or Authy.",
      },
    ],
  },
  {
    id: "expenses",
    title: "Expenses",
    icon: TrendingDown,
    description: "Track and manage your expenses",
    articles: [
      {
        id: "7",
        title: "Adding an Expense",
        content: "Click the 'Add Expense' button in the Expenses section. Fill in the amount, select a category, choose a date, and add a description. You can also upload a receipt image. Click 'Save' to record the expense.",
      },
      {
        id: "8",
        title: "Categorizing Expenses",
        content: "Organize your expenses by categories such as Food, Transportation, Utilities, Entertainment, etc. You can create custom categories in Settings. Proper categorization helps with better financial analysis.",
      },
      {
        id: "9",
        title: "Editing or Deleting Expenses",
        content: "To edit an expense, click on it from the expenses list and select 'Edit'. Make your changes and save. To delete, click the delete icon and confirm. Note: Deleted expenses cannot be recovered.",
      },
    ],
  },
  {
    id: "income",
    title: "Income",
    icon: TrendingUp,
    description: "Record and track your income sources",
    articles: [
      {
        id: "10",
        title: "Adding Income",
        content: "Navigate to the Income section and click 'Add Income'. Enter the amount, select the income source (Salary, Freelance, Investment, etc.), add the date and any notes. Click 'Save' to record.",
      },
      {
        id: "11",
        title: "Income Sources",
        content: "You can track multiple income sources including salary, freelance work, investments, rental income, and more. Create custom income sources in Settings to better organize your financial data.",
      },
    ],
  },
  {
    id: "budgets",
    title: "Budgets",
    icon: Wallet,
    description: "Create and manage your budgets",
    articles: [
      {
        id: "12",
        title: "Creating a Budget",
        content: "Go to the Budgets section and click 'Create Budget'. Set a budget amount, select a category or create an overall budget, choose the time period (monthly, weekly, yearly), and set alerts for when you're approaching your limit.",
      },
      {
        id: "13",
        title: "Budget Tracking",
        content: "View your budget progress in real-time. The dashboard shows how much you've spent versus your budget limit. You'll receive notifications when you're close to or exceed your budget.",
      },
      {
        id: "14",
        title: "Adjusting Budgets",
        content: "You can edit or delete budgets at any time. Click on a budget to modify its amount or time period. Historical budget data is preserved for reporting purposes.",
      },
    ],
  },
  {
    id: "reports",
    title: "Reports & Analytics",
    icon: BarChart3,
    description: "Analyze your financial data",
    articles: [
      {
        id: "15",
        title: "Viewing Reports",
        content: "Access the Reports section to view comprehensive financial reports. You can filter by date range, category, and type. Reports include expense summaries, income analysis, and budget comparisons.",
      },
      {
        id: "16",
        title: "Exporting Reports",
        content: "Export your reports in various formats including PDF, Excel, and CSV. Click the 'Export' button on any report page, select your preferred format, and download. This is useful for tax preparation and financial planning.",
      },
      {
        id: "17",
        title: "Understanding Analytics",
        content: "The Analytics dashboard provides visual insights into your spending patterns, income trends, and budget performance. Use charts and graphs to identify areas where you can save money.",
      },
    ],
  },
  {
    id: "admin-features",
    title: "Admin Features",
    icon: Shield,
    description: "Administrative tools and features",
    articles: [
      {
        id: "18",
        title: "User Management",
        content: "As an admin, you can view all users, manage their accounts, reset passwords, and assign roles. Navigate to Users section to access user management features.",
      },
      {
        id: "19",
        title: "Approval Workflows",
        content: "Superadmins can review and approve or reject subscription plans and removal of admin accounts. Use the Approvals section to manage pending requests for subscription approvals and admin account removal requests.",
      },
      {
        id: "20",
        title: "System Settings",
        content: "Configure system-wide settings including categories, permissions, notifications, and integrations. Access these settings from the Admin Settings page.",
      },
    ],
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting",
    icon: Settings,
    description: "Common issues and solutions",
    articles: [
      {
        id: "21",
        title: "Forgot Password",
        content: "If you've forgotten your password, click 'Forgot Password' on the login page. Enter your email address and follow the instructions sent to your email to reset your password.",
      },
      {
        id: "22",
        title: "Can't Access My Account",
        content: "If you're having trouble accessing your account, check that you're using the correct email address. If your account is locked due to multiple failed login attempts, wait 15 minutes or contact support.",
      },
      {
        id: "23",
        title: "Data Not Syncing",
        content: "If your data isn't syncing properly, try refreshing the page or logging out and back in. Ensure you have a stable internet connection. If issues persist, clear your browser cache or contact support.",
      },
      {
        id: "24",
        title: "Receipt Upload Issues",
        content: "Receipt uploads support JPG, PNG, and PDF formats up to 10MB. If uploads fail, check your file size and format. Ensure you have sufficient storage space and a stable internet connection.",
      },
    ],
  },
];

const HelpPage = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // Filter sections and articles based on search query
  const filteredSections = helpSections.map((section) => {
    const filteredArticles = section.articles.filter(
      (article) =>
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return { ...section, articles: filteredArticles };
  }).filter((section) => section.articles.length > 0 || searchQuery === "");

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                <HelpCircle className="h-10 w-10 text-primary" />
                Help Center
              </h1>
              <p className="text-muted-foreground text-lg">
                Find answers to common questions and learn how to use Xpensio
              </p>
            </div>
            <Link href="/admin">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </div>

          {/* Search Bar */}
          <div className="relative mb-8">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search for help articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>
        </div>

        {/* Quick Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Email Support</h3>
                  <p className="text-sm text-muted-foreground">support@xpensio.com</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Phone Support</h3>
                  <p className="text-sm text-muted-foreground">+1 (555) 123-4567</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Help Sections */}
        <div className="space-y-6">
          {filteredSections.map((section) => {
            const Icon = section.icon;
            return (
              <Card key={section.id} className="overflow-hidden">
                <CardHeader className="bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl">{section.title}</CardTitle>
                      <CardDescription className="mt-1">
                        {section.description}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary" className="ml-auto">
                      {section.articles.length} article{section.articles.length !== 1 ? "s" : ""}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Accordion
                    type="single"
                    collapsible
                    value={expandedSection === section.id ? section.id : undefined}
                    onValueChange={(value) => setExpandedSection(value === section.id ? section.id : null)}
                  >
                    {section.articles.map((article) => (
                      <AccordionItem key={article.id} value={article.id} className="border-b last:border-b-0">
                        <AccordionTrigger className="px-6 py-4 hover:no-underline">
                          <div className="flex items-center gap-3 flex-1 text-left">
                            <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform" />
                            <span className="font-medium">{article.title}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-6 pb-4 text-muted-foreground">
                          <p className="leading-relaxed whitespace-pre-line">{article.content}</p>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* No Results */}
        {searchQuery && filteredSections.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No results found</h3>
              <p className="text-muted-foreground">
                Try searching with different keywords or browse the categories above
              </p>
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
};

export default HelpPage;





