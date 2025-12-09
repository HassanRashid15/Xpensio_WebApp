import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import LandingPage from "@/views/LandingPage";

export const metadata: Metadata = {
  title: "Home",
  description: "Xpensio - Track expenses, manage income, set budgets, and generate reports. Your complete financial management solution.",
};

export default function Home() {
  return (
    <>
      <SiteHeader />
      <LandingPage />
      <SiteFooter />
    </>
  );
}

