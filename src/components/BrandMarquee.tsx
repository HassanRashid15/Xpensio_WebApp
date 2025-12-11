"use client";

import { Marquee } from "@/components/ui/marquee";
import { 
  FaUtensils, 
  FaCar, 
  FaShoppingCart, 
  FaBolt, 
  FaGraduationCap,
  FaHeartbeat,
  FaPlane,
  FaGamepad,
  FaChartLine,
  FaPiggyBank,
  FaReceipt,
  FaDollarSign
} from "react-icons/fa";
import { 
  MdSavings,
  MdBarChart
} from "react-icons/md";

// Categories aligned with actual app functionality
// Expense categories: Food, Transport, Entertainment, Shopping, Bills, Healthcare, Education, Travel, Other
// Plus key app features: Expense Tracking, Income Tracking, Budget Management, Reports
const expenseCategories = [
  { name: "Food", icon: FaUtensils, color: "text-orange-500" },
  { name: "Transport", icon: FaCar, color: "text-blue-500" },
  { name: "Entertainment", icon: FaGamepad, color: "text-indigo-500" },
  { name: "Shopping", icon: FaShoppingCart, color: "text-pink-500" },
  { name: "Bills", icon: FaBolt, color: "text-yellow-500" },
  { name: "Healthcare", icon: FaHeartbeat, color: "text-red-500" },
  { name: "Education", icon: FaGraduationCap, color: "text-purple-500" },
  { name: "Travel", icon: FaPlane, color: "text-cyan-500" },
  { name: "Expense Tracking", icon: FaReceipt, color: "text-green-500" },
  { name: "Income Tracking", icon: FaDollarSign, color: "text-emerald-500" },
  { name: "Budget Management", icon: FaPiggyBank, color: "text-teal-500" },
  { name: "Financial Reports", icon: FaChartLine, color: "text-blue-600" },
  { name: "Analytics", icon: MdBarChart, color: "text-violet-500" },
  { name: "Savings", icon: MdSavings, color: "text-green-600" },
];

export const BrandMarquee = () => {
  return (
    <section className="py-0 bg-muted/50 border-y border-border relative overflow-hidden">
      {/* Left overlay */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background via-background/80 to-transparent z-10 pointer-events-none" />
      
      {/* Right overlay */}
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background via-background/80 to-transparent z-10 pointer-events-none" />
      
      <Marquee pauseOnHover className="[--duration:30s]">
        {expenseCategories.map((category, index) => {
          const Icon = category.icon;
          return (
            <div key={`${category.name}-${index}`} className="flex items-center justify-center mx-8">
              <div className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-background/50 transition-colors">
                <Icon className={`h-8 w-8 ${category.color} opacity-60 hover:opacity-100 transition-all duration-300`} />
                <span className="text-sm font-medium text-muted-foreground hidden sm:block">
                  {category.name}
                </span>
              </div>
            </div>
          );
        })}
      </Marquee>
    </section>
  );
};

