import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { Resource, ResourceDto, ResourceSearch, ResourceType } from '@/interfaces/resource.interface';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  SearchFilter,
} from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ResourceService {
  private readonly httpClient = inject(HttpClientService);

  getAllResourceTypes(filter: string, page = 0, size = 10) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MASTER.GET_ALL,
      url: URL_COMMON,
      body: {
        filter: filter,
        pageable: {
          page: page,
          size: size,
        },
      },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<ResourceType[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<ResourceType[]>>) => {
          if (response.status === 200) {
            return response.data;
          }
          throw new Error(response.message || 'Có lỗi xảy ra');
        })
      );
  }

  getAllResourceByResourceTypeId(id: number) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MASTER.GET_LIST_RESOURCE + `/${id}/resource-value`,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        if (response.status === 200) {
          return response.data;
        }
        throw new Error(response.message || 'Có lỗi xảy ra');
      })
    );
  }

  createResourceMapping(data: ResourceDto[], userId: string) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.CREATE + '/' + userId,
      url: URL_COMMON,
      body: data,
    };
    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  updateGroupResourceMapping(data: ResourceDto[], groupId: string) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.UPDATE_GROUP_RESOURCE + '/' + groupId,
      url: URL_COMMON,
      body: data,
    };
    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  getAllResourceActive(resourceTypeCode: string, page = 0, size = 10) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.GET_RESOURCE_ACTIVE,
      url: URL_COMMON,
      body: {
        filter: resourceTypeCode,
        pageable: {
          page: page,
          size: size,
        },
      },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Resource[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Resource[]>>) => {
          if (response.status === 200) {
            return response.data;
          }
          throw new Error(response.message || 'Có lỗi xảy ra');
        })
      );
  }

  getAllResource(id: number, resourceTypeCode: string, userId: string) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.GET_ALL_RESOURCE + '/' + id,
      url: URL_COMMON,
      body: {
        filter: resourceTypeCode,
      },
      params: {
        userId: userId,
      },
    };
    return this.httpClient.post<ResponseData<Resource[]>>(options).pipe(
      map((response: ResponseData<Resource[]>) => {
        if (response.status === 200) {
          return response.data;
        }
        throw new Error(response.message || 'Có lỗi xảy ra');
      })
    );
  }

  getAllGroupResource(id: number, resourceTypeCode: string, groupId: string) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.GET_ALL_GROUP_RESOURCE + '/' + id,
      url: URL_COMMON,
      body: {
        filter: resourceTypeCode,
      },
      params: {
        groupId: groupId,
      },
    };
    return this.httpClient.post<ResponseData<Resource[]>>(options).pipe(
      map((response: ResponseData<Resource[]>) => {
        if (response.status === 200) {
          return response.data;
        }
        throw new Error(response.message || 'Có lỗi xảy ra');
      })
    );
  }

  getAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MASTER.GET_ALL,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Resource[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Resource[]>>) => {
          return response;
        })
      );
  }

  downloadExcel(data: ResourceSearch) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MASTER.DOWNLOAD_EXCEL,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MASTER.DELETE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<Resource>>(options).pipe(
      map((response: ResponseData<Resource>) => {
        return response;
      })
    );
  }

  getDetail(id: string) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MASTER.GET_DETAIL + '/' + id,
      url: URL_COMMON,
      body: {},
    };
    return this.httpClient.get<ResponseData<Resource>>(options).pipe(
      map((response: ResponseData<Resource>) => {
        return response;
      })
    );
  }

  create(data: Resource) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MASTER.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<Resource>>(options).pipe(
      map((response: ResponseData<Resource>) => {
        return response;
      })
    );
  }

  update(id: string, data: Resource) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MASTER.UPDATE + '/' + id,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<Resource>>(options).pipe(
      map((response: ResponseData<Resource>) => {
        return response;
      })
    );
  }

  getListBranch() {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.GET_LIST_BRANCH,
      url: URL_COMMON,
    };

    return this.httpClient.get<ResponseData<Resource[]>>(options).pipe(
      map(res => {
        if (res.status === 200) return res.data;
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }
}
