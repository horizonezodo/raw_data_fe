import { FormControl, ValidatorFn } from '@angular/forms';

export function createControl<T = any>(
  value: T,
  validators: ValidatorFn[] = [],
  errorMessages: Record<string, string> = {}
): FormControl {
  const control = new FormControl<T>(value, validators);
  (control as any).errorMessages = errorMessages;
  return control;
}
