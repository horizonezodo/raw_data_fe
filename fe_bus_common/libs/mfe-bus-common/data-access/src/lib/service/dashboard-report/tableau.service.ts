import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';

import { map } from 'rxjs';
import { PATH, URL_METADATA } from 'dashboard-constants';


@Injectable({
    providedIn: 'root'
})
export class TableauService {

    constructor(private httpClient: HttpClientService) {
    }

    getURL(data: string) {
        const options: HttpOptions = {
            path: PATH.TABLEAU.GET_URL,
            url: URL_METADATA,
            params: {
                viewName: data
            }
        };
        return this.httpClient.post<ResponseData<any>>(options).pipe(
            map((response: ResponseData<any>) => {
                return response;
            })
        );
    };

    getTicket() {
        const options: HttpOptions = {
            path: PATH.TABLEAU.GET_TICKET,
            url: URL_METADATA,
        };
        return this.httpClient.get<ResponseData<any>>(options).pipe(
            map((response: ResponseData<any>) => {
                return response;
            })
        );
    };



}
