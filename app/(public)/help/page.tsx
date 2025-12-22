import type { Metadata } from "next";
import HelpPage from "@/views/admin/HelpPage";

export const metadata: Metadata = {
  title: "Help Center - Xpensio",
  description: "Find answers to common questions and learn how to use Xpensio",
};

export default function Help() {
  return <HelpPage />;
}



