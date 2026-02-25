import { inject, Injectable } from '@angular/core';
import { Observable, of, shareReplay, forkJoin } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { CrmCommonService } from './crm-common.service';
import {
  CtgComCommonDto,
  ComInfProvinceDto,
  ComInfOrganizationDto,
  ComInfEconomicTypeDto,
  ComInfIndustryDto,
} from '@/interfaces/crm-common.interface';

export interface CustomerCommonData {
  // Basic Info
  customerTypeList: CtgComCommonDto[];
  orgList: ComInfOrganizationDto[];
  economicTypeList: ComInfEconomicTypeDto[];
  industryList: ComInfIndustryDto[];
  // Address Info
  provinces: ComInfProvinceDto[];
  // Extended Info
  segmentTypeList: CtgComCommonDto[];
  segmentCodeList: CtgComCommonDto[];
  segmentRankCodeList: CtgComCommonDto[];
  // Identity Info Personal
  genderList: CtgComCommonDto[];
  ethnicityList: CtgComCommonDto[];
  maritalStatusList: CtgComCommonDto[];
  professionTypeList: CtgComCommonDto[];
  eduLevelList: CtgComCommonDto[];
  eduBackgroundList: CtgComCommonDto[];
  identificationTypeList: CtgComCommonDto[];
}

@Injectable({
  providedIn: 'root',
})
export class CustomerCommonDataService {
  private readonly commonService = inject(CrmCommonService);

  // Cache for common data
  private commonDataCache$?: Observable<CustomerCommonData>;
  private cachedData?: CustomerCommonData;

  /**
   * Get all common data. Data is loaded once and cached.
   * Subsequent calls will return cached data.
   */
  getCommonData(): Observable<CustomerCommonData> {
    if (this.cachedData) {
      // Return cached data immediately
      return of(this.cachedData);
    }

    if (this.commonDataCache$) {
      // Return existing observable if data is being loaded
      return this.commonDataCache$;
    }

    // Load data for the first time
    this.commonDataCache$ = forkJoin({
      // Basic Info
      customerType: this.commonService.getCommonByTypeCode('CM007'),
      organizations: this.commonService.getOrganizations(),
      economicTypes: this.commonService.getEconomicTypes(),
      industries: this.commonService.getIndustries(),
      // Address Info
      provinces: this.commonService.getProvinces(),
      // Extended Info
      extendedCustomerType: this.commonService.getCommonByTypeCode('CM012'),
      segmentCode: this.commonService.getCommonByTypeCode('CM089'),
      segmentRankCode: this.commonService.getCommonByTypeCode('CM013'),
      // Identity Info Personal
      gender: this.commonService.getCommonByTypeCode('CM001'),
      ethnicity: this.commonService.getCommonByTypeCode('CM010'),
      maritalStatus: this.commonService.getCommonByTypeCode('CM002'),
      professionType: this.commonService.getCommonByTypeCode('CM011'),
      eduLevel: this.commonService.getCommonByTypeCode('CM003'),
      eduBackground: this.commonService.getCommonByTypeCode('CM009'),
      identificationType: this.commonService.getCommonByTypeCode('CM008'),
    }).pipe(
      map((results) => {
        const data: CustomerCommonData = {
          // Basic Info
          customerTypeList: results.customerType.data || [],
          orgList: results.organizations.data || [],
          economicTypeList: results.economicTypes.data || [],
          industryList: results.industries.data || [],
          // Address Info
          provinces: results.provinces.data || [],
          // Extended Info
          segmentTypeList: results.extendedCustomerType.data || [],
          segmentCodeList: results.segmentCode.data || [],
          segmentRankCodeList: results.segmentRankCode.data || [],
          // Identity Info Personal
          genderList: results.gender.data || [],
          ethnicityList: results.ethnicity.data || [],
          maritalStatusList: results.maritalStatus.data || [],
          professionTypeList: results.professionType.data || [],
          eduLevelList: results.eduLevel.data || [],
          eduBackgroundList: results.eduBackground.data || [],
          identificationTypeList: results.identificationType.data || [],
        };
        // Cache the data
        this.cachedData = data;
        return data;
      }),
      catchError((error) => {
        console.error('Error loading common data:', error);
        // Return empty data structure on error
        const emptyData: CustomerCommonData = {
          customerTypeList: [],
          orgList: [],
          economicTypeList: [],
          industryList: [],
          provinces: [],
          segmentTypeList: [],
          segmentCodeList: [],
          segmentRankCodeList: [],
          genderList: [],
          ethnicityList: [],
          maritalStatusList: [],
          professionTypeList: [],
          eduLevelList: [],
          eduBackgroundList: [],
          identificationTypeList: [],
        };
        this.cachedData = emptyData;
        return of(emptyData);
      }),
      shareReplay(1), // Share the result with all subscribers
    );

    return this.commonDataCache$;
  }

  /**
   * Clear cache and force reload on next call
   */
  clearCache(): void {
    this.commonDataCache$ = undefined;
    this.cachedData = undefined;
  }

  /**
   * Get cached data synchronously (if available)
   * Returns undefined if data hasn't been loaded yet
   */
  getCachedData(): CustomerCommonData | undefined {
    return this.cachedData;
  }
}
