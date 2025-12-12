# Two-Factor Authentication (2FA) Implementation

## Overview

A complete Two-Factor Authentication (2FA) system has been implemented using TOTP (Time-based One-Time Password) with QR code setup, backup codes, and admin dashboard integration.

## Features Implemented

### 1. **2FA Setup & Management**
- ✅ QR code generation for authenticator apps (Google Authenticator, Authy, etc.)
- ✅ Enable/Disable toggle in admin settings
- ✅ Backup codes generation (10 codes)
- ✅ Backup codes download and copy functionality

### 2. **Security Features**
- ✅ TOTP verification with 2-time-step tolerance (60 seconds)
- ✅ Backup code support for account recovery
- ✅ Secure token storage (hashed in database)
- ✅ Temporary tokens for 2FA verification during login (5-minute expiry)

### 3. **User Experience**
- ✅ Admin settings page with 2FA toggle (`/admin/settings`)
- ✅ QR code display with verification step
- ✅ Backup codes display and management
- ✅ 2FA verification page during login (`/auth/2fa-verify`)
- ✅ Support for both TOTP codes and backup codes

## API Endpoints

### 2FA Setup
- **POST** `/api/auth/2fa/setup` - Generate QR code and backup codes
- **POST** `/api/auth/2fa/verify` - Verify and enable 2FA
- **POST** `/api/auth/2fa/disable` - Disable 2FA (requires verification)
- **GET** `/api/auth/2fa/status` - Get 2FA status
- **POST** `/api/auth/2fa/backup-codes` - Generate new backup codes

### Login Flow
- **POST** `/api/auth/login` - Updated to check for 2FA requirement
- **POST** `/api/auth/2fa/login-verify` - Verify 2FA code during login

## Database Schema Updates

The User model now includes:
```typescript
{
  twoFactorEnabled: boolean (default: false)
  twoFactorSecret: string (select: false) // Base32 encoded secret
  twoFactorBackupCodes: string[] (select: false) // Array of backup codes
}
```

## How It Works

### Setup Flow
1. Admin clicks 2FA toggle in settings
2. System generates TOTP secret and QR code
3. User scans QR code with authenticator app
4. User enters verification code to enable 2FA
5. System stores backup codes (10 codes)

### Login Flow with 2FA
1. User enters email and password
2. System validates credentials
3. If 2FA is enabled:
   - System generates temporary token (5-minute expiry)
   - Redirects to `/auth/2fa-verify`
   - User enters 6-digit code from authenticator app
   - System verifies code and completes login
4. If 2FA is disabled:
   - Normal login flow continues

### Disable Flow
1. Admin clicks 2FA toggle to disable
2. System requires verification code or backup code
3. Upon successful verification, 2FA is disabled
4. Secret and backup codes are cleared

## Files Created/Modified

### New Files
- `src/lib/two-factor.ts` - 2FA utility functions
- `app/api/auth/2fa/setup/route.ts` - Setup endpoint
- `app/api/auth/2fa/verify/route.ts` - Verify endpoint
- `app/api/auth/2fa/disable/route.ts` - Disable endpoint
- `app/api/auth/2fa/status/route.ts` - Status endpoint
- `app/api/auth/2fa/backup-codes/route.ts` - Backup codes endpoint
- `app/api/auth/2fa/login-verify/route.ts` - Login verification endpoint
- `app/admin/settings/page.tsx` - Settings page route
- `src/views/admin/AdminSettings.tsx` - Settings page component
- `app/auth/2fa-verify/page.tsx` - 2FA verification page route
- `src/views/auth/TwoFactorVerifyPage.tsx` - Verification page component

### Modified Files
- `src/models/User.ts` - Added 2FA fields
- `app/api/auth/login/route.ts` - Added 2FA check
- `src/contexts/AuthContext.tsx` - Added 2FA redirect handling
- `src/views/auth/LoginPage.tsx` - Added 2FA redirect
- `src/views/admin/AdminDashboard.tsx` - Added settings link
- `package.json` - Added speakeasy and qrcode packages

## Dependencies Added

```json
{
  "speakeasy": "^2.0.0",
  "qrcode": "^1.5.3",
  "@types/speakeasy": "^2.0.10",
  "@types/qrcode": "^1.5.5"
}
```

## Usage Instructions

### For Admins

1. **Enable 2FA:**
   - Go to `/admin/settings`
   - Toggle the 2FA switch to ON
   - Scan the QR code with your authenticator app
   - Enter the 6-digit code to verify
   - Save your backup codes securely

2. **Disable 2FA:**
   - Go to `/admin/settings`
   - Toggle the 2FA switch to OFF
   - Enter verification code or backup code
   - 2FA will be disabled

3. **Generate New Backup Codes:**
   - Click "Generate New Backup Codes" button
   - Save the new codes (old codes will be invalidated)

### For Users with 2FA Enabled

1. **Login Process:**
   - Enter email and password
   - You'll be redirected to 2FA verification page
   - Enter 6-digit code from authenticator app
   - Or use a backup code if you've lost access

## Security Considerations

✅ **TOTP Standard:** Uses RFC 6238 TOTP standard
✅ **Time Window:** 2-time-step tolerance (60 seconds) for clock drift
✅ **Secret Storage:** Secrets stored securely, not exposed in API responses
✅ **Backup Codes:** One-time use, removed after use
✅ **Temporary Tokens:** 5-minute expiry for login verification
✅ **Rate Limiting:** Existing rate limiting still applies
✅ **Account Locking:** Existing account locking still applies

## Testing

1. Enable 2FA in admin settings
2. Test login with 2FA enabled
3. Test backup code usage
4. Test disable 2FA flow
5. Verify QR code generation
6. Test with authenticator apps (Google Authenticator, Authy, Microsoft Authenticator)

## Future Enhancements

- [ ] SMS-based 2FA option
- [ ] Email-based 2FA option
- [ ] Multiple device support
- [ ] 2FA recovery email
- [ ] 2FA activity log
- [ ] Force 2FA for all admins option








