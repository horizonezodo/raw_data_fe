import { Injectable } from "@angular/core";
import { INTEREST_FIELD_NAMES } from "../constants/interest-field-names.constant";
import { AuditDto, buildFieldNameMap, buildTaskAdjustData, FieldNameMap } from "@epas/core";
import { InterestProfileDTO } from "@/interfaces/interest-process.interface";

@Injectable()
export class InterestManagerService {
  readonly fieldNameMap: FieldNameMap = buildFieldNameMap(INTEREST_FIELD_NAMES);
  oldInterestDto: InterestProfileDTO = {};
  newInterestDto: InterestProfileDTO = {};
  oldInterestRateHistory: any[] = [];

  generateTaskAudits(): AuditDto[] {
    return buildTaskAdjustData(this.oldInterestDto, this.newInterestDto, this.fieldNameMap);
  }

  createDTOFromProfile(profile: any): InterestProfileDTO {
    if (!profile) return {} as InterestProfileDTO;

    const dto: InterestProfileDTO = {
      orgCode: profile.orgCode,
      currencyCode: profile.currencyCode,
      processInstanceCode: '',
      interestRateCode: profile.interestRateCode,
      interestRateName: profile.interestRateName,
      interestRateType: profile.interestRateType,
      applyType: profile.applyType,
      isActive: profile.isActive,

      history: (profile.history || []).map((h: any, index: number) => ({
        effectiveDate: h.effectiveDate,
        decisionNo: h.decisionNo,
        decisionDate: h.decisionDate,
        historyDetails: (h.historyDetails || []).map((d: any, i: number) => ({
          id: d.id ?? null,
          amtFrom: d.amtFrom,
          amtTo: d.amtTo,
          interestRate: d.interestRate,
          interestRateMin: d.interestRateMin,
          interestRateMax: d.interestRateMax,
          floorInterestRate: d.floorInterestRate,
          capInterestRate: d.capInterestRate,
          resetFreq: d.resetFreq,
          baseRateCode: d.baseRateCode,
          spread: d.spread,
        })),
      })),
    };

    return this.cleanObject(dto);
  }

  private cleanObject(obj: any): any {
    if (obj === null || obj === undefined || obj === '') return undefined;

    if (Array.isArray(obj)) {
      return obj
        .map(item => this.cleanObject(item))
        .filter(item => item !== undefined);
    }

    if (typeof obj === 'object') {
      return Object.keys(obj).reduce((acc: any, key) => {
        const value = this.cleanObject(obj[key]);
        if (value !== undefined) {
          acc[key] = value;
        }
        return acc;
      }, {});
    }

    return obj;
  }

}
