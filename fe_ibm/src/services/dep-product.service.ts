import { PATH } from '@/constants/path.constant';
import { URL_IBM } from '@/constants/url.constant';
import { DepProductModel } from '@/interfaces/dep-product.interface';
import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DepProductService {
  constructor(private readonly httpClient: HttpClientService) {}


  search(keyword: string, ibmDepProductTypeCode: string[],
         pageable: { page: number; size: number; sort?: string }) {
    let params = new HttpParams()
      .set('keyword', keyword || '')
      .set('page', pageable.page)
      .set('size', pageable.size);

    for (const code of ibmDepProductTypeCode) {
      params = params.append('ibmDepProductTypeCode', code);
    }
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.SEARCH,
      url: URL_IBM,
      params: params,
    };
    return this.httpClient.get<ResponseData<PageResponse<DepProductModel[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<DepProductModel[]>>) => {
        return response;
      }),
    );
  }

  detail(ibmDepProductCode: string) {
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.DETAIL + '/' + ibmDepProductCode,
      url: URL_IBM,
    };
    return this.httpClient.get<ResponseData<PageResponse<DepProductModel>>>(options).pipe(
      map((response: ResponseData<PageResponse<DepProductModel>>) => {
        return response;
      }),
    );
  }

  create(data: DepProductModel) {
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.CREATE,
      url: URL_IBM,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<DepProductModel[]>>(options).pipe(
      map((response: ResponseData<DepProductModel[]>) => {
        return response;
      }),
    );
  }

  update(data: DepProductModel, depProductCode: string) {
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.UPDATE + '/' + depProductCode,
      url: URL_IBM,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<DepProductModel[]>>(options).pipe(
      map((response: ResponseData<DepProductModel[]>) => {
        return response;
      }),
    );
  }

  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.DELETE + '/' + id,
      url: URL_IBM,
    };
    return this.httpClient.delete<ResponseData<DepProductModel[]>>(options).pipe(
      map((response: ResponseData<DepProductModel[]>) => {
        return response;
      }),
    );
  }

  export(fileName: string) {
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.EXPORT_EXCEL,
      url: URL_IBM,
      params: {
        fileName: fileName,
      },
      responseType: 'blob',
      observe: 'response',
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

}
