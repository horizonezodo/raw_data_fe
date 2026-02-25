import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  ToastService,
} from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_CRM } from '@/constants/url.constant';
import {
  CustomerSearchRequestDto,
  CustomerSearchResultDTO,
  CustomerRelationDetailDTO,
} from '@/interfaces/customer-search.interface';
import { CustomerInfoDto } from '@/interfaces/customer-info.interface';
import { CustomerProfileDto } from '@/interfaces/customer-register.interface';

@Injectable({
  providedIn: 'root',
})
export class CustomerInfoService {
  private readonly httpClient = inject(HttpClientService);
  private readonly toastService = inject(ToastService);

  search(body: CustomerSearchRequestDto, pageIndex: number = 0, pageSize: number = 10) {
    const options: HttpOptions = {
      path: PATH.CUSTOMER_INFO.SEARCH,
      url: URL_CRM,
      body: body, // Gửi Dto @RequestBody
      params: {
        // Gửi page/size query params
        page: pageIndex.toString(),
        size: pageSize.toString(),
      },
    };

    // 1. Nhận về ResponseData bọc PageResponse
    return this.httpClient
      .post<ResponseData<PageResponse<CustomerSearchResultDTO[]>>>(options)
      .pipe(
        // 2. Lấy data (PageResponse) ra để trả về cho Component
        map((response) => response.data),
      );
  }

  exportExcel(
    body: CustomerSearchRequestDto,
    type: string = 'all',
    pageIndex: number = 0,
    pageSize: number = 10,
  ) {
    const options: HttpOptions = {
      path: PATH.CUSTOMER_INFO.EXPORT_EXCEL,
      url: URL_CRM,
      responseType: 'blob', // Quan trọng để nhận file
      body: body,
      params: {
        type,
        page: pageIndex.toString(),
        size: pageSize.toString(),
      },
    };
    return this.httpClient.post<Blob>(options);
  }

  getRelnDetail(customerCode: string) {
    const options: HttpOptions = {
      path: `${PATH.CUSTOMER_INFO.GET_RELN_DETAIL}/${customerCode}`,
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<CustomerRelationDetailDTO>>(options).pipe(
      map((response: ResponseData<CustomerRelationDetailDTO>) => {
        return response;
      }),
    );
  }

  getAll(keyword: string, pageIndex: number = 0, pageSize: number = 10) {
    const options: HttpOptions = {
      path: PATH.CUSTOMER_INFO.GET_ALL,
      params: {
        keyword,
        page: pageIndex.toString(),
        size: pageSize.toString(),
      },
      url: URL_CRM,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CustomerRelationDetailDTO[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CustomerRelationDetailDTO[]>>) => {
          return response.data;
        }),
      );
  }

  getDetail(customerCode: string) {
    const options: HttpOptions = {
      path: `${PATH.CUSTOMER_INFO.GET_DETAIL}/${customerCode}`,
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<CustomerInfoDto>>(options).pipe(
      map((response: ResponseData<CustomerInfoDto>) => {
        return response.data;
      }),
    );
  }

  /**
   * Tải mẫu hồ sơ khách hàng
   */
  getCustomerTemplate(body: CustomerProfileDto): Observable<Blob> {
    return this.httpClient.post<Blob>({
      path: PATH.CUSTOMER_INFO.GET_CUSTOMER_TEMPLATE,
      body,
      url: URL_CRM,
      responseType: 'blob',
    });
  }

  downloadCustomerTemplateFile(profile: CustomerProfileDto): void {
    this.getCustomerTemplate(profile).subscribe({
      next: (blob: Blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Don_Dang_Ky_KH_${profile.basicInfo?.customerName || 'Export'}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading template:', err);
        this.toastService.showError('Lỗi khi tải mẫu đơn', 'Lỗi');
      },
    });
  }
}
