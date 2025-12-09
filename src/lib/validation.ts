// Validation utilities for forms

export interface ValidationResult {
  isValid: boolean;
  message: string;
}

// Email validation
export function validateEmail(email: string): ValidationResult {
  if (!email) {
    return { isValid: false, message: "Email is required" };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, message: "Please enter a valid email address" };
  }
  
  if (email.length > 254) {
    return { isValid: false, message: "Email is too long" };
  }
  
  return { isValid: true, message: "Valid email" };
}

// Password validation
export interface PasswordValidation {
  isValid: boolean;
  checks: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSpecialChar: boolean;
  };
  strength: "weak" | "fair" | "good" | "strong";
  message: string;
}

export function validatePassword(password: string): PasswordValidation {
  const checks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
  
  const passedChecks = Object.values(checks).filter(Boolean).length;
  
  let strength: "weak" | "fair" | "good" | "strong" = "weak";
  let message = "Password is too weak";
  
  if (passedChecks >= 5) {
    strength = "strong";
    message = "Strong password";
  } else if (passedChecks >= 4) {
    strength = "good";
    message = "Good password";
  } else if (passedChecks >= 3) {
    strength = "fair";
    message = "Fair password - add more variety";
  } else {
    strength = "weak";
    message = "Weak password - needs improvement";
  }
  
  const isValid = checks.minLength && passedChecks >= 3;
  
  return { isValid, checks, strength, message };
}

// Name validation
export function validateName(name: string): ValidationResult {
  if (!name) {
    return { isValid: false, message: "Name is required" };
  }
  
  if (name.trim().length < 2) {
    return { isValid: false, message: "Name must be at least 2 characters" };
  }
  
  if (name.length > 50) {
    return { isValid: false, message: "Name must be less than 50 characters" };
  }
  
  if (!/^[a-zA-Z\s'-]+$/.test(name)) {
    return { isValid: false, message: "Name can only contain letters, spaces, hyphens and apostrophes" };
  }
  
  return { isValid: true, message: "Valid name" };
}

// First name validation
export function validateFirstName(firstName: string): ValidationResult {
  if (!firstName) {
    return { isValid: false, message: "First name is required" };
  }
  
  if (firstName.trim().length < 1) {
    return { isValid: false, message: "First name is required" };
  }
  
  if (firstName.length > 50) {
    return { isValid: false, message: "First name cannot exceed 50 characters" };
  }
  
  if (!/^[a-zA-Z\s'-]+$/.test(firstName)) {
    return { isValid: false, message: "First name can only contain letters, spaces, hyphens and apostrophes" };
  }
  
  return { isValid: true, message: "Valid first name" };
}

// Last name validation
export function validateLastName(lastName: string): ValidationResult {
  if (!lastName) {
    return { isValid: false, message: "Last name is required" };
  }
  
  if (lastName.trim().length < 1) {
    return { isValid: false, message: "Last name is required" };
  }
  
  if (lastName.length > 50) {
    return { isValid: false, message: "Last name cannot exceed 50 characters" };
  }
  
  if (!/^[a-zA-Z\s'-]+$/.test(lastName)) {
    return { isValid: false, message: "Last name can only contain letters, spaces, hyphens and apostrophes" };
  }
  
  return { isValid: true, message: "Valid last name" };
}

// Confirm password validation
export function validateConfirmPassword(password: string, confirmPassword: string): ValidationResult {
  if (!confirmPassword) {
    return { isValid: false, message: "Please confirm your password" };
  }
  
  if (password !== confirmPassword) {
    return { isValid: false, message: "Passwords do not match" };
  }
  
  return { isValid: true, message: "Passwords match" };
}

// Get strength color for UI
export function getStrengthColor(strength: PasswordValidation["strength"]): string {
  switch (strength) {
    case "strong":
      return "bg-green-500";
    case "good":
      return "bg-blue-500";
    case "fair":
      return "bg-yellow-500";
    case "weak":
    default:
      return "bg-red-500";
  }
}

export function getStrengthWidth(strength: PasswordValidation["strength"]): string {
  switch (strength) {
    case "strong":
      return "w-full";
    case "good":
      return "w-3/4";
    case "fair":
      return "w-1/2";
    case "weak":
    default:
      return "w-1/4";
  }
}

