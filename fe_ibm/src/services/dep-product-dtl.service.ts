import { PATH } from '@/constants/path.constant';
import { URL_IBM } from '@/constants/url.constant';
import { DepProductDtlModel } from '@/interfaces/dep-product-dtl.interface';
import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DepProductDtlService {
  constructor(private readonly httpClient: HttpClientService) {}


  search(keyword: string, 
         pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.SEARCH,
      url: URL_IBM,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient.post<ResponseData<PageResponse<DepProductDtlModel[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<DepProductDtlModel[]>>) => {
        return response;
      }),
    );
  }

  create(data: DepProductDtlModel) {
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.CREATE,
      url: URL_IBM,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<DepProductDtlModel[]>>(options).pipe(
      map((response: ResponseData<DepProductDtlModel[]>) => {
        return response;
      }),
    );
  }

  update(data: DepProductDtlModel, DepProductDtlCode: string) {
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.UPDATE + '/' + DepProductDtlCode,
      url: URL_IBM,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<DepProductDtlModel[]>>(options).pipe(
      map((response: ResponseData<DepProductDtlModel[]>) => {
        return response;
      }),
    );
  }

  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.DEP_PRODUCT.DELETE + '/' + id,
      url: URL_IBM,
    };
    return this.httpClient.delete<ResponseData<DepProductDtlModel[]>>(options).pipe(
      map((response: ResponseData<DepProductDtlModel[]>) => {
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
