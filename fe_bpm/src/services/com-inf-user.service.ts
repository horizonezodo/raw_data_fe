import { ComInfUser } from '@/interfaces/com-cfg-rule.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class ComInfUserService {
  private readonly http = inject(HttpClientService);

  findAll() {
    const options: HttpOptions = {
      path: PATH.USER.GET_ALL,
      url: URL_BPM,
      body: {},
    };
    return this.http.get<ResponseData<ComInfUser[]>>(options).pipe(
      map((res: ResponseData<ComInfUser[]>) => {
        // Map fullname từ firstName + lastName
        if (res.data && Array.isArray(res.data)) {
          res.data = res.data.map(user => ({
            ...user,
            fullname: this.buildFullname(user.firstName, user.lastName),
          }));
        }
        return res;
      }),
    );
  }

  /**
   * Tạo fullname từ firstName và lastName
   */
  private buildFullname(firstName?: string, lastName?: string): string {
    const first = firstName?.trim() || '';
    const last = lastName?.trim() || '';
    return `${first} ${last}`.trim();
  }
}
