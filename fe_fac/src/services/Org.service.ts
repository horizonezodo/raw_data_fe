
import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { OrgModel } from '@/interfaces/Org.interface';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OrgService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.ORG.GET_ALL,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<OrgModel[]>>(options).pipe(
      map((response: ResponseData<OrgModel[]>) => {
        return response;
      }),
    );
  }
}
