import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { HrmInfPositionModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class HrmInfPositionService {
  constructor(private httpClient: HttpClientService) {
  }

  getAll() {
    const options: HttpOptions = {
      path: PATH.INF_POSITION.GET_ALL,
      url: URL_BUS_COMMON
    };
    return this.httpClient.get<ResponseData<HrmInfPositionModel[]>>(options).pipe(
      map((response: ResponseData<HrmInfPositionModel[]>) => {
        return response;
      })
    );
  };
}
