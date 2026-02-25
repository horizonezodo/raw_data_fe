import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  TransactionDto,
  MenuBusModule,
  TransactionFilter,
} from '@/interfaces/transaction.interface';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
  PageResponse,
  MenuTreeSelectNode,
} from '@epas/core';
import { URL_BPM, URL_BASE } from '@/constants/url.constant';
import { PATH } from '@/constants/path.constant';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly httpClient = inject(HttpClientService);

  submitTask(path: string, body: any) {
    let cleanPath = '';
    if (URL_BASE.includes('localhost')) {
      cleanPath = path.replace(/^\/+/, '').split('/').slice(1).join('/');
    } else {
      cleanPath = path.startsWith('/') ? path.substring(1) : path;
    }

    const formData = new FormData();
    formData.append('data', JSON.stringify(body));

    const options: HttpOptions = {
      path: cleanPath,
      url: URL_BASE,
      body: formData,
    };
    return this.httpClient.post<ResponseData<any>>(options);
  }

  getMenu() {
    const options: HttpOptions = {
      path: PATH.TRANSACTION.GET_MENU,
      url: URL_BPM,
    };
    return this.httpClient.get<ResponseData<MenuBusModule[]>>(options).pipe(
      map((response: ResponseData<MenuBusModule[]>) => {
        if (response?.status === 200 && response.data) {
          return this.mapMenuDataToTreeData(response.data);
        }
        return [];
      }),
    );
  }

  private mapMenuDataToTreeData(menuData: MenuBusModule[]): MenuTreeSelectNode[] {
    return menuData.map((module) => ({
      name: module.moduleName,
      code: module.moduleCode,
      expanded: false,
      uniqueKey: `module-${module.moduleCode}`,
      children: module.processTypes.map((processType) => ({
        name: processType.processTypeName,
        code: processType.processTypeCode,
        uniqueKey: `process-${processType.processTypeCode}`,
      })),
    }));
  }

  claimTask(taskId: string) {
    const options: HttpOptions = {
      path: `${PATH.BPM.CLAIM_TASK}/${taskId}`,
      url: URL_BPM,
      autoException: false,
    };
    return this.httpClient.post(options);
  }

  searchInbox(
    keyword: string,
    transactionFilter: TransactionFilter,
    pageIndex: number,
    pageSize: number,
  ) {
    const options: HttpOptions = {
      path: PATH.TRANSACTION_INBOX.SEARCH,
      url: URL_BPM,
      params: {
        keyword: keyword || '',
        page: pageIndex.toString(),
        size: pageSize.toString(),
      },
      body: transactionFilter,
    };
    return this.httpClient.post<ResponseData<PageResponse<TransactionDto[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<TransactionDto[]>>) => {
        return response;
      }),
    );
  }

  searchOutbox(
    keyword: string,
    transactionFilter: TransactionFilter,
    pageIndex: number,
    pageSize: number,
  ) {
    const options: HttpOptions = {
      path: PATH.TRANSACTION_OUTBOX.SEARCH,
      url: URL_BPM,
      params: {
        keyword: keyword || '',
        page: pageIndex.toString(),
        size: pageSize.toString(),
      },
      body: transactionFilter,
    };
    return this.httpClient.post<ResponseData<PageResponse<TransactionDto[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<TransactionDto[]>>) => {
        return response;
      }),
    );
  }

  searchInquiry(
    keyword: string,
    transactionDto: TransactionDto,
    pageIndex: number,
    pageSize: number,
  ) {
    const options: HttpOptions = {
      path: PATH.TRANSACTION_INQUIRY.SEARCH,
      url: URL_BPM,
      params: {
        keyword: keyword || '',
        page: pageIndex.toString(),
        size: pageSize.toString(),
      },
      body: transactionDto,
    };
    return this.httpClient.post<ResponseData<PageResponse<TransactionDto[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<TransactionDto[]>>) => {
        return response;
      }),
    );
  }

  downloadExcelInbox(filter: TransactionFilter, fileName: string) {
    const options: HttpOptions = {
      path: PATH.TRANSACTION_INBOX.DOWNLOAD_EXCEL,
      url: URL_BPM,
      params: {
        fileName: fileName,
      },
      body: filter,
      responseType: 'blob',
    };
    return this.httpClient.post<Blob>(options);
  }

  downloadExcelOutbox(filter: TransactionFilter, fileName: string) {
    const options: HttpOptions = {
      path: PATH.TRANSACTION_OUTBOX.DOWNLOAD_EXCEL,
      url: URL_BPM,
      params: {
        fileName: fileName,
      },
      body: filter,
      responseType: 'blob',
    };
    return this.httpClient.post<Blob>(options);
  }

  downloadExcelInquiry(filter: TransactionFilter, fileName: string) {
    const options: HttpOptions = {
      path: PATH.TRANSACTION_INQUIRY.DOWNLOAD_EXCEL,
      url: URL_BPM,
      params: {
        fileName: fileName,
      },
      body: filter,
      responseType: 'blob',
    };
    return this.httpClient.post<Blob>(options);
  }
}
