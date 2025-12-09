import speakeasy from "speakeasy";
import QRCode from "qrcode";

export interface TwoFactorSetupResult {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

/**
 * Generate a new 2FA secret for a user
 */
export function generateTwoFactorSecret(email: string, appName: string = "Xpensio"): speakeasy.GeneratedSecret {
  return speakeasy.generateSecret({
    name: `${appName} (${email})`,
    issuer: appName,
    length: 32,
  });
}

/**
 * Generate backup codes for 2FA
 */
export function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    // Generate 8-digit codes
    const code = Math.floor(10000000 + Math.random() * 90000000).toString();
    codes.push(code);
  }
  return codes;
}

/**
 * Verify a 2FA token
 */
export function verifyTwoFactorToken(secret: string, token: string): boolean {
  return speakeasy.totp.verify({
    secret,
    encoding: "base32",
    token,
    window: 2, // Allow 2 time steps (60 seconds) of tolerance
  });
}

/**
 * Generate QR code URL for 2FA setup
 */
export async function generateQRCodeUrl(otpauthUrl: string): Promise<string> {
  try {
    return await QRCode.toDataURL(otpauthUrl);
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw new Error("Failed to generate QR code");
  }
}

/**
 * Setup 2FA for a user
 */
export async function setupTwoFactor(email: string, appName: string = "Xpensio"): Promise<TwoFactorSetupResult> {
  const secret = generateTwoFactorSecret(email, appName);
  const backupCodes = generateBackupCodes(10);
  
  // Generate QR code
  const qrCodeUrl = await generateQRCodeUrl(secret.otpauth_url!);
  
  return {
    secret: secret.base32!,
    qrCodeUrl,
    backupCodes,
  };
}

/**
 * Verify backup code
 */
export function verifyBackupCode(backupCodes: string[], code: string): boolean {
  return backupCodes.includes(code);
}

