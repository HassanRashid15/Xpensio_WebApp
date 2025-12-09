"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, AlertCircle, Key, Mail, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Alert, AlertDescription } from "@/components/ui/alert";

const TwoFactorVerifyPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { refreshUser } = useAuth();
  
  const [verificationCode, setVerificationCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isRequestingReset, setIsRequestingReset] = useState(false);
  const [showResetOption, setShowResetOption] = useState(false);
  
  const email = searchParams.get("email");
  const tempToken = searchParams.get("tempToken");

  useEffect(() => {
    if (!email || !tempToken) {
      toast({
        title: "Invalid Request",
        description: "Missing required parameters. Please login again.",
        variant: "destructive",
      });
      router.push("/auth/login");
    }
  }, [email, tempToken, router, toast]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!verificationCode || verificationCode.length < 6) {
      toast({
        title: "Invalid Code",
        description: "Please enter a 6-digit code or backup code",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/2fa/login-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          token: verificationCode,
          useBackupCode,
          tempToken,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Success",
          description: "Login successful",
        });
        await refreshUser();
        router.push("/dashboard");
      } else {
        const newFailedAttempts = failedAttempts + 1;
        setFailedAttempts(newFailedAttempts);
        
        if (newFailedAttempts >= 4) {
          setShowResetOption(true);
        }
        
        toast({
          title: "Error",
          description: data.error || "Invalid verification code",
          variant: "destructive",
        });
      }
    } catch (error) {
      const newFailedAttempts = failedAttempts + 1;
      setFailedAttempts(newFailedAttempts);
      
      if (newFailedAttempts >= 4) {
        setShowResetOption(true);
      }
      
      toast({
        title: "Error",
        description: "Failed to verify code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestReset = async () => {
    if (!email) return;
    
    setIsRequestingReset(true);
    try {
      const response = await fetch("/api/auth/2fa/reset-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Reset Email Sent",
          description: "Check your email for instructions to reset your 2FA.",
        });
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to send reset email",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to request reset. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRequestingReset(false);
    }
  };

  if (!email || !tempToken) {
    return null;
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
          <CardTitle className="text-2xl">Two-Factor Authentication</CardTitle>
          <CardDescription>
            Enter the verification code from your authenticator app or use a backup code
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Open your authenticator app and enter the 6-digit code, or use a backup code.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleVerify} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">
                {useBackupCode ? "Backup Code" : "Verification Code"}
              </Label>
              <Input
                id="code"
                type="text"
                placeholder={useBackupCode ? "Enter backup code" : "000000"}
                maxLength={useBackupCode ? 8 : 6}
                value={verificationCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setVerificationCode(value);
                }}
                className="text-center text-2xl tracking-widest font-mono"
                autoFocus
                autoComplete="one-time-code"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="use-backup"
                checked={useBackupCode}
                onChange={(e) => {
                  setUseBackupCode(e.target.checked);
                  setVerificationCode("");
                }}
                className="rounded"
              />
              <Label htmlFor="use-backup" className="text-sm cursor-pointer flex items-center gap-2">
                <Key className="h-4 w-4" />
                Use backup code instead
              </Label>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || verificationCode.length < 6}
            >
              {isLoading ? "Verifying..." : "Verify & Login"}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => router.push("/auth/login")}
            >
              Back to Login
            </Button>
          </form>

          {showResetOption && (
            <div className="mt-6 p-4 bg-muted/50 rounded-lg border border-destructive/20 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    Having trouble with your 2FA code?
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Don't worry! You can reset your two-factor authentication via email.
                  </p>
                  <button
                    type="button"
                    onClick={handleRequestReset}
                    disabled={isRequestingReset}
                    className="group inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-all duration-300 hover:gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Mail className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                    <span>Reset 2FA via Email</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                  {isRequestingReset && (
                    <p className="text-xs text-muted-foreground animate-pulse">
                      Sending reset email...
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TwoFactorVerifyPage;

