import { PATH } from "@/constants/path.constants";
import { URL_LOAN } from "@/constants/url.constants";
import { BaseRateDTO } from "@/interfaces/interest-process.interface";
import { Injectable } from "@angular/core";
import { HttpClientService, HttpOptions, ResponseData } from "@epas/core";
import { map } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class BaseRateService {
  constructor(private readonly httpClient: HttpClientService) { }

  getAll() {
    const options: HttpOptions = {
      path: PATH.BASE_RATE.GET_ALL,
      url: URL_LOAN,

    };
    return this.httpClient.get<ResponseData<BaseRateDTO[]>>(options).pipe(
      map((res: ResponseData<BaseRateDTO[]>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }
}
