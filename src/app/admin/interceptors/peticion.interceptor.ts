import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

@Injectable()
export class peticionInterceptor implements HttpInterceptor {
  constructor(private router: Router) {}

  intercept(req: HttpRequest<any>, handler: HttpHandler): Observable<HttpEvent<any>> {
    const token = typeof window !== 'undefined'
      ? window.localStorage.getItem('access_token')
      : null;

    let peticion = req.clone({
      setHeaders: {
        Accept: 'application/json'
      }
    });

    if (token) {
      peticion = peticion.clone({
        setHeaders: {
          Authorization: 'Bearer ' + token
        }
      });
    }

    return handler.handle(peticion).pipe(
      tap({
        error: (error: any) => {
          if (!(error instanceof HttpErrorResponse)) {
            return;
          }
          if (error.status !== 401) {
            return;
          }
          if (req.url.includes('/auth/login')) {
            return;
          }

          if (typeof window !== 'undefined') {
            window.localStorage.removeItem('access_token');
            window.sessionStorage.removeItem('access_token');
            window.localStorage.removeItem('acces_token');
            window.sessionStorage.removeItem('acces_token');
          }
          this.router.navigate(['auth/login']);
        }
      })
    );
  }
}