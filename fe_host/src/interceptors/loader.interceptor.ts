import { inject, Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { LoaderService } from '../services/loader.service';

@Injectable()
export class LoaderInterceptor implements HttpInterceptor {
  private readonly requests: HttpRequest<any>[] = [];
  private readonly loaderService = inject(LoaderService);

  private removeRequest(req: HttpRequest<any>, loading: boolean): void {
    if (!loading) {
      return;
    }

    const index = this.requests.indexOf(req);
    if (index >= 0) {
      this.requests.splice(index, 1);
      this.loaderService.divCountLoading();
      if (this.requests.length <= 0) {
        this.loaderService.isLoading.next(false);
      }
    }
  }

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    let loading = true;
    if ((req.headers.keys() || []).includes('loading')) {
      loading = false;
    }

    if (loading) {
      this.loaderService.start();
      this.requests.push(req);
    }

    return next.handle(req).pipe(
      finalize(() => this.removeRequest(req, loading))
    );
  }
}

