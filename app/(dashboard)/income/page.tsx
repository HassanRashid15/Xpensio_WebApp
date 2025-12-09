import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import IncomePage from "@/views/IncomePage";

export const metadata: Metadata = {
  title: "Income",
  description: "Track and manage your income",
};

export default async function Income() {
  const currentUser = await getCurrentUser();

  // Redirect if not authenticated
  if (!currentUser) {
    redirect("/auth/login");
  }

  return <IncomePage />;
}


