import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { Organization } from '@/interfaces/organization.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OrganizationService {
  private readonly httpClient = inject(HttpClientService);

  getAllOrganization() {
    const options: HttpOptions = {
      path: PATH.ORGANIZATION.GET_ALL,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Organization[]>>(options).pipe(
      map((res: ResponseData<Organization[]>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }
}
