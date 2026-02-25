import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import {
  FacInfAccDetailDto,
  FacInfAccDtoRes,
  FacInfAccRequest,
  FacInfAccSearchDto,
  GenerateAccNoDto,
} from '@/interfaces/fac-inf-acc.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FacInfAccService {
  private readonly httpClient = inject(HttpClientService);

  search(accScope: string[], params: FacInfAccSearchDto) {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.SEARCH,
      url: URL_FAC,
      params: {
        accScope,
        params,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  getDetail(id: string) {
    const options: HttpOptions = {
      path: `${PATH.FAC_INF_ACC.DETAIL}/${id}`,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<FacInfAccDetailDto>>(options).pipe(
      map((response: ResponseData<FacInfAccDetailDto>) => {
        return response;
      }),
    );
  }

  generateAccNo(params: GenerateAccNoDto) {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.GENERATE_ACC_NO,
      url: URL_FAC,
      body: {
        orgCode: params.orgCode,
        domainCode: params.domainCode,
        accScope: params.accScope,
        currencyCode: params.currencyCode,
      },
    };
    return this.httpClient.post<ResponseData<{ accNo: string }>>(options).pipe(
      map((response: ResponseData<{ accNo: string }>) => {
        return response;
      }),
    );
  }

  create(req: FacInfAccRequest) {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.CREATE,
      url: URL_FAC,
      body: req,
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  update(req: FacInfAccRequest) {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.UPDATE,
      url: URL_FAC,
      body: req,
    };
    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  delete(accNo: string) {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.DELETE,
      url: URL_FAC,
      params: {
        accNo,
      },
    };
    return this.httpClient.delete<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  exportExcel() {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.EXPORT_EXCEL,
      url: URL_FAC,
      responseType: 'blob',
      observe: 'response',
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getAllByOrgCode(orgCode: string) {
    const options: HttpOptions = {
      path: `${PATH.FAC_INF_ACC.GET_BY_ORG_CODE}`,
      url: URL_FAC,
      params: { orgCode },
    };
    return this.httpClient.get<ResponseData<FacInfAccDetailDto[]>>(options).pipe(
      map((response: ResponseData<FacInfAccDetailDto[]>) => {
        return response;
      }),
    );
  }

  getByAccNo(accNo: string) {
    const options: HttpOptions = {
      path: `${PATH.FAC_INF_ACC.GET_BY_ACC_NO}`,
      url: URL_FAC,
      params: { accNo },
    };
    return this.httpClient.get<ResponseData<FacInfAccDetailDto>>(options).pipe(
      map((response: ResponseData<FacInfAccDetailDto>) => {
        return response;
      }),
    );
  }

  getAccNo(accClassCode?: string, orgCode?: string) {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.GET_ACC_NO,
      url: URL_FAC,
      params: {
        accClassCode: accClassCode,
        orgCode: orgCode,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  getAllByAccNo(accNo?: string) {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.GET_ALL_BY_ACC_NO,
      url: URL_FAC,
      params: {
        accNo: accNo,
      },
    };
    return this.httpClient.get<ResponseData<FacInfAccDtoRes>>(options).pipe(
      map((response: ResponseData<FacInfAccDtoRes>) => {
        return response;
      }),
    );
  }

  getAccClasses() {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.GET_ACC_CLASSES,
      url: URL_FAC,
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getAccounts(accClassCode: string, orgCode: string) {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC.GET_ACCOUNTS,
      url: URL_FAC,
      params: {
        accClassCode,
        orgCode,
      },
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
