import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { Client, ClientRq } from '@/interfaces/client.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData, ToastService } from '@epas/core';
import { BehaviorSubject, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ClientsService {
  isClientSecret = new BehaviorSubject<any>(null);
  currentClientSecret = this.isClientSecret.asObservable();
  private readonly httpClient = inject(HttpClientService);
  private readonly toastService = inject(ToastService);
  changeIsClientSecret(secret: any): void {
    this.isClientSecret.next(secret);
  }
  fetchClientSecret(id: string): void {
    const options: HttpOptions = {
      path: PATH.CLIENT.GET_ONE + '/' + id,
      url: URL_COMMON,
    };

    this.httpClient.get<ResponseData<any>>(options).subscribe({
      next: (res) => {
        if (res?.data) {
          this.changeIsClientSecret(res.data);
        }
      },
      error: () => {
        this.toastService.showError('Lỗi lấy client secret', 'Lỗi');
      },
    });
  }
  findAll() {
    const options: HttpOptions = {
      path: PATH.CLIENT.GET_ALL,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Client[]>>(options).pipe(
      map((response: ResponseData<Client[]>) => {
        return response;
      }),
    );
  }

  findOne(id: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT.GET_ONE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  create(data: ClientRq) {
    const options: HttpOptions = {
      path: PATH.CLIENT.CREATE,
      url: URL_COMMON,
      body: data,
    };
    return this.httpClient.post<ResponseData<Client>>(options).pipe(
      map((response: ResponseData<Client>) => {
        return response;
      }),
    );
  }

  update(id: string, data: ClientRq) {
    const options: HttpOptions = {
      path: PATH.CLIENT.UPDATE + '/' + id,
      url: URL_COMMON,
      body: data,
    };
    return this.httpClient.put<ResponseData<Client>>(options).pipe(
      map((response: ResponseData<Client>) => {
        return response;
      }),
    );
  }

  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT.DELETE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<Client>>(options).pipe(
      map((response: ResponseData<Client>) => {
        return response;
      }),
    );
  }
}
