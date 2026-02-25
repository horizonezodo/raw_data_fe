import { ValidationErrors, AbstractControl } from "@angular/forms";

/**
 * Common Angular Validators for EPAS Applications
 */

/**
 * Validate phone number (Vietnamese format)
 * Must start with 0 and have exactly 10 digits
 */
export function epasPhoneValidator(
  control: AbstractControl,
): ValidationErrors | null {
  if (!control.value) return null;
  const value = control.value.toString().trim();
  const phoneRegex = /^0\d{9}$/;
  return phoneRegex.test(value) ? null : { phoneInvalid: true };
}

/**
 * Validate email address
 */
export function epasEmailValidator(
  control: AbstractControl,
): ValidationErrors | null {
  if (!control.value) return null;
  const value = control.value.toString().trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value) ? null : { emailInvalid: true };
}
