import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  url='http://localhost:4001/user'
  TOKEN_LOCAL_STORAGE_KEY = "token"
  USER_DETAILS_LOCAL_STORAGE_KEY = "userDetails"
   http= inject(HttpClient);
  
  submitLoginRequest(data: any): Observable<any> {
    return this.http.post<any>(`${this.url}/login`, data, {
      headers: { 'Content-Type': 'application/json' }
    }).pipe(
      map(res => {
        if (res.error) {
          return { error: 'Invalid credentials' };
        }
           localStorage.setItem(this.TOKEN_LOCAL_STORAGE_KEY, res.token);
        
        localStorage.setItem(this.USER_DETAILS_LOCAL_STORAGE_KEY, JSON.stringify(res.user));

        return res;
      }),
      catchError(err => {
        console.error('Login error:', err);
        return of({ error: 'Something went wrong' });
      })
    );
  }

   submitRegisterRequest(data: any): Observable<any> {
    return this.http.post<any>(`${this.url}/register`, data, {
      headers: { 'Content-Type': 'application/json' }
    }).pipe(
      map(res => {
        if (res.error) {
          return { error: res.error };
        }
        return res;
      }),
      catchError(err => {
        console.error('Register error:', err);
        return of({ error: 'Something went wrong' });
      })
    );
  }


  logout(){
    localStorage.removeItem(this.TOKEN_LOCAL_STORAGE_KEY);
    localStorage.removeItem(this.USER_DETAILS_LOCAL_STORAGE_KEY);
  }

  isAuthenticated(){
    return localStorage.getItem(this.TOKEN_LOCAL_STORAGE_KEY) != null && localStorage.getItem(this.USER_DETAILS_LOCAL_STORAGE_KEY) != null;
  }
  isOfRoleGym(){
    if(!this.isAuthenticated()){
      return false;
    }
    const userDetails=JSON.parse(localStorage.getItem(this.USER_DETAILS_LOCAL_STORAGE_KEY) ?? '');
    return userDetails.role.display==='sala';
  }

  isOfRoleUser(){
    if(!this.isAuthenticated()){
      return false;
    }
    const userDetails = JSON.parse(localStorage.getItem(this.USER_DETAILS_LOCAL_STORAGE_KEY) ?? '');
    return userDetails.role.display==='user';
  }
  get userEmail() {
    const user = JSON.parse(localStorage.getItem(this.USER_DETAILS_LOCAL_STORAGE_KEY)?? '');
    return user.email; 

  }
  get userRole() {
    const user = JSON.parse(localStorage.getItem(this.USER_DETAILS_LOCAL_STORAGE_KEY)?? '');
    return user.role.display;
  }

  get token() {
    return localStorage.getItem(this.TOKEN_LOCAL_STORAGE_KEY);
  }
}
