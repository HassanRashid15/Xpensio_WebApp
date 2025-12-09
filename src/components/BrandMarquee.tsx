"use client";

import { Marquee } from "@/components/ui/marquee";
import { 
  CreditCard, 
  Wallet, 
  Building2, 
  ShoppingCart, 
  UtensilsCrossed, 
  Car, 
  Home, 
  GraduationCap,
  Heart,
  Plane,
  Gamepad2,
  Coffee,
  ShoppingBag,
  Zap
} from "lucide-react";

const expenseCategories = [
  { name: "Food & Dining", icon: UtensilsCrossed, color: "text-orange-500" },
  { name: "Transportation", icon: Car, color: "text-blue-500" },
  { name: "Shopping", icon: ShoppingCart, color: "text-pink-500" },
  { name: "Bills & Utilities", icon: Zap, color: "text-yellow-500" },
  { name: "Housing", icon: Home, color: "text-green-500" },
  { name: "Education", icon: GraduationCap, color: "text-purple-500" },
  { name: "Healthcare", icon: Heart, color: "text-red-500" },
  { name: "Travel", icon: Plane, color: "text-cyan-500" },
  { name: "Entertainment", icon: Gamepad2, color: "text-indigo-500" },
  { name: "Coffee & Drinks", icon: Coffee, color: "text-amber-500" },
  { name: "Retail", icon: ShoppingBag, color: "text-rose-500" },
  { name: "Business", icon: Building2, color: "text-slate-500" },
];

const paymentMethods = [
  { name: "Credit Card", icon: CreditCard },
  { name: "Debit Card", icon: CreditCard },
  { name: "Cash", icon: Wallet },
  { name: "Bank Transfer", icon: Building2 },
  { name: "Digital Wallet", icon: Wallet },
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

