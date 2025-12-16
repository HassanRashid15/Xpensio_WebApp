import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { getTheme } from "@/actions/theme";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Xpensio - Smart Expense & Income Management",
    template: "%s | Xpensio"
  },
  description: "Track expenses, manage income, set budgets, and generate reports. Your complete financial management solution in one place.",
  keywords: ["expense tracker", "income management", "budget planner", "financial reports", "accounting software", "personal finance"],
  authors: [{ name: "Xpensio" }],
  creator: "Xpensio",
  publisher: "Xpensio",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    title: "Xpensio - Smart Expense & Income Management",
    description: "Track expenses, manage income, set budgets, and generate reports. Your complete financial management solution.",
    siteName: "Xpensio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Xpensio - Smart Expense & Income Management",
    description: "Track expenses, manage income, set budgets, and generate reports.",
    creator: "@xpensio",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// Force dynamic rendering since we use cookies for theme
export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialTheme = null;
  try {
    initialTheme = await getTheme();
  } catch (error) {
    // If getTheme fails, continue with null (default theme)
    console.error("Failed to get theme:", error);
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const cookies = document.cookie.split(';');
                  const themeCookie = cookies.find(c => c.trim().startsWith('theme='));
                  const theme = themeCookie ? themeCookie.split('=')[1] : null;
                  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const isDark = theme === 'dark' || (!theme && prefersDark);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={inter.className}>
        <Providers initialTheme={initialTheme}>{children}</Providers>
      </body>
    </html>
  );
}






