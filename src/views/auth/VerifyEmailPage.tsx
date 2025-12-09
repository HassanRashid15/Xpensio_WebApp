"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, Mail, RefreshCw, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";

// Async function to handle delayed masking
const delayedMask = async (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

const VerifyEmailPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const email = searchParams.get("email") || "";

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, authLoading, router]);

  // Check if email is missing on mount
  useEffect(() => {
    if (!authLoading && !email) {
      toast({
        title: "Email Required",
        description: "Email parameter is missing. Please register again.",
        variant: "destructive",
      });
      router.push("/auth/register");
    }
  }, [email, authLoading, router, toast]);
  
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [maskedDigits, setMaskedDigits] = useState([false, false, false, false, false, false]);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const abortControllers = useRef<(AbortController | null)[]>([null, null, null, null, null, null]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortControllers.current.forEach(controller => controller?.abort());
    };
  }, []);

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0 && !canResend) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setCanResend(true);
    }
  }, [timeLeft, canResend]);

  // Auto-submit when all digits are entered
  const handleVerify = useCallback(async () => {
    const verificationCode = code.join("");
    if (verificationCode.length !== 6) {
      toast({
        title: "Invalid Code",
        description: "Please enter a valid 6-digit code",
        variant: "destructive",
      });
      return;
    }

    // Don't submit if email is missing
    if (!email) {
      toast({
        title: "Email Required",
        description: "Email parameter is missing. Please register again.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: verificationCode }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsVerified(true);
        toast({
          title: "Email Verified!",
          description: "Your email has been verified successfully.",
        });
        setTimeout(() => {
          router.push("/auth/login");
        }, 2000);
      } else {
        toast({
          title: "Verification Failed",
          description: data.error || "Invalid or expired code",
          variant: "destructive",
        });
        // Clear code and masks
        setCode(["", "", "", "", "", ""]);
        setMaskedDigits([false, false, false, false, false, false]);
        inputRefs.current[0]?.focus();
      }
    } catch {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [code, email, router, toast]);

  useEffect(() => {
    // Only auto-submit if email is present and all digits are entered
    if (email && code.every((digit) => digit !== "") && !isLoading) {
      handleVerify();
    }
  }, [code, isLoading, handleVerify, email]);

  // Async function to mask digit after delay
  const maskDigitAsync = async (index: number) => {
    // Abort any previous masking operation for this index
    abortControllers.current[index]?.abort();
    
    // Create new abort controller
    const controller = new AbortController();
    abortControllers.current[index] = controller;
    
    try {
      // Wait 500ms before masking (shows digit briefly)
      await delayedMask(100);
      
      // Check if aborted
      if (controller.signal.aborted) return;
      
      // Mask the digit
      setMaskedDigits(prev => {
        const newMasked = [...prev];
        newMasked[index] = true;
        return newMasked;
      });
    } catch {
      // Aborted or error - do nothing
    }
  };

  const handleInputChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const digits = value.replace(/\D/g, "").slice(0, 6).split("");
      const newCode = [...code];
      const newMasked = [...maskedDigits];
      
      digits.forEach((digit, i) => {
        if (index + i < 6) {
          newCode[index + i] = digit;
          newMasked[index + i] = false; // Show digit initially
          // Schedule async masking for each digit
          maskDigitAsync(index + i);
        }
      });
      
      setCode(newCode);
      setMaskedDigits(newMasked);
      const nextIndex = Math.min(index + digits.length, 5);
      inputRefs.current[nextIndex]?.focus();
    } else {
      const newCode = [...code];
      const digit = value.replace(/\D/g, "");
      newCode[index] = digit;
      setCode(newCode);
      
      if (digit) {
        // Show digit initially
        setMaskedDigits(prev => {
          const newMasked = [...prev];
          newMasked[index] = false;
          return newMasked;
        });
        
        // Schedule async masking
        maskDigitAsync(index);
        
        if (index < 5) {
          inputRefs.current[index + 1]?.focus();
        }
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      // Abort any pending mask operation
      abortControllers.current[index]?.abort();
      abortControllers.current[index] = null;
      
      if (!code[index] && index > 0) {
        // Move to previous input if current is empty
        inputRefs.current[index - 1]?.focus();
      } else {
        // Clear current digit and unmask
        const newCode = [...code];
        newCode[index] = "";
        setCode(newCode);
        
        setMaskedDigits(prev => {
          const newMasked = [...prev];
          newMasked[index] = false;
          return newMasked;
        });
      }
    }
  };

  const handleResendCode = async () => {
    setIsResending(true);

    try {
      const response = await fetch("/api/auth/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Code Sent!",
          description: "A new verification code has been sent to your email.",
        });
        setTimeLeft(60);
        setCanResend(false);
        setCode(["", "", "", "", "", ""]);
        setMaskedDigits([false, false, false, false, false, false]);
        // Abort all pending mask operations
        abortControllers.current.forEach(c => c?.abort());
        abortControllers.current = [null, null, null, null, null, null];
        inputRefs.current[0]?.focus();
      } else {
        toast({
          title: "Failed to Resend",
          description: data.error || "Could not send verification code",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsResending(false);
    }
  };

  // Get display value for each input
  const getDisplayValue = (index: number) => {
    if (!code[index]) return "";
    return maskedDigits[index] ? "•" : code[index];
  };

  if (isVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-4">
                <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-green-600 dark:text-green-500">Email Verified!</h2>
              <p className="text-muted-foreground">
                Your email has been verified successfully. Redirecting to login...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="rounded-full bg-primary/10 p-3">
              <Mail className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl text-center">Verify Your Email</CardTitle>
          <CardDescription className="text-center">
            We&apos;ve sent a 6-digit verification code to<br />
            <span className="font-medium text-foreground">{email}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Code Input */}
          <div className="flex justify-center gap-2">
            {code.map((digit, index) => (
              <div key={index} className="relative">
                <input
                  ref={(el) => { inputRefs.current[index] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={getDisplayValue(index)}
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className={`
                    w-12 h-14 text-center text-2xl font-bold
                    border rounded-md bg-background
                    focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transition-all duration-150
                    ${maskedDigits[index] && digit ? "text-3xl" : ""}
                  `}
                  disabled={isLoading}
                  autoComplete="one-time-code"
                />
              </div>
            ))}
          </div>

          {/* Timer */}
          <div className="text-center">
            {!canResend ? (
              <p className="text-sm text-muted-foreground">
                Code expires in{" "}
                <span className={`font-mono font-bold ${timeLeft <= 10 ? "text-destructive" : "text-primary"}`}>
                  {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
                </span>
              </p>
            ) : (
              <p className="text-sm text-destructive font-medium">
                Code has expired
              </p>
            )}
          </div>

          {/* Verify Button */}
          <Button
            onClick={handleVerify}
            className="w-full"
            disabled={isLoading || code.some((d) => !d)}
          >
            {isLoading ? "Verifying..." : "Verify Email"}
          </Button>

          {/* Resend Code */}
          <div className="text-center">
            <Button
              variant="ghost"
              onClick={handleResendCode}
              disabled={!canResend || isResending}
              className="text-sm"
            >
              {isResending ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  {canResend ? "Resend Code" : "Resend available when timer expires"}
                </>
              )}
            </Button>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-2">
          <div className="text-sm text-muted-foreground text-center">
            Wrong email?{" "}
            <Link href="/auth/register" className="text-primary hover:underline font-medium">
              Go back
            </Link>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Wallet className="h-4 w-4" />
            <Link href="/" className="hover:text-primary transition-colors">
              Back to Home
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default VerifyEmailPage;
