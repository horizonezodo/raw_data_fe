import { Injectable } from '@angular/core';
import { map, tap } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { URL_LOAN } from '@/constants/url.constants';
import { PATH } from '@/constants/path.constants';
import { ListCtgCfgScoringBenchmark, CtgCfgScoringBenchmarkDTO } from '@/interfaces/ctg-cfg-scoring-benchmark.interface';


@Injectable({
  providedIn: 'root',
})
export class CtgCfgScoringBenchmarkService {
  constructor(private readonly httpClient: HttpClientService) { }

  getAll(keyword: string, pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_BENCHMARK.GET_ALL,
      url: URL_LOAN,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient.get<ResponseData<ListCtgCfgScoringBenchmark[]>>(options).pipe(
      map((response: ResponseData<ListCtgCfgScoringBenchmark[]>) => {
        return response;
      })
    );
  }

  download(fileName?: string, data?: CtgCfgScoringBenchmarkDTO) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_BENCHMARK.EXPORT_EXCEL + "/" + fileName,
      url: URL_LOAN,
      responseType: 'blob',
      body: data
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  addScoring(data: CtgCfgScoringBenchmarkDTO) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_BENCHMARK.ADD,
      url: URL_LOAN,
      body: data,
    };
    return this.httpClient.post<ResponseData<CtgCfgScoringBenchmarkDTO>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringBenchmarkDTO>) => {
        return response;
      })
    );
  }

  updateScoring(data: CtgCfgScoringBenchmarkDTO, benchmarkCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_BENCHMARK.UPDATE + '/' + benchmarkCode,
      url: URL_LOAN,
      body: data,
    };
    return this.httpClient.post<ResponseData<CtgCfgScoringBenchmarkDTO>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringBenchmarkDTO>) => {
        return response;
      })
    );
  }

  deleteScoring(benchmarkCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_BENCHMARK.DELETE + '/' + benchmarkCode,
      url: URL_LOAN,
    };
    return this.httpClient.post<ResponseData<CtgCfgScoringBenchmarkDTO>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringBenchmarkDTO>) => {
        return response;
      })
    );
  }

  getOneScoring(benchmarkCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_BENCHMARK.GET_ONE + '/' + benchmarkCode,
      url: URL_LOAN,
    };
    return this.httpClient.get<ResponseData<CtgCfgScoringBenchmarkDTO>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringBenchmarkDTO>) => {
        return response;
      })
    );
  }

  checkExistsBenchmarkCode(code: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_BENCHMARK.CHECK_BENCHMARK_CODE,
      url: URL_LOAN,
      params: { value: code },
    };

    return this.httpClient
      .get<boolean>(options)
      .pipe(
        tap(res => console.log('API response:', res)),
        map(res => res === true)
      );
  }
}
