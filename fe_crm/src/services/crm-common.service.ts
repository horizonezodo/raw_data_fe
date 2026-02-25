import { inject, Injectable } from '@angular/core';
import { map, shareReplay, Observable } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_CRM } from '@/constants/url.constant';
import {
  CtgComCommonDto,
  ComInfProvinceDto,
  ComInfWardDto,
  ComInfAreaDto,
  ComInfEconomicTypeDto,
  ComInfIndustryDto,
  ComInfOrganizationDto,
  ComCfgTemplate,
} from '@/interfaces/crm-common.interface';

@Injectable({
  providedIn: 'root',
})
export class CrmCommonService {
  private readonly httpClient = inject(HttpClientService);

  // Cache for wards by provinceCode
  private readonly wardsCache = new Map<string, Observable<ResponseData<ComInfWardDto[]>>>();
  // Cache for areas by orgCode
  private readonly areasCache = new Map<string, Observable<ResponseData<ComInfAreaDto[]>>>();
  // Cache for wards by orgCode
  private readonly wardsByOrgCache = new Map<string, Observable<ResponseData<ComInfWardDto[]>>>();

  getCommonByTypeCode(commonTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_COMMON_BY_TYPE_CODE,
      params: { commonTypeCode },
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<CtgComCommonDto[]>>(options).pipe(
      map((response: ResponseData<CtgComCommonDto[]>) => {
        return response;
      }),
    );
  }

  getCommonByParentCode(commonTypeCode: string, parentCode: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_COMMON_BY_PARENT_CODE,
      params: { commonTypeCode, parentCode },
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<CtgComCommonDto[]>>(options).pipe(
      map((response: ResponseData<CtgComCommonDto[]>) => {
        return response;
      }),
    );
  }

  getProvinces() {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_PROVINCES,
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<ComInfProvinceDto[]>>(options).pipe(
      map((response: ResponseData<ComInfProvinceDto[]>) => {
        return response;
      }),
    );
  }

  getWards(provinceCode: string) {
    // Check cache first
    if (this.wardsCache.has(provinceCode)) {
      return this.wardsCache.get(provinceCode)!;
    }

    const options: HttpOptions = {
      path: PATH.COMMON.GET_WARDS,
      params: { provinceCode },
      url: URL_CRM,
    };

    const wards$ = this.httpClient.get<ResponseData<ComInfWardDto[]>>(options).pipe(
      map((response: ResponseData<ComInfWardDto[]>) => {
        return response;
      }),
      shareReplay(1), // Cache the result
    );

    // Store in cache
    this.wardsCache.set(provinceCode, wards$);
    return wards$;
  }

  getAreas(orgCode: string) {
    // Check cache first
    if (this.areasCache.has(orgCode)) {
      return this.areasCache.get(orgCode)!;
    }

    const options: HttpOptions = {
      path: PATH.COMMON.GET_AREAS,
      params: { orgCode },
      url: URL_CRM,
    };

    const areas$ = this.httpClient.get<ResponseData<ComInfAreaDto[]>>(options).pipe(
      map((response: ResponseData<ComInfAreaDto[]>) => {
        return response;
      }),
      shareReplay(1), // Cache the result
    );

    // Store in cache
    this.areasCache.set(orgCode, areas$);
    return areas$;
  }

  getEconomicTypes() {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_ECONOMIC_TYPES,
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<ComInfEconomicTypeDto[]>>(options).pipe(
      map((response: ResponseData<ComInfEconomicTypeDto[]>) => {
        return response;
      }),
    );
  }

  getIndustries() {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_INDUSTRIES,
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<ComInfIndustryDto[]>>(options).pipe(
      map((response: ResponseData<ComInfIndustryDto[]>) => {
        return response;
      }),
    );
  }

  getOrganizations() {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_ORGANIZATIONS,
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<ComInfOrganizationDto[]>>(options).pipe(
      map((response: ResponseData<ComInfOrganizationDto[]>) => {
        return response;
      }),
    );
  }

  searchAllTemplate(params: any) {
    const options: HttpOptions = {
      path: PATH.COM_CFG_TEMPLATE.SEARCH_ALL,
      url: URL_CRM,
      params: params,
    };
    return this.httpClient.get<ResponseData<PageResponse<ComCfgTemplate[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<ComCfgTemplate[]>>) => {
        return response;
      }),
    );
  }

  /**
   * Get wards by organization code
   */
  getWardsByOrg(orgCode?: string) {
    const cacheKey = orgCode || 'default';

    // Check cache first
    if (this.wardsByOrgCache.has(cacheKey)) {
      return this.wardsByOrgCache.get(cacheKey)!;
    }

    const options: HttpOptions = {
      path: PATH.COMMON.GET_WARDS_BY_ORG,
      params: orgCode ? { orgCode } : {},
      url: URL_CRM,
    };

    const wards$ = this.httpClient.get<ResponseData<ComInfWardDto[]>>(options).pipe(
      map((response: ResponseData<ComInfWardDto[]>) => {
        return response;
      }),
      shareReplay(1), // Cache the result
    );

    // Store in cache
    this.wardsByOrgCache.set(cacheKey, wards$);
    return wards$;
  }

  /**
   * Get areas by ward
   */
  getAreasByWard() {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_AREAS_BY_WARD,
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<ComInfAreaDto[]>>(options).pipe(
      map((response: ResponseData<ComInfAreaDto[]>) => {
        return response;
      }),
    );
  }

  /**
   * Clear all cached data
   */
  clearCache(): void {
    this.wardsCache.clear();
    this.areasCache.clear();
    this.wardsByOrgCache.clear();
  }

  /**
   * Clear wards cache for specific province
   */
  clearWardsCache(provinceCode?: string): void {
    if (provinceCode) {
      this.wardsCache.delete(provinceCode);
    } else {
      this.wardsCache.clear();
    }
  }

  /**
   * Clear areas cache for specific org
   */
  clearAreasCache(orgCode?: string): void {
    if (orgCode) {
      this.areasCache.delete(orgCode);
    } else {
      this.areasCache.clear();
    }
  }
}
