import { Injectable } from "@angular/core";
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from "@mfe/service-common";
import { URL_BUS_PCF } from "dashboard-constants";
import { PATH } from 'libs/dashboard/constants/src/lib/path.constants';
import { Resource, ResourceDto, ResourceType } from "../../models";
import { map } from "rxjs";

@Injectable({
  providedIn: 'root',
})
export class ResourceService {
    constructor(private httpClient: HttpClientService) {}
  getAllResourceTypes(filter: string, page: number = 0, size: number = 10) {
        const options: HttpOptions = {
              path: PATH.RESOURCE_MASTER.GET_ALL,
              url: URL_BUS_PCF,
              body: {
                filter: filter,
                pageable: {
                    page: page,
                    size: size
                }
              }
        };
        return this.httpClient.post<ResponseData<PageResponse<ResourceType[]>>>(options).pipe(
            map((response: ResponseData<PageResponse<ResourceType[]>>) => {
                if (response.status === 200) {
                    return response.data;
                }
                throw new Error(response.message || 'Có lỗi xảy ra');
            })
        )

    }

    getAllResourceByResourceTypeId(id: number) {
        const options: HttpOptions = {
            path: PATH.RESOURCE_MASTER.GET_LIST_RESOURCE + `/${id}/resource-value`,
            url: URL_BUS_PCF,
        }
        return this.httpClient.get<ResponseData<any>>(options).pipe(
            map((response: ResponseData<any>) => {
                if (response.status === 200) {
                    return response.data;
                }
                throw new Error(response.message || 'Có lỗi xảy ra');
            })
        )
    }

    createResourceMapping(data: ResourceDto) {
        const options: HttpOptions = {
            path: PATH.RESOURCE_MAPPING.CREATE,
            url: URL_BUS_PCF,
            body: data
        }
        return this.httpClient.post<ResponseData<any>>(options).pipe(
            map((response: ResponseData<any>) => response)
        )
    }

    getAllResourceActive(resourceTypeCode: string, page: number = 0, size: number = 10) {
      const options: HttpOptions = {
        path: PATH.RESOURCE_MAPPING.GET_RESOURCE_ACTIVE,
        url: URL_BUS_PCF,
        body: {
          filter: resourceTypeCode,
          pageable: {
            page: page,
            size: size
          }

        }
      }
      return this.httpClient.post<ResponseData<PageResponse<Resource[]>>>(options).pipe(
        map((response: ResponseData<PageResponse<Resource[]>>) => {
          if(response.status === 200) {
            return response.data;
          }
          throw new Error(response.message || 'Có lỗi xảy ra');
        })
      )
    }
}
