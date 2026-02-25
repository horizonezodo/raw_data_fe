import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BasicInfoComponent } from './basic-info/basic-info.component';
import { IdentityInfoPersonalComponent } from './identity-info-personal/identity-info-personal.component';
import { IdentityInfoCompanyComponent } from './identity-info-company/identity-info-company.component';
import { AddressInfoComponent } from './address-info/address-info.component';
import { ExtendedInfoComponent } from './extended-info/extended-info.component';
import { ProcessFileDto } from '@epas/core';

import {
  ComInfOrganizationDto,
  ComInfProvinceDto,
  ComInfEconomicTypeDto,
  ComInfIndustryDto,
  CtgComCommonDto,
} from '@/interfaces/crm-common.interface';

export interface CommonData {
  customerTypeList: CtgComCommonDto[];
  orgList: ComInfOrganizationDto[];
  economicTypeList: ComInfEconomicTypeDto[];
  industryList: ComInfIndustryDto[];
  provinces: ComInfProvinceDto[];
  segmentTypeList: CtgComCommonDto[];
  segmentCodeList: CtgComCommonDto[];
  segmentRankCodeList: CtgComCommonDto[];
  genderList: CtgComCommonDto[];
  ethnicityList: CtgComCommonDto[];
  maritalStatusList: CtgComCommonDto[];
  professionTypeList: CtgComCommonDto[];
  eduLevelList: CtgComCommonDto[];
  eduBackgroundList: CtgComCommonDto[];
  identificationTypeList: CtgComCommonDto[];
}

@Component({
  selector: 'app-general-info',
  imports: [
    MatExpansionModule,
    BasicInfoComponent,
    IdentityInfoPersonalComponent,
    IdentityInfoCompanyComponent,
    AddressInfoComponent,
    ExtendedInfoComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './general-info.component.html',
})
export class GeneralInfoComponent {
  @Input() formGroup!: FormGroup;
  @Input() customerType: string = 'CM007.001';
  @Input() action: 'approve' | 'edit' | 'init' = 'init';
  @Input() type: 'approve' | 'register' | 'adjust' = 'register';
  @Input() commonData: CommonData | null = null;
  @Input() taskProcessFiles: ProcessFileDto[] = [];
  @Output() taskProcessFilesChange = new EventEmitter<ProcessFileDto[]>();

  get isDisabled(): boolean {
    return this.action === 'approve';
  }

  onTaskProcessFilesChange(files: ProcessFileDto[]): void {
    this.taskProcessFilesChange.emit(files);
  }

  // Check if extended info should be shown
  // CM007.001 (Khách hàng cá nhân): Hiển thị 4 panels (bao gồm "Thông tin mở rộng")
  // CM007.002 (Khách hàng doanh nghiệp): Chỉ hiển thị 3 panels (không có "Thông tin mở rộng")
  get shouldShowExtendedInfo(): boolean {
    return this.customerType === 'CM007.001';
  }

  // Check if should show personal identity info
  get shouldShowPersonalIdentity(): boolean {
    return this.customerType === 'CM007.001';
  }

  // Check if should show company identity info
  get shouldShowCompanyIdentity(): boolean {
    return this.customerType === 'CM007.002';
  }
}
