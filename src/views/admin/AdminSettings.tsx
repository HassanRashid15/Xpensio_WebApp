"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { 
  Wallet, 
  Settings, 
  LogOut, 
  ArrowLeft, 
  Shield, 
  QrCode, 
  Copy, 
  Check,
  Download,
  AlertCircle,
  Key,
  UserX
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Moon, Sun } from "lucide-react";

interface TwoFactorStatus {
  twoFactorEnabled: boolean;
  hasBackupCodes: boolean;
  backupCodesCount: number;
}

const AdminSettings = () => {
  const router = useRouter();
  const { toast } = useToast();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [twoFactorStatus, setTwoFactorStatus] = useState<TwoFactorStatus>({
    twoFactorEnabled: false,
    hasBackupCodes: false,
    backupCodesCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isDisabling, setIsDisabling] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [verificationCode, setVerificationCode] = useState("");
  const [showQrDialog, setShowQrDialog] = useState(false);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [disableCode, setDisableCode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  useEffect(() => {
    fetchTwoFactorStatus();
  }, []);

  const fetchTwoFactorStatus = async () => {
    try {
      const response = await fetch("/api/auth/2fa/status");
      if (response.ok) {
        const data = await response.json();
        setTwoFactorStatus(data);
      }
    } catch (error) {
      console.error("Failed to fetch 2FA status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetup2FA = async () => {
    setIsSettingUp(true);
    try {
      const response = await fetch("/api/auth/2fa/setup", {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        setQrCodeUrl(data.qrCodeUrl);
        setBackupCodes(data.backupCodes);
        setShowQrDialog(true);
        toast({
          title: "2FA Setup Started",
          description: "Scan the QR code with your authenticator app",
        });
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to setup 2FA",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to setup 2FA",
        variant: "destructive",
      });
    } finally {
      setIsSettingUp(false);
    }
  };

  const handleVerify2FA = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast({
        title: "Invalid Code",
        description: "Please enter a 6-digit code",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch("/api/auth/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: verificationCode }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "2FA enabled successfully",
        });
        setShowQrDialog(false);
        setVerificationCode("");
        fetchTwoFactorStatus();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Invalid verification code",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to verify 2FA",
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDisable2FA = async () => {
    if (!disableCode || disableCode.length !== 6) {
      toast({
        title: "Invalid Code",
        description: "Please enter a 6-digit code or backup code",
        variant: "destructive",
      });
      return;
    }

    setIsDisabling(true);
    try {
      const response = await fetch("/api/auth/2fa/disable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          token: disableCode,
          useBackupCode: useBackupCode 
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "2FA disabled successfully",
        });
        setShowDisableDialog(false);
        setDisableCode("");
        setUseBackupCode(false);
        fetchTwoFactorStatus();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Invalid code",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to disable 2FA",
        variant: "destructive",
      });
    } finally {
      setIsDisabling(false);
    }
  };

  const handleGenerateBackupCodes = async () => {
    try {
      const response = await fetch("/api/auth/2fa/backup-codes", {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        setBackupCodes(data.backupCodes);
        setShowBackupCodes(true);
        toast({
          title: "Backup Codes Generated",
          description: "Save these codes in a safe place",
        });
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to generate backup codes",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate backup codes",
        variant: "destructive",
      });
    }
  };

  const copyBackupCodes = () => {
    const codesText = backupCodes.join("\n");
    navigator.clipboard.writeText(codesText);
    setCopiedCodes(true);
    setTimeout(() => setCopiedCodes(false), 2000);
    toast({
      title: "Copied",
      description: "Backup codes copied to clipboard",
    });
  };

  const downloadBackupCodes = () => {
    const codesText = backupCodes.join("\n");
    const blob = new Blob([codesText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "xpensio-backup-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeactivateAccount = async () => {
    setIsDeactivating(true);
    try {
      const response = await fetch("/api/auth/deactivate", {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        if (data.requiresApproval) {
          toast({
            title: "Approval Request Created",
            description: data.message || "Superadmin will review your deactivation request within 24 hours.",
          });
          setShowDeactivateDialog(false);
        } else {
          toast({
            title: "Account Deleted",
            description: "Your account has been deleted permanently. You will be logged out.",
          });
          // Logout and redirect to login page
          await logout();
          router.push("/auth/login");
        }
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to delete account",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete account",
        variant: "destructive",
      });
    } finally {
      setIsDeactivating(false);
      setShowDeactivateDialog(false);
    }
  };

  return (
    <div className="">
      {/* Admin Header */}
      {/* <header className="                                                                                                                         ">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-2">
            <Wallet className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Xpensio Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header> */}

      {/* Settings Content */}
      <main className="container py-8 max-w-4xl">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Admin Settings</h1>
            <p className="text-muted-foreground">Manage your admin account and features</p>
          </div>


          {/* Security Settings */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2">Security Settings</h2>
            <p className="text-muted-foreground">Manage your account security preferences</p>
          </div>

          {/* Theme Settings Card */}
          <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  {theme === "dark" ? (
                    <Moon className="h-5 w-5" />
                  ) : (
                    <Sun className="h-5 w-5" />
                  )}
                  Appearance
                </CardTitle>
                <CardDescription className="mt-2">
                  Choose your preferred theme. Dark mode reduces eye strain in low-light conditions.
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="theme-toggle" className="text-sm font-medium">
                  {theme === "dark" ? "Dark Mode" : "Light Mode"}
                </Label>
                <Switch
                  id="theme-toggle"
                  checked={theme === "dark"}
                  onCheckedChange={toggleTheme}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Alert>
              {theme === "dark" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
              <AlertDescription>
                {theme === "dark"
                  ? "Dark mode is currently enabled. The interface uses a dark color scheme."
                  : "Light mode is currently enabled. The interface uses a light color scheme."}
              </AlertDescription>
            </Alert>
          </CardContent>
          </Card>

          {/* Two-Factor Authentication Card */}
          <Card>
            <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Two-Factor Authentication (2FA)
                </CardTitle>
                <CardDescription className="mt-2">
                  Add an extra layer of security to your account by requiring a verification code
                  from your authenticator app when logging in.
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="2fa-toggle" className="text-sm font-medium">
                  {twoFactorStatus.twoFactorEnabled ? "Enabled" : "Disabled"}
                </Label>
                <Switch
                  id="2fa-toggle"
                  checked={twoFactorStatus.twoFactorEnabled}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      handleSetup2FA();
                    } else {
                      setShowDisableDialog(true);
                    }
                  }}
                  disabled={isLoading || isSettingUp}
                />
              </div>
            </div>
            </CardHeader>
            <CardContent className="space-y-4">
            {twoFactorStatus.twoFactorEnabled ? (
              <>
                <Alert>
                  <Shield className="h-4 w-4" />
                  <AlertDescription>
                    2FA is currently enabled. You'll need to enter a verification code from your
                    authenticator app when logging in.
                  </AlertDescription>
                </Alert>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleGenerateBackupCodes}
                    className="flex items-center gap-2"
                  >
                    <Key className="h-4 w-4" />
                    Generate New Backup Codes
                  </Button>
                  {twoFactorStatus.backupCodesCount > 0 && (
                    <div className="text-sm text-muted-foreground flex items-center">
                      {twoFactorStatus.backupCodesCount} backup codes remaining
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  2FA is disabled. Enable it to add an extra layer of security to your account.
                </AlertDescription>
              </Alert>
            )}
            </CardContent>
          </Card>

          {/* Deactivate Account Card */}
          <Card className="border-destructive">
            <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <UserX className="h-5 w-5" />
              Danger Zone
            </CardTitle>
            <CardDescription>
              Permanently delete your account. This action cannot be undone.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Once you delete your account permanently, you will not be able to log in or access any of your data.
                This action is irreversible and cannot be undone.
              </AlertDescription>
            </Alert>
            <Button
              variant="destructive"
              onClick={() => setShowDeactivateDialog(true)}
              className="mt-4"
            >
              <UserX className="h-4 w-4 mr-2" />
              Delete Account Permanently
            </Button>
            </CardContent>
          </Card>
        </div>

        {/* QR Code Setup Dialog */}
        <Dialog open={showQrDialog} onOpenChange={setShowQrDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Setup Two-Factor Authentication</DialogTitle>
              <DialogDescription>
                Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex justify-center p-4 bg-muted rounded-lg">
                {qrCodeUrl && (
                  <img src={qrCodeUrl} alt="QR Code" className="w-64 h-64" />
                )}
              </div>
              <div>
                <Label htmlFor="verification-code">Enter Verification Code</Label>
                <Input
                  id="verification-code"
                  type="text"
                  placeholder="000000"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                  className="mt-2"
                />
              </div>
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm font-medium mb-2">Backup Codes (Save these!)</p>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {backupCodes.map((code, index) => (
                    <code key={index} className="text-xs font-mono bg-background p-2 rounded">
                      {code}
                    </code>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyBackupCodes}
                    className="flex items-center gap-2"
                  >
                    {copiedCodes ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadBackupCodes}
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleVerify2FA}
                  disabled={isVerifying || verificationCode.length !== 6}
                  className="flex-1"
                >
                  {isVerifying ? "Verifying..." : "Verify & Enable"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowQrDialog(false);
                    setVerificationCode("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Disable 2FA Dialog */}
        <Dialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
              <DialogDescription>
                Enter a verification code from your authenticator app or use a backup code to
                disable 2FA.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="disable-code">Verification Code or Backup Code</Label>
                <Input
                  id="disable-code"
                  type="text"
                  placeholder="000000"
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, ""))}
                  className="mt-2"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="use-backup"
                  checked={useBackupCode}
                  onChange={(e) => setUseBackupCode(e.target.checked)}
                  className="rounded"
                />
                <Label htmlFor="use-backup" className="text-sm">
                  This is a backup code
                </Label>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleDisable2FA}
                  disabled={isDisabling || disableCode.length < 6}
                  variant="destructive"
                  className="flex-1"
                >
                  {isDisabling ? "Disabling..." : "Disable 2FA"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowDisableDialog(false);
                    setDisableCode("");
                    setUseBackupCode(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Backup Codes Dialog */}
        <Dialog open={showBackupCodes} onOpenChange={setShowBackupCodes}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Backup Codes</DialogTitle>
              <DialogDescription>
                Save these codes in a safe place. You can use them to access your account if you
                lose access to your authenticator app.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-2">
                  {backupCodes.map((code, index) => (
                    <code key={index} className="text-xs font-mono bg-background p-2 rounded">
                      {code}
                    </code>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={copyBackupCodes}
                  className="flex items-center gap-2"
                >
                  {copiedCodes ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  Copy
                </Button>
                <Button
                  variant="outline"
                  onClick={downloadBackupCodes}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              </div>
              <Button onClick={() => setShowBackupCodes(false)} className="w-full">
                Done
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Deactivate Account Dialog */}
        <Dialog open={showDeactivateDialog} onOpenChange={setShowDeactivateDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-destructive">Delete Account Permanently</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete your account permanently? This action will:
              </DialogDescription>
            </DialogHeader>
            <ul className="list-disc list-inside mt-2 space-y-1 text-sm text-muted-foreground">
              <li>Permanently delete your account</li>
              <li>Remove all your data and information</li>
              <li>Prevent you from logging in</li>
              <li>This action cannot be undone</li>
            </ul>
            <div className="flex gap-2 mt-4">
              <Button
                onClick={handleDeactivateAccount}
                disabled={isDeactivating}
                variant="destructive"
                className="flex-1"
              >
                {isDeactivating ? "Deleting..." : "Yes, Delete Account Permanently"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowDeactivateDialog(false)}
                disabled={isDeactivating}
              >
                Cancel
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default AdminSettings;

