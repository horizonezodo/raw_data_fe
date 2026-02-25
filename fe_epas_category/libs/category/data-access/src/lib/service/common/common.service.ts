import { Injectable } from "@angular/core";
import { HttpClientService, HttpOptions, ResponseData } from "@mfe/service-common";
import { PATH, URL_BUS_PCF, URL_CATEGORY } from 'category-constants';
import { Common } from "../../models";
import { map } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class CommonService {
    constructor(private httpClient: HttpClientService) {}

    getAllByTypeCode(code: string) {
        const options: HttpOptions = {
          path: PATH.COMMON.GET_ALL_BY_TYPE_CODE,
          url: URL_CATEGORY,
          params:{
            commonTypeCode:code
          }
        };
        return this.httpClient.get<ResponseData<Common[]>>(options).pipe(
            map((res: ResponseData<Common[]>) => {
                if (res.status === 200) {
                  return res.data;
                }
                throw new Error(res.message || 'Có lỗi xảy ra');
              })
        );
    }
}
