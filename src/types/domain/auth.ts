import { BaseEntity } from '../common';

// User types for Paparazzi Photography Platform
export type UserRole = 'admin' | 'user';

export interface User extends BaseEntity {
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
  name?: string;
  phone?: string;
}

// Authentication request/response types
export interface LoginRequest {
  email: string;
  password: string;
}

// Simple signup request that matches API format
export interface SignupRequest {
  email: string;
  password: string;
  password_confirmation: string;
  role: UserRole;
}

// API Error response type for validation errors
export interface ApiValidationError {
  success: false;
  message: string;
  errors: {
    [field: string]: string[];
  };
}

// Simple auth response - single token system
export interface AuthResponse {
  user: User;
  token: string; // Single token for all requests
  redirect_to?: string;
}

// Admin-specific user interface to match API response
export interface AdminUser extends BaseEntity {
  email: string;
  role: 'admin';
  role_label: string;
  phone: string | null;
  status: string;
  status_label: string;
  email_verified_at: string | null;
}

// Admin-specific auth response to match API structure
export interface AdminAuthResponse {
  admin: AdminUser;
  token: string;
  redirect_to: string; // Admin dashboard redirect
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordRequest {
  email: string;
}

export interface ResetPasswordConfirmRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

// Profile API Response Types (from /profile endpoint)
export interface ProfileUser extends BaseEntity {
  email: string;
  role: UserRole;
  role_label: string;
  phone: string | null;
  status: string;
  status_label: string;
  email_verified_at: string | null;
}

export interface ProfileResponse {
  user: ProfileUser;
  redirect_to: string;
}