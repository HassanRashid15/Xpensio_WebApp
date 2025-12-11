"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const Reset2FAPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { refreshUser } = useAuth();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const handleReset = async () => {
    if (!token || !email) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/2fa/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSuccess(true);
        toast({
          title: "2FA Reset Successful",
          description: "Your two-factor authentication has been disabled. You can set it up again from your settings.",
        });
        await refreshUser();
        
        // Redirect to admin dashboard after 2 seconds
        setTimeout(() => {
          router.push("/admin");
        }, 2000);
      } else {
        setError(data.error || "Invalid or expired reset link");
        toast({
          title: "Reset Failed",
          description: data.error || "Invalid or expired reset link",
          variant: "destructive",
        });
      }
    } catch (error) {
      setError("Something went wrong. Please try again.");
      toast({
        title: "Error",
        description: "Failed to reset 2FA. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!token || !email) {
      setError("Invalid reset link. Missing required parameters.");
      setIsLoading(false);
      return;
    }

    // Automatically process the reset
    handleReset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, email]);

  if (!token || !email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center mb-4">
                <div className="rounded-full bg-destructive/10 p-3">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-destructive">Invalid Reset Link</h2>
              <p className="text-muted-foreground">
                This 2FA reset link is invalid or missing required parameters.
              </p>
              <Button onClick={() => router.push("/auth/login")} className="w-full">
                Back to Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-4 animate-in zoom-in duration-500">
                <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-green-600 dark:text-green-500">2FA Reset Successful!</h2>
              <p className="text-muted-foreground">
                Your two-factor authentication has been disabled. You can set it up again from your account settings.
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Redirecting to admin dashboard...</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center mb-4">
                <div className="rounded-full bg-destructive/10 p-3">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-destructive">Reset Failed</h2>
              <p className="text-muted-foreground">
                {error}
              </p>
              <div className="space-y-2">
                <Button onClick={() => router.push("/auth/login")} className="w-full">
                  Back to Login
                </Button>
                <Button 
                  onClick={handleReset} 
                  variant="outline" 
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Try Again"
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-primary/10 p-3">
              <Shield className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl">Resetting 2FA</CardTitle>
          <CardDescription>
            Please wait while we reset your two-factor authentication...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Processing your request...
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reset2FAPage;

