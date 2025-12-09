import type { Metadata } from "next";
import ContactPage from "@/views/ContactPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Xpensio support team. We're here to help you manage your finances better",
};

export default function Contact() {
  return <ContactPage />;
}

