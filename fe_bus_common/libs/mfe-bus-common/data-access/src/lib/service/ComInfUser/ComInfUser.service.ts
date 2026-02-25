import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { HttpClientService, HttpOptions, ResponseData } from "@mfe/service-common";
import { URL_ADMIN } from "dashboard-constants";
import { PATH } from "constants";
import { map } from "rxjs";
import { ComInfUser } from "../../models";

@Injectable({
    providedIn:'root'
})

export class ComInfUserService {
    constructor(private http: HttpClientService){}

    findAll(){
        const options: HttpOptions = {
            path: PATH.USER.GET_ALL,
            url: URL_ADMIN,
            body: {}
        };
        return this.http.get<ResponseData<ComInfUser[]>>(options).pipe(
            map((res: ResponseData<ComInfUser[]>)=>{
                return res;
            })
        )
    }
}