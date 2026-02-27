import { Component, inject } from '@angular/core';
import {ControlContainer, FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { AuthenticationService } from '../services/authentication.service';
import { confirmPasswordValidator } from './validators';
import { Router, withDebugTracing } from '@angular/router';


@Component({
  selector: 'app-authentication',
  imports: [ReactiveFormsModule],
  template: `
      @if(!isRegisterActive){
      <section class="login-section">
        <form [formGroup]="loginForm" (submit)="onLoginSubmit()">
              <div>
                <label for="email">Email</label>
                <input id="email" type="text" formControlName="email" 
                [class.is-invalid]="loginForm.get('email')?.invalid && (loginForm.get('email')?.dirty || loginForm.get('email')?.touched)">

                @if(this.loginForm.get('email')?.touched && this.loginForm.get('email')?.errors){
                  <div class="error-message">
                    @if(this.loginForm.get('email')?.hasError('required')){
                        This field is required
                    }@else if (this.loginForm.get('email')?.hasError('email')){
                        Enter a valid email address
                    }
                  </div>
                }
              </div>
              <div>
                <label for="password">Password</label>
                <input id="password" type="password" autocomplete="off" formControlName="password"
                  [class.is-invalid]="loginForm.get('password')?.invalid && (loginForm.get('password')?.dirty || loginForm.get('password')?.touched)">
                @if(this.loginForm.get('password')?.touched && this.loginForm.get('password')?.errors){
                  <div class="error-message">
                    @if(this.loginForm.get('password')?.hasError('required')){
                        This field is required
                    }
                  </div>
                }
              </div>
              <button type="submit" > Login </button>
              @if(this.loginForm.errors){
              <div class=error-message>
                {{this.loginForm.errors['loginError'] || 'An error occured during login'}}
              </div>
              }
              <p id="switch-forms-text" (click)="switchForms()">Create account</p>
        </form>
      </section>
      }
      @else{
      <section class="register-section">
        <form [formGroup]="registerForm" (submit)="onRegisterSubmit()">
          <label for="email">Email</label>
          <input id="email" type="text" formControlName="email"
            [class.is-invalid]="registerForm.get('email')?.invalid && (registerForm.get('email')?.dirty || registerForm.get('email')?.touched)">
            @if(this.registerForm.get('email')?.touched && this.registerForm.get('email')?.errors){
              <div class="error-message">
                @if(this.registerForm.get('email')?.hasError('required')){
                    This field is required
                }@else if (this.registerForm.get('email')?.hasError('email')){
                  Enter a valid email adress
                }
              </div>
            }

          <label for="password">Password</label>
          <p class="password-info">Password must be at least 9 characters long and contain a number</p>
          <input id="password" type="password" autocomplete="off" formControlName="password"
            [class.is-invalid]="registerForm.get('password')?.invalid && (registerForm.get('password')?.dirty || registerForm.get('password')?.touched)">
          @if(this.registerForm.get('password')?.touched && this.registerForm.get('password')?.errors){
            <div class="error-message">
              @if(this.registerForm.get('password')?.hasError('required')){
                  This field is required
              }
            </div>
          }

          <label for="confirmPassword">Confirm password</label>
          <input id="confirmPassword" type="password" autocomplete="off" formControlName="confirmPassword"
            [class.is-invalid]="registerForm.get('confirmPassword')?.invalid && (registerForm.get('confirmPassword')?.dirty || registerForm.get('confirmPassword')?.touched)">
          @if(this.registerForm.get('confirmPassword')?.touched && this.registerForm.get('confirmPassword')?.errors){
            <div class="error-message">
              @if(this.registerForm.get('confirmPassword')?.hasError('required')){
                  This field is required
              }
              @if(registerForm.get('confirmPassword')?.errors?.['passwordsDoNotMatch']){
                Passwords do not match
              }
            </div>
          }

          <label for="userRole">User type: </label>

          <select id="userRole" formControlName="userRole" type="text"
          [class.is-invalid]="registerForm.get('userRole')?.invalid && (registerForm.get('userRole')?.dirty || registerForm.get('userRole')?.touched)">
            <option>user</option>
            <option>sala</option>
          </select>
          @if(this.registerForm.get('userRole')?.touched && this.registerForm.get('userRole')?.errors){
            <div class="error-message">
              @if(this.registerForm.get('userRole')?.hasError('required')){
                  This field is required
              }
            </div>
          }
          
          <button type="submit"> Create account </button>
          @if(this.registerForm.errors){
              <div class=error-message>
                {{this.registerForm.errors['registerError'] || 'An error occured during register'}}
              </div>
              }
          <p id="switch-forms-text" (click)="switchForms()">Already have an account</p>
        </form>
      </section>
      }
  `,
  styleUrls: ['./authentication.css']
})
export class Authentication {
  authenticationService = inject(AuthenticationService)
  router = inject(Router);
  TOKEN_LOCAL_STORAGE_KEY = "token"
  USER_DETAILS_LOCAL_STORAGE_KEY = "userDetails"
  isRegisterActive = false;
  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  },{updateOn: "submit"})
  registerForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
    confirmPassword: new FormControl('',[Validators.required]),
    userRole: new FormControl('', [Validators.required]),
  }, {validators: confirmPasswordValidator(), updateOn:"submit"})

  onLoginSubmit() {
  this.loginForm.markAllAsTouched();

  if (!this.loginForm.valid) {
    console.error('Form is invalid, check for errors');
    return;
  }

  this.authenticationService.submitLoginRequest({
    email: this.loginForm.value.email,
    password: this.loginForm.value.password
  }).subscribe(res => {
    if (res.error) {
      this.loginForm.setErrors({ loginError: res.error || 'Login failed' });
      return;
    }

    this.router.navigateByUrl('').then(() => window.location.reload());
  });
}

onRegisterSubmit() {
  this.registerForm.markAllAsTouched();

  if (!this.registerForm.valid) {
    console.error('Form is invalid, check for errors');
    return;
  }

  this.authenticationService.submitRegisterRequest({
    email: this.registerForm.value.email,
    password: this.registerForm.value.password,
    role: this.registerForm.value.userRole
  }).subscribe(res => {
    if (res.error) {
      this.registerForm.setErrors({ registerError: res.error || 'Registration failed' });
      return;
    }

    // After registering, auto-fill login form
    this.switchForms({
      email: this.registerForm.value.email!,
      password: this.registerForm.value.password!
    });
  });
}


  switchForms(autocomplete: {email: string; password: string} = {email: '', password: ''}){
    this.loginForm.setValue(autocomplete)
    this.registerForm.setValue({email: '', password: '',confirmPassword: '', userRole: ''})

    this.loginForm.markAsUntouched()
    this.registerForm.markAsUntouched()
    
    this.loginForm.markAsPristine()
    this.registerForm.markAsPristine()
    
    this.isRegisterActive=!this.isRegisterActive;
  }

  passwordMatchValidator(form: FormGroup){
    const password = form.value.password;
    const confirmPassword = form.value.confirmPassword;
    if (password !== confirmPassword) {
            return { passwordMismatch: true };
        }
        return null;
  }

}
