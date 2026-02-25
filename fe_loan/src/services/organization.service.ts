import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { URL_LOAN } from '@/constants/url.constants';
import { PATH } from '@/constants/path.constants';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';

@Injectable({
  providedIn: 'root',
})
export class OrganizationService {
  constructor(private readonly httpClient: HttpClientService) { }

  getAll() {
    const options: HttpOptions = {
      path: PATH.ORGANIZATION.GET_ALL,
      url: URL_LOAN,
    };
    return this.httpClient.get<ResponseData<ComInfOrganizationModel[]>>(options).pipe(
      map((response: ResponseData<ComInfOrganizationModel[]>) => {
        return response;
      })
    );
  }
}
