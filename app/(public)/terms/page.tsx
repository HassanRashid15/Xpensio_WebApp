import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Xpensio Terms of Service - Read our terms and conditions for using our financial management platform",
};

export default function TermsOfServicePage() {
  return (
    <div className="container py-12 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">Terms of Service</CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <div className="space-y-6">
            <section>
              <h2 className="text-2xl font-semibold mb-4">Agreement to Terms</h2>
              <p className="text-muted-foreground">
                By accessing or using Xpensio, you agree to be bound by these Terms of Service and all applicable laws and 
                regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Use License</h2>
              <p className="text-muted-foreground mb-2">
                Permission is granted to temporarily use Xpensio for personal, non-commercial use only. This license does not include:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>Modifying or copying the materials</li>
                <li>Using the materials for any commercial purpose</li>
                <li>Removing any copyright or proprietary notations</li>
                <li>Transferring the materials to another person</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">User Accounts</h2>
              <p className="text-muted-foreground mb-2">When you create an account with us, you must:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>Provide accurate and complete information</li>
                <li>Maintain the security of your account credentials</li>
                <li>Accept responsibility for all activities under your account</li>
                <li>Notify us immediately of any unauthorized access</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Prohibited Uses</h2>
              <p className="text-muted-foreground mb-2">You may not use Xpensio:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>For any unlawful purpose or to solicit unlawful acts</li>
                <li>To violate any international, federal, provincial, or state regulations</li>
                <li>To transmit viruses or malicious code</li>
                <li>To collect or track personal information of others</li>
                <li>To spam, phish, or engage in any fraudulent activity</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Financial Data</h2>
              <p className="text-muted-foreground">
                You are solely responsible for the accuracy of all financial data you enter into Xpensio. We are not responsible 
                for any errors, omissions, or inaccuracies in your data. We recommend verifying important financial information 
                independently.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Limitation of Liability</h2>
              <p className="text-muted-foreground">
                In no event shall Xpensio or its suppliers be liable for any damages arising out of the use or inability to use 
                the service, including but not limited to data loss, financial loss, or business interruption.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Termination</h2>
              <p className="text-muted-foreground">
                We may terminate or suspend your account and access to the service immediately, without prior notice, for any 
                breach of these Terms of Service. Upon termination, your right to use the service will cease immediately.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Changes to Terms</h2>
              <p className="text-muted-foreground">
                We reserve the right to modify these terms at any time. We will notify users of any material changes. Your 
                continued use of the service after such modifications constitutes acceptance of the updated terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Contact Information</h2>
              <p className="text-muted-foreground">
                If you have any questions about these Terms of Service, please contact us at{" "}
                <a href="mailto:support@xpensio.com" className="text-primary hover:underline">
                  support@xpensio.com
                </a>
              </p>
            </section>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
















