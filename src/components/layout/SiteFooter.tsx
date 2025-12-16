import Link from "next/link";
import { Wallet, Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Github, LucideIcon } from "lucide-react";

interface SocialLink {
  icon: LucideIcon;
  href: string;
  label: string;
}

interface QuickLink {
  href: string;
  label: string;
}

interface FooterLink {
  href: string;
  label: string;
}

export const SiteFooter = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks: SocialLink[] = [
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
    { icon: Github, href: "#", label: "GitHub" },
  ];

  const quickLinks: QuickLink[] = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
    { href: "/help", label: "Help" },
  ];

  const features = [
    "Expense Tracking",
    "Income Management",
    "Budget Planning",
    "Financial Reports",
    "Category Analytics",
    "Receipt Upload",
  ];

  const contactInfo = [
    {
      icon: MapPin,
      content: "Available Worldwide",
      href: null,
      isLink: false,
    },
    {
      icon: Mail,
      content: "support@xpensio.com",
      href: "mailto:support@xpensio.com",
      isLink: true,
    },
    {
      icon: Phone,
      content: "24/7 Support",
      href: null,
      isLink: false,
    },
  ];

  const footerLinks: FooterLink[] = [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
  ];

  return (
    <footer className="border-t border-border bg-muted/50">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <Wallet className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">Xpensio</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Your complete financial management solution. Track expenses, manage income, set budgets, and generate reports all in one place.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label={label}
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Features */}
          <div>
            <h3 className="font-semibold mb-4">Features</h3>
            <ul className="space-y-2">
              {features.map((feature) => (
                <li key={feature} className="text-sm text-muted-foreground">
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              {contactInfo.map(({ icon: Icon, content, href, isLink }, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <Icon className={`h-4 w-4 text-primary flex-shrink-0 ${index === 0 ? "mt-0.5" : ""}`} />
                  {isLink && href ? (
                    <a href={href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      {content}
                    </a>
                  ) : (
                    <span className="text-sm text-muted-foreground">{content}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>&copy; {currentYear} Xpensio. All rights reserved.</p>
            <div className="flex gap-6">
              {footerLinks.map(({ href, label }) => (
                <Link key={href} href={href} className="hover:text-primary transition-colors">
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
