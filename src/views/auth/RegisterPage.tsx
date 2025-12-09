"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Wallet, Eye, EyeOff, Check, X, AlertCircle, TrendingUp, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  validateEmail,
  validatePassword,
  validateFirstName,
  validateLastName,
  validateConfirmPassword,
  getStrengthColor,
  getStrengthWidth,
} from "@/lib/validation";

const RegisterPage = () => {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState({
    firstName: false,
    lastName: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showConfirmPasswordMessage, setShowConfirmPasswordMessage] = useState(false);

  // Real-time validation
  const firstNameValidation = validateFirstName(formData.firstName);
  const lastNameValidation = validateLastName(formData.lastName);
  const emailValidation = validateEmail(formData.email);
  const passwordValidation = validatePassword(formData.password);
  const confirmPasswordValidation = validateConfirmPassword(formData.password, formData.confirmPassword);

  // Show validation message when confirm password is touched and has value
  useEffect(() => {
    if (touched.confirmPassword && formData.confirmPassword.length > 0) {
      setShowConfirmPasswordMessage(true);
      const timer = setTimeout(() => {
        setShowConfirmPasswordMessage(false);
      },4000); // 5 minutes

      return () => clearTimeout(timer);
    }
  }, [touched.confirmPassword, formData.confirmPassword, confirmPasswordValidation.isValid]);

  const isFormValid =
    firstNameValidation.isValid &&
    lastNameValidation.isValid &&
    emailValidation.isValid &&
    passwordValidation.isValid &&
    confirmPasswordValidation.isValid;

  const handleBlur = (field: keyof typeof touched) => {
    setTouched({ ...touched, [field]: true });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (!isFormValid) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    // Additional validation before sending
    const trimmedFirstName = formData.firstName.trim();
    const trimmedLastName = formData.lastName.trim();
    const trimmedEmail = formData.email.toLowerCase().trim();

    if (!trimmedFirstName || !trimmedLastName || !trimmedEmail || !formData.password) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: trimmedFirstName,
          lastName: trimmedLastName,
          email: trimmedEmail,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok || data.requiresVerification) {
        toast({
          title: "Verification Email Sent!",
          description: "Please check your email for the verification code.",
        });
        router.push(`/auth/verify?email=${encodeURIComponent(data.email || trimmedEmail)}`);
      } else {
        toast({
          title: "Registration Failed",
          description: data.error || "Something went wrong. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Registration error:", error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const ValidationIcon = ({ isValid, show }: { isValid: boolean; show: boolean }) => {
    if (!show) return null;
    return isValid ? (
      <Check className="h-4 w-4 text-green-500" />
    ) : (
      <X className="h-4 w-4 text-red-500" />
    );
  };

  const PasswordCheck = ({ valid, text }: { valid: boolean; text: string }) => (
    <div className={`flex items-center gap-2 text-xs ${valid ? "text-green-500" : "text-muted-foreground"}`}>
      {valid ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
      {text}
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="rounded-full bg-primary/10 p-3">
              <Wallet className="h-10 w-10 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl text-center">Create Your Account</CardTitle>
          <CardDescription className="text-center">
            Start managing your finances with Xpensio
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* First Name Field */}
            <div className="space-y-2">
              <Label htmlFor="firstName" className="flex items-center gap-2">
                First Name
                <ValidationIcon isValid={firstNameValidation.isValid} show={touched.firstName && formData.firstName.length > 0} />
              </Label>
              <Input
                id="firstName"
                type="text"
                placeholder="John"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                onBlur={() => handleBlur("firstName")}
                className={touched.firstName && !firstNameValidation.isValid && formData.firstName ? "border-red-500 focus-visible:ring-red-500" : ""}
                required
                disabled={isLoading}
              />
              {touched.firstName && !firstNameValidation.isValid && formData.firstName && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {firstNameValidation.message}
                </p>
              )}
            </div>

            {/* Last Name Field */}
            <div className="space-y-2">
              <Label htmlFor="lastName" className="flex items-center gap-2">
                Last Name
                <ValidationIcon isValid={lastNameValidation.isValid} show={touched.lastName && formData.lastName.length > 0} />
              </Label>
              <Input
                id="lastName"
                type="text"
                placeholder="Doe"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                onBlur={() => handleBlur("lastName")}
                className={touched.lastName && !lastNameValidation.isValid && formData.lastName ? "border-red-500 focus-visible:ring-red-500" : ""}
                required
                disabled={isLoading}
              />
              {touched.lastName && !lastNameValidation.isValid && formData.lastName && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {lastNameValidation.message}
                </p>
              )}
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                Email
                <ValidationIcon isValid={emailValidation.isValid} show={touched.email && formData.email.length > 0} />
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                onBlur={() => handleBlur("email")}
                className={touched.email && !emailValidation.isValid && formData.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                required
                disabled={isLoading}
              />
              {touched.email && !emailValidation.isValid && formData.email && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {emailValidation.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                Password
                <ValidationIcon isValid={passwordValidation.isValid} show={touched.password && formData.password.length > 0} />
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  onBlur={() => handleBlur("password")}
                  className={touched.password && !passwordValidation.isValid && formData.password ? "border-red-500 focus-visible:ring-red-500 pr-10" : "pr-10"}
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              
              {/* Password Strength Meter */}
              {formData.password && (
                <div className="space-y-2">
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${getStrengthColor(passwordValidation.strength)} ${getStrengthWidth(passwordValidation.strength)}`}
                    />
                  </div>
                  <p className={`text-xs ${
                    passwordValidation.strength === "strong" ? "text-green-500" :
                    passwordValidation.strength === "good" ? "text-blue-500" :
                    passwordValidation.strength === "fair" ? "text-yellow-600" :
                    "text-red-500"
                  }`}>
                    {passwordValidation.message}
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    <PasswordCheck valid={passwordValidation.checks.minLength} text="8+ characters" />
                    <PasswordCheck valid={passwordValidation.checks.hasUppercase} text="Uppercase letter" />
                    <PasswordCheck valid={passwordValidation.checks.hasLowercase} text="Lowercase letter" />
                    <PasswordCheck valid={passwordValidation.checks.hasNumber} text="Number" />
                    <PasswordCheck valid={passwordValidation.checks.hasSpecialChar} text="Special character" />
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="flex items-center gap-2">
                Confirm Password
                <ValidationIcon isValid={confirmPasswordValidation.isValid} show={touched.confirmPassword && formData.confirmPassword.length > 0} />
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  onBlur={() => handleBlur("confirmPassword")}
                  className={touched.confirmPassword && !confirmPasswordValidation.isValid && formData.confirmPassword ? "border-red-500 focus-visible:ring-red-500 pr-10" : confirmPasswordValidation.isValid && formData.confirmPassword ? "border-green-500 focus-visible:ring-green-500 pr-10" : "pr-10"}
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {showConfirmPasswordMessage && touched.confirmPassword && formData.confirmPassword && (
                <p className={`text-xs flex items-center gap-1 ${confirmPasswordValidation.isValid ? "text-green-500" : "text-red-500"}`}>
                  {confirmPasswordValidation.isValid ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  {confirmPasswordValidation.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading || !isFormValid}>
              {isLoading ? "Creating account..." : "Create Account"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
            <Shield className="h-3 w-3" />
            <span>Your data is encrypted and secure</span>
          </div>
          <div className="text-xs text-muted-foreground text-center">
            By creating an account, you agree to our{" "}
            <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>
            {" "}and{" "}
            <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
          </div>
          <div className="relative w-full">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or</span>
            </div>
          </div>
          <div className="text-sm text-muted-foreground text-center">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </div>
          <div className="text-sm text-muted-foreground text-center">
            <Link href="/" className="hover:text-primary transition-colors">
              ← Back to homepage
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default RegisterPage;
