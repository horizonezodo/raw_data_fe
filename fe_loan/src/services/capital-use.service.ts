import { PATH } from "@/constants/path.constants";
import { URL_LOAN } from "@/constants/url.constants";
import { CapitalUse } from "@/interfaces/lnm-cfg-capital.interface";
import { Injectable, inject } from "@angular/core";
import { HttpClientService, HttpOptions, ResponseData } from "@epas/core";
import { map } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class CapitalUseService {
  private readonly httpClient = inject(HttpClientService);

  search(pageable: { page: number; size: number; sort?: string }, keyword?: string) {
    const options: HttpOptions = {
      path: PATH.CAPITAL.PAGE,
      url: URL_LOAN,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient.post<ResponseData<CapitalUse[]>>(options).pipe(
      map((response: ResponseData<CapitalUse[]>) => {
        return response;
      })
    );
  }

  getOne(id?: number) {
    const options: HttpOptions = {
      path: PATH.CAPITAL.GET_ONE + '/' + id,
      url: URL_LOAN
    };
    return this.httpClient.get<ResponseData<CapitalUse[]>>(options).pipe(
      map((response: ResponseData<CapitalUse[]>) => {
        return response;
      })
    );
  }

  create(data: CapitalUse) {
    const options: HttpOptions = {
      path: PATH.CAPITAL.CREATE,
      url: URL_LOAN,
      body: data
    };
    return this.httpClient.post<ResponseData<CapitalUse[]>>(options).pipe(
      map((response: ResponseData<CapitalUse[]>) => {
        return response;
      })
    );
  }

  update(data: CapitalUse, id?: number) {
    const options: HttpOptions = {
      path: PATH.CAPITAL.UPDATE + '/' + id,
      url: URL_LOAN,
      body: data
    };
    return this.httpClient.put<ResponseData<CapitalUse[]>>(options).pipe(
      map((response: ResponseData<CapitalUse[]>) => {
        return response;
      })
    );
  }

  delete(id?: number) {
    const options: HttpOptions = {
      path: PATH.CAPITAL.DELETE + '/' + id,
      url: URL_LOAN
    };
    return this.httpClient.delete<ResponseData<CapitalUse[]>>(options).pipe(
      map((response: ResponseData<CapitalUse[]>) => {
        return response;
      })
    );
  }

  downloadExcel(fileName: string, labels: string[], keyword: string) {
    const options: HttpOptions = {
      path: PATH.CAPITAL.EXPORT_EXCEL,
      url: URL_LOAN,
      responseType: 'blob',
      observe: 'response',
      params: {
        fileName: fileName,
        labels: labels,
        keyword: keyword
      },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  allCode() {
    const options: HttpOptions = {
      path: PATH.CAPITAL.GET_ALL_CODE,
      url: URL_LOAN
    };
    return this.httpClient.get<ResponseData<string[]>>(options).pipe(
      map((response: ResponseData<string[]>) => {
        return response;
      })
    );
  }
}
