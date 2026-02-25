import { Injectable, inject } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  ComCfgProcessFileDto,
} from '@epas/core';
import { map, Observable } from 'rxjs';

import { PATH } from '@/constants/path.constants';
import { URL_LOAN } from '@/constants/url.constants';
import { LnmCfgProductDTO, ProductDetailDto } from '@/interfaces/product-process.interface';
import { ProductDetailInfoDTO } from '@/components/product-process/shared/general-info/product-detail-info/product-detail-info.component';

@Injectable({
  providedIn: 'root',
})
export class ProductProcessService {
  private readonly httpClient = inject(HttpClientService);
  listCode() {
    const options: HttpOptions = {
      path: PATH.PRODUCT_INFO.LIST_CODE,
      url: URL_LOAN,
    };
    return this.httpClient.get<ResponseData<any>>(options);
  }

  /**
   * New name (preferred): Search products (list page)
   * Kept `AllData` for backward compatibility with existing components.
   */
  search(
    pageable: { page: number; size: number; sort?: string },
    keyword?: string,
    commonCodes?: string[],
  ) {
    const options: HttpOptions = {
      path: PATH.PRODUCT_INFO.LIST,
      url: URL_LOAN,
      params: {
        keyword,
        page: pageable.page,
        size: pageable.size,
        commonCodes,
      },
    };
    return this.httpClient.post<ResponseData<PageResponse<LnmCfgProductDTO[]>>>(options);
  }

  delete(id?: number) {
    const options: HttpOptions = {
      path: PATH.PRODUCT_INFO.DELETE + '/' + id,
      url: URL_LOAN,
    };
    return this.httpClient.delete<ResponseData<LnmCfgProductDTO>>(options);
  }

  GetOne(id?: number) {
    const options: HttpOptions = {
      path: PATH.PRODUCT_INFO.GET_ONE + '/' + id,
      url: URL_LOAN,
    };

    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((res) => {
        const data = res?.data;
        if (!data) {
          return { ...res, data: undefined as unknown as ProductDetailDto };
        }

        // If BE already returns { profile, files, taskInfo? }, keep as-is
        if (data.profile || data.files || data.taskInfo) {
          return { ...res, data: data as ProductDetailDto };
        }

        // Legacy shape: plain profile object
        return {
          ...res,
          data: { profile: data } as ProductDetailDto,
        };
      }),
    );
  }
  getClassificationList(keyword?: string, pageable?: { page: number; size: number }) {
    const options: HttpOptions = {
      path: PATH.PRODUCT_INFO.LIST_CLASSIFICATION,
      url: URL_LOAN,
      params: {
        keyword,
        page: pageable?.page ?? 0,
        size: pageable?.size ?? 10,
      },
    };
    return this.httpClient.get<
      ResponseData<PageResponse<Array<{ accClassCode?: string; accClassName?: string }>>>
    >(options);
  }

  getAccountStructureList(pageable?: { page: number; size: number }) {
    const options: HttpOptions = {
      path: PATH.PRODUCT_INFO.LIST_ACCOUNT_STRUCTURE,
      url: URL_LOAN,
      params: {
        page: pageable?.page ?? 0,
        size: pageable?.size ?? 10,
      },
    };
    return this.httpClient.get<
      ResponseData<PageResponse<Array<{ accStructureCode?: string; accStructureName?: string }>>>
    >(options);
  }
  exportExcel(data: LnmCfgProductDTO[]): Observable<Blob> {
    return this.httpClient.post({
      path: PATH.PRODUCT_INFO.EXPORT_EXCEL,
      url: URL_LOAN,
      body: data,
      responseType: 'blob',
    });
  }

  exportDetail(data: ProductDetailInfoDTO[]): Observable<Blob> {
    return this.httpClient.post({
      path: PATH.PRODUCT_INFO.EXPORT_DETAIL,
      url: URL_LOAN,
      body: data,
      responseType: 'blob',
    });
  }

  getProcessFiles(processTypeCode: string) {
    const options: HttpOptions = {
      path: `${PATH.PROCESS.PROCESS_FILES}/${processTypeCode}`,
      url: URL_LOAN,
    };
    return this.httpClient.get<ResponseData<ComCfgProcessFileDto[]>>(options).pipe(
      map((response: ResponseData<ComCfgProcessFileDto[]>) => {
        return response;
      }),
    );
  }
}
