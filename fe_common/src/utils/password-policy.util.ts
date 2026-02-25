import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { SecurityConfig } from '@/interfaces/setting.interface';

/**
 * ValidatorFn that enforces security config rules and returns
 * the same error keys used by existing password inputs.
 */
export const passwordPolicyValidator = (policy: SecurityConfig): ValidatorFn => {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return { required: true };

    const errors: ValidationErrors = {};

    if (policy.minLength && value.length < policy.minLength) {
      errors['minlength'] = { requiredLength: policy.minLength, actualLength: value.length };
    }
    if (policy.requireLowerCase && !/[a-z]/.test(value)) {
      errors['lowercase'] = true;
    }
    if (policy.requireUpperCase && !/[A-Z]/.test(value)) {
      errors['uppercase'] = true;
    }
    if (policy.requireDigit && !/\d/.test(value)) {
      errors['digit'] = true;
    }
    if (policy.requireSpecialChar && !/[^A-Za-z0-9]/.test(value)) {
      errors['specialChar'] = true;
    }

    return Object.keys(errors).length ? errors : null;
  };
};

/**
 * Helper to build the validator list for a password control.
 */
export const buildPasswordValidators = (policy: SecurityConfig): ValidatorFn[] => [
  Validators.required,
  passwordPolicyValidator(policy),
];
