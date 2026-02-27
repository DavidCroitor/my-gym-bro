import { AbstractControl, ValidatorFn, ValidationErrors, FormGroup } from '@angular/forms'

export function confirmPasswordValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const passwordControl = group.get('password');
    const confirmPasswordControl = group.get('confirmPassword');

    if (!passwordControl || !confirmPasswordControl || !passwordControl.value || !confirmPasswordControl.value) {
      return null;
    }

    if (passwordControl.value !== confirmPasswordControl.value) {
      confirmPasswordControl.setErrors({ passwordsDoNotMatch: true });
      return { passwordsDoNotMatch: true }; 
    }
    if (confirmPasswordControl.hasError('passwordsDoNotMatch')) {
      confirmPasswordControl.setErrors(null);
    }
    return null;
  };
}