import type { Metadata } from "next";
import AboutPage from "@/views/AboutPage";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Xpensio - Your complete financial management solution for tracking expenses, managing income, and setting budgets",
};

export default function About() {
  return <AboutPage />;
}

