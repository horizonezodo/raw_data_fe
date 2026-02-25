import { PATH } from '@/constants/path.constant';
import { inject, Injectable } from '@angular/core';
import {
  ExportExcelRequest,
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@epas/core';
import { map } from 'rxjs';
import { URL_FAC } from '@/constants/url.constant';
import {
  AccountEntry,
  AccountEntryDtl,
  AccountEntrySearch, AccountProcess, AcctEntrySearchDetail
} from '@/interfaces/account-entry.interface';

@Injectable({
  providedIn: 'root',
})
export class AccountEntryService {
  private readonly httpClient = inject(HttpClientService);

  list() {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.GET_ALL,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<AccountEntry[]>>(options).pipe(
      map((response: ResponseData<AccountEntry[]>) => {
        return response;
      }),
    );
  }

  search(data: AccountEntrySearch, pageable: { page: number; size: number; sort?: [] }) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.SEARCH,
      url: URL_FAC,
      params: {
        page: pageable.page,
        size: pageable.size,
        sort: ['isActive,desc', 'orgCode,asc', 'moduleCode,asc', 'processTypeCode,asc'],
      },
      body: {
        ...data,
      },
    };
    return this.httpClient.post<ResponseData<PageResponse<AccountEntry[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<AccountEntry[]>>) => {
        return response;
      }),
    );
  }

  detail(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.DETAIL + '/' + TitleCode,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<AccountEntry[]>>(options).pipe(
      map((response: ResponseData<AccountEntry[]>) => {
        return response;
      }),
    );
  }

  create(data: AccountProcess) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.CREATE,
      url: URL_FAC,
      body: data,
    };
    return this.httpClient.post<ResponseData<AccountProcess>>(options).pipe(
      map((response: ResponseData<AccountProcess>) => {
        return response;
      }),
    );
  }

  createDetail(data: AccountEntryDtl[]) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.CREATE_DETAIL,
      url: URL_FAC,
      body: data,
    };
    return this.httpClient.post<ResponseData<AccountEntryDtl[]>>(options).pipe(
      map((response: ResponseData<AccountEntryDtl[]>) => {
        return response;
      }),
    );
  }

  update(data: AccountProcess) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.UPDATE,
      url: URL_FAC,
      body: data,
    };
    return this.httpClient.put<ResponseData<AccountProcess>>(options).pipe(
      map((response: ResponseData<AccountProcess>) => {
        return response;
      }),
    );
  }

  delete(
    processTypeCode: string,
    orgCode: string,
    pageable: { page: number; size: number; sort?: [] },
  ) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.DELETE,
      url: URL_FAC,
      params: {
        processTypeCode: processTypeCode,
        orgCode: orgCode,
        params: {
          page: pageable.page,
          size: pageable.size,
          sort: [],
        },
      },
    };
    return this.httpClient.delete<ResponseData<AccountEntry[]>>(options).pipe(
      map((response: ResponseData<AccountEntry[]>) => {
        return response;
      }),
    );
  }

  export(data: ExportExcelRequest) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.EXPORT_EXCEL,
      url: URL_FAC,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getListDetail(data: AcctEntrySearchDetail, pageable: { page: number; size: number; sort?: [] }) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.LIST_DETAIL,
      url: URL_FAC,
      params: {
        page: pageable.page,
        size: pageable.size,
        sort: [],
      },
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<PageResponse<AccountEntry[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<AccountEntry[]>>) => {
        return response;
      }),
    );
  }

  getListEntryDetail(entryCode?: string) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.LIST_ENTRY_DETAIL,
      url: URL_FAC,
      params: {
        entryCode: entryCode,
      },
    };
    return this.httpClient.post<ResponseData<AccountEntryDtl[]>>(options).pipe(
      map((response: ResponseData<AccountEntryDtl[]>) => {
        return response;
      }),
    );
  }

  getEntryTypeCode(moduleCode: string, commonTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.LIST_ENTRY_TYPE_CODE,
      url: URL_FAC,
      params: {
        moduleCode: moduleCode,
        commonTypeCode: commonTypeCode,
      },
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      }),
    );
  }

  getAccClassCode(entryTypeCode?: string, entryType?: string) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.ACC_CLASS_CODE,
      url: URL_FAC,
      params: {
        entryTypeCode: entryTypeCode,
        entryType: entryType,
      },
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      }),
    );
  }

  checkExistProcess(processTypeCode?: string, orgCode?: string, isApplyAll?: boolean) {
    const options: HttpOptions = {
      path: PATH.ACCT_ENTRY.CHECK_EXIST,
      url: URL_FAC,
      params: {
        processTypeCode: processTypeCode,
        orgCode: orgCode,
        isApplyAll: isApplyAll,
      }
    };
    return this.httpClient.get<ResponseData<boolean>>(options).pipe(
      map((response: ResponseData<boolean>) => {
        return response;
      }),
    );
  }
}
