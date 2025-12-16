"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Clock, 
  Award, 
  BarChart3, 
  ArrowRight,
  Wallet,
  TrendingUp,
  PieChart,
  Receipt,
  Target,
  FileText
} from "lucide-react";
import { BrandMarquee } from "@/components/BrandMarquee";
import { useAuth } from "@/contexts/AuthContext";
import PricingPlan from "@/components/PricingPlan";

const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  // Handle smooth scroll to pricing section when hash is present
  useEffect(() => {
    if (window.location.hash === '#pricing') {
      setTimeout(() => {
        const pricingSection = document.getElementById('pricing');
        if (pricingSection) {
          pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section - Text Left, Image Right */}
      <section className="py-12 md:py-20 lg:py-24 overflow-hidden">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Side - Text Content */}
            <div className="order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <span className="text-sm font-medium text-primary">💰 Smart Expense Management</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Take Control of <br />
                <span className="text-primary">Your Finances</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl">
                Track expenses, manage income, set budgets, and generate reports. 
                Your complete financial management solution in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                {isAuthenticated ? (
                  <Link href="/admin">
                    <Button size="lg" className="w-full sm:w-auto gap-2">
                      Go to Admin Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <Link href="/auth/register">
                    <Button size="lg" className="w-full sm:w-auto gap-2">
                      Get Started Free
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
                <Link href="/about">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    Learn More
                  </Button>
                </Link>
              </div>
              
              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-6 mt-10 pt-10 border-t border-border">
                <div>
                  <p className="text-3xl font-bold text-primary">100%</p>
                  <p className="text-sm text-muted-foreground">Free</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">24/7</p>
                  <p className="text-sm text-muted-foreground">Access</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">Secure</p>
                  <p className="text-sm text-muted-foreground">Encrypted</p>
                </div>
              </div>
            </div>
            
            {/* Right Side - Admin Dashboard Preview */}
            <div className="order-1 lg:order-2 relative">
              <div className="relative">
                {/* Background decorative elements */}
                <div className="absolute -top-4 -right-4 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-4 -left-4 w-48 h-48 bg-primary/5 rounded-full blur-2xl" />
                
                {/* Admin Dashboard Preview Card */}
                <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-card border border-border p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Balance</p>
                        <p className="text-3xl font-bold">$12,450.00</p>
                      </div>
                      <Wallet className="h-8 w-8 text-primary" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-muted rounded-lg p-4">
                        <p className="text-xs text-muted-foreground mb-1">Income</p>
                        <p className="text-xl font-semibold text-green-600">$5,200</p>
                      </div>
                      <div className="bg-muted rounded-lg p-4">
                        <p className="text-xs text-muted-foreground mb-1">Expenses</p>
                        <p className="text-xl font-semibold text-red-600">$2,750</p>
                      </div>
                    </div>
                    <div className="bg-muted rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs text-muted-foreground">Budget Status</p>
                        <p className="text-xs font-medium">75%</p>
                      </div>
                      <div className="w-full bg-background rounded-full h-2">
                        <div className="bg-primary h-2 rounded-full" style={{ width: "75%" }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Marquee Section */}
      <BrandMarquee />

      {/* Features Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Xpensio?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to manage your finances effectively and make informed decisions
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6 rounded-lg bg-card border border-border hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                <Receipt className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Expense Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Track every expense with categories, tags, and receipt uploads
              </p>
            </div>
            <div className="text-center p-6 rounded-lg bg-card border border-border hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Income Management</h3>
              <p className="text-sm text-muted-foreground">
                Record and categorize all your income sources
              </p>
            </div>
            <div className="text-center p-6 rounded-lg bg-card border border-border hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Budget Alerts</h3>
              <p className="text-sm text-muted-foreground">
                Set monthly budgets and get alerts when approaching limits
              </p>
            </div>
            <div className="text-center p-6 rounded-lg bg-card border border-border hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Smart Reports</h3>
              <p className="text-sm text-muted-foreground">
                Generate detailed reports and export to CSV/PDF
              </p>
            </div>
          </div>
        </div>
      </section>
   

      {/* Features Detail Section */}
      <section className="py-16 md:py-24 bg-muted/50">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-6 rounded-lg bg-card border border-border">
              <PieChart className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Visual Analytics</h3>
              <p className="text-muted-foreground">
                Beautiful charts and graphs to visualize your spending patterns and financial trends
              </p>
            </div>
            <div className="p-6 rounded-lg bg-card border border-border">
              <Shield className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Secure & Private</h3>
              <p className="text-muted-foreground">
                Your financial data is encrypted and secure. We never share your information
              </p>
            </div>
            <div className="p-6 rounded-lg bg-card border border-border">
              <FileText className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Export Reports</h3>
              <p className="text-muted-foreground">
                Export your data in CSV or PDF format for accounting and tax purposes
              </p>
            </div>
          </div>
        </div>
      </section>
<section id="pricing" className="py-16 md:py-24 scroll-mt-20">

<PricingPlan />
</section>
      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="bg-primary text-primary-foreground rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Take Control?</h2>
            <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
              Start managing your finances today. It's free, secure, and easy to use.
            </p>
            {isAuthenticated ? (
              <Link href="/admin">
                <Button size="lg" variant="secondary">
                  Go to Admin Dashboard
                </Button>
              </Link>
            ) : (
              <Link href="/auth/register">
                <Button size="lg" variant="secondary">
                  Get Started Free
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
