import { inject, Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { ErrorsCustomService, AuthService } from '../services';
import { ErrorDialog } from '../models';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private readonly errorsCustomService = inject(ErrorsCustomService);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let exception = true;
    const headerKeys = req.headers?.keys() || [];
    if (headerKeys.includes('exception')) {
      exception = false;
    }

    return next
      .handle(req)
      .pipe(catchError((error: HttpErrorResponse) => {
        return this.handleError(error, exception);
      }));
  }

  private handleError(error: HttpErrorResponse, exception: boolean): Observable<never> {
    // Luôn xử lý các status error quan trọng (401, 403, 502) bất kể exception flag
    const statusError = this.handleStatusError(error);
    if (statusError) {
      return statusError;
    }

    // Chỉ hiển thị error dialog khi exception = true
    if (exception) {
      this.handleErrorDialog(error);
    }

    return throwError(() => new Error(error?.message || 'Không thể kết nối tới Server'));
  }

  private handleStatusError(error: HttpErrorResponse): Observable<never> | null {
    if (error.status === 401) {
      // Gọi logout để xóa token và dữ liệu trong localStorage
      this.authService.logout();
      return throwError(() => new Error('Unauthorized'));
    }

    if (error.status === 0 && typeof navigator !== 'undefined' && !navigator.onLine) {
      this.router.navigate(['/error/502']);
      return throwError(() => new Error('Network Offline'));
    }

    if (error.status === 403) {
      this.router.navigate(['/error/403']);
      return throwError(() => new Error('Forbidden'));
    }

    if (error.status === 502) {
      this.router.navigate(['/error/502']);
      return throwError(() => new Error('Bad Gateway'));
    }

    return null;
  }

  private handleErrorDialog(error: HttpErrorResponse): void {
    let msg: string | undefined;
    let requestId: string | undefined;

    if (error?.error?.data) {
      const errorData = error.error.data;

      if (typeof errorData === 'object') {
        msg = Object.entries(errorData)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n');
      } else {
        msg = errorData;
      }
    }

    if (!msg && error?.error?.message) {
      msg = error.error.message;
      requestId = error.error.requestId;
    }

    if (error?.error) {
      const dialog: ErrorDialog = {
        title: 'Thông báo',
        content: msg,
        requestId,
      };

      this.errorsCustomService.openDialog(dialog);
    }
  }
}
