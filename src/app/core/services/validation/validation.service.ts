import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export interface ValidationRule {
  name: string;
  message: string;
  validator: ValidatorFn;
}

@Injectable({
  providedIn: 'root'
})
export class ValidationService {
  
  // Common validation rules
  static getValidationRules(): { [key: string]: ValidationRule[] } {
    return {
      name: [
        {
          name: 'required',
          message: 'Name is required',
          validator: this.required()
        },
        {
          name: 'minlength',
          message: 'Name must be at least 2 characters long',
          validator: this.minLength(2)
        },
        {
          name: 'maxlength',
          message: 'Name must not exceed 50 characters',
          validator: this.maxLength(50)
        },
        {
          name: 'pattern',
          message: 'Name can only contain letters and spaces',
          validator: this.namePattern()
        }
      ],
      email: [
        {
          name: 'required',
          message: 'Email is required',
          validator: this.required()
        },
        {
          name: 'email',
          message: 'Please enter a valid email address',
          validator: this.email()
        }
      ],
      password: [
        {
          name: 'required',
          message: 'Password is required',
          validator: this.required()
        },
        {
          name: 'minlength',
          message: 'Password must be at least 8 characters long',
          validator: this.minLength(8)
        },
        {
          name: 'pattern',
          message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
          validator: this.passwordPattern()
        }
      ],
      phone: [
        {
          name: 'required',
          message: 'Phone number is required',
          validator: this.required()
        },
        {
          name: 'pattern',
          message: 'Please enter a valid phone number',
          validator: this.phonePattern()
        }
      ],
      confirmPassword: [
        {
          name: 'required',
          message: 'Please confirm your password',
          validator: this.required()
        }
      ]
    };
  }

  // Basic validators
  static required(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value === null || value === undefined || value === '') {
        return { required: true };
      }
      return null;
    };
  }

  static minLength(min: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value && value.length < min) {
        return { minlength: { requiredLength: min, actualLength: value.length } };
      }
      return null;
    };
  }

  static maxLength(max: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value && value.length > max) {
        return { maxlength: { requiredLength: max, actualLength: value.length } };
      }
      return null;
    };
  }

  static email(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value) {
        const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailPattern.test(value)) {
          return { email: true };
        }
      }
      return null;
    };
  }

  static namePattern(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value) {
        const namePattern = /^[a-zA-Z\s]+$/;
        if (!namePattern.test(value)) {
          return { pattern: true };
        }
      }
      return null;
    };
  }

  static passwordPattern(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value) {
        const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
        if (!passwordPattern.test(value)) {
          return { pattern: true };
        }
      }
      return null;
    };
  }

  static phonePattern(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value) {
        const phonePattern = /^(\+20|0)?1[0-9]{9}$/;
        if (!phonePattern.test(value)) {
          return { pattern: true };
        }
      }
      return null;
    };
  }

  static passwordMatch(passwordControlName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const password = control.parent?.get(passwordControlName)?.value;
      const confirmPassword = control.value;
      
      if (password && confirmPassword && password !== confirmPassword) {
        return { passwordMismatch: true };
      }
      return null;
    };
  }

  // Get error message for a specific field
  getErrorMessage(control: AbstractControl, fieldName: string): string {
    if (control.errors) {
      const rules = ValidationService.getValidationRules()[fieldName];
      if (rules) {
        for (const rule of rules) {
          if (control.errors[rule.name]) {
            return rule.message;
          }
        }
      }
      
      // Special case for password mismatch
      if (control.errors['passwordMismatch']) {
        return 'Passwords do not match';
      }
    }
    return '';
  }

  // Check if field has error
  hasError(control: AbstractControl): boolean {
    return !!(control.errors && control.touched);
  }

  // Get first error key
  getFirstErrorKey(control: AbstractControl): string | null {
    if (control.errors) {
      return Object.keys(control.errors)[0];
    }
    return null;
  }
}
