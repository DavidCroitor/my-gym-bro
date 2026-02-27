import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpHeaders, HttpInterceptorFn, HttpRequest } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";

import { catchError, Observable, throwError } from "rxjs";

export function headerInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
  const TOKEN_LOCAL_STORAGE_KEY = "token"
  const authReq = req.clone({
    headers: new HttpHeaders({
      'Content-Type':  'application/json',
      'Authorization': `${localStorage.getItem(TOKEN_LOCAL_STORAGE_KEY)}`
    })
  });

  

  return next(authReq);
}
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        
        router.navigate(['/authentication']);
      }
      return throwError(() => error);
    })
  );
};
