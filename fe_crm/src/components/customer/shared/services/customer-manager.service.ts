import { Injectable, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import {
  CustomerProfileDto,
  CustomerAddressDto,
  CustomerRelationResponseDto,
} from '@/interfaces/customer-register.interface';
import { CustomerInfoDto } from '@/interfaces/customer-info.interface';
import {
  epasPhoneValidator,
  epasEmailValidator,
  booleanToNumber,
  formatDateToISOString,
  cleanDto,
  removeEmptyProperties,
  FieldNameMap,
  AuditDto,
  buildFieldNameMap,
  buildTaskAdjustData,
} from '@epas/core';
import { CUSTOMER_FIELD_NAMES } from '../constants/customer-field-names.constant';

/**
 * CustomerManagerService:
 * Chịu trách nhiệm:
 * 1. Khởi tạo cấu trúc Form (Reactive Forms) cho cá nhân và tổ chức.
 * 2. Đổ dữ liệu (populate) từ API vào Form.
 * 3. Chuyển đổi (mapping) dữ liệu từ Form sang DTO để gửi đi.
 * 4. Xử lý logic Audit Log (so sánh dữ liệu cũ và mới).
 */
@Injectable()
export class CustomerManagerService {
  private readonly fb = inject(FormBuilder);

  // Audit state & config
  readonly fieldNameMap: FieldNameMap = buildFieldNameMap(CUSTOMER_FIELD_NAMES);
  oldCustomerDto: CustomerProfileDto = {};
  newCustomerDto: CustomerProfileDto = {};
  oldCustomerRelations: any[] = [];

  // ============================================================================
  // 1. KHỞI TẠO FORM (FORM CREATION)
  // ============================================================================

  /**
   * Tạo Form chính cho khách hàng
   * @param customerType Loại khách hàng (Cá nhân/Tổ chức)
   */
  createMainForm(customerType: string = 'CM007.001'): FormGroup {
    const mainForm = this.fb.group({
      formBasicInfo: this.createBasicInfoForm(customerType),
      formIdentificationInfo: this.createIdentificationInfoForm(),
      formExtendedInfo: this.createExtendedInfoForm(),
      formAddressInfo: this.fb.array([]),
    });

    this.setupCustomerTypeListener(mainForm);
    return mainForm;
  }

  private createBasicInfoForm(customerType: string): FormGroup {
    return this.fb.group({
      customerCode: ['', Validators.required],
      customerType: [customerType, Validators.required],
      orgCode: ['', Validators.required],
      customerName: ['', Validators.required],
      areaCode: ['', Validators.required],
      mobileNumber: ['', [Validators.required, epasPhoneValidator]],
      phoneNumber: ['', epasPhoneValidator],
      email: ['', epasEmailValidator],
      taxCode: [''],
      fax: [''],
      economicTypeCode: [''],
      industryCode: [''],
      isInsurance: [0],
    });
  }

  private createIdentificationInfoForm(): FormGroup {
    return this.fb.group(
      {
        genderCode: [''],
        ethnicityCode: [''],
        professionTypeCode: [''],
        identificationType: [''],
        issueDate: [''],
        dateOfBirth: [''],
        maritalStatus: [''],
        eduLevelCode: [''],
        identificationId: [''],
        expiryDate: [''],
        placeOfBirth: [''],
        eduBackgroundCode: [''],
        identificationIdOld: [''],
        issuePlace: ['Bộ Công an'],
        corpShortName: [''],
        businessLicenseNo: [''],
        businessLicenseDate: [''],
        issuedBy: [''],
        establishedDate: [''],
        website: [''],
        legalRepName: [''],
        legalRepTitle: [''],
        legalRepIdNo: [''],
        industryDetail: [''],
      },
      { updateOn: 'blur' },
    );
  }

  private createExtendedInfoForm(): FormGroup {
    return this.fb.group(
      {
        poorHouseholdBookNo: [''],
        segmentType: [''],
        profession: [''],
        workplace: [''],
        workAddress: [''],
        description: [''],
        isPoorHousehold: [0],
        segmentCode: [''],
        segmentRankCode: [''],
        jobTitle: [''],
        workTimeValue: [''],
        workTimeUnit: [''],
        contractType: [''],
      },
      { updateOn: 'blur' },
    );
  }

  createAddressFormGroup(address?: any): FormGroup {
    return this.fb.group({
      provinceCode: [address?.provinceCode || '', Validators.required],
      wardCode: [address?.wardCode || '', Validators.required],
      isMainAddress: [address?.isPrimary === 1],
      detailAddress: [address?.address || '', Validators.required],
    });
  }

  addAddressToArray(addressArray: FormArray, address?: any): void {
    addressArray.push(this.createAddressFormGroup(address));
  }

  ensureAtLeastOneAddress(addressArray: FormArray): void {
    if (addressArray.length === 0) {
      this.addAddressToArray(addressArray);
    }
  }

  /**
   * Lắng nghe sự thay đổi của Loại khách hàng để cập nhật trạng thái Validator
   */
  private setupCustomerTypeListener(mainForm: FormGroup): void {
    const basicInfoForm = mainForm.get('formBasicInfo') as FormGroup;
    const identificationForm = mainForm.get('formIdentificationInfo') as FormGroup;

    if (!basicInfoForm || !identificationForm) return;

    basicInfoForm.get('customerType')?.valueChanges.subscribe((customerType) => {
      this.updateIdentificationValidators(identificationForm, customerType);
    });

    const initialCustomerType = basicInfoForm.get('customerType')?.value || 'CM007.001';
    this.updateIdentificationValidators(identificationForm, initialCustomerType);
  }

  updateIdentificationValidators(identificationForm: FormGroup, customerType: string): void {
    if (customerType === 'CM007.001') {
      this.setPersonalValidators(identificationForm);
      this.clearCompanyValidators(identificationForm);
    } else {
      this.setCompanyValidators(identificationForm);
      this.clearPersonalValidators(identificationForm);
    }
    this.updateAllFieldsValidity(identificationForm);
  }

  private setPersonalValidators(form: FormGroup): void {
    for (const f of [
      'identificationType',
      'issueDate',
      'dateOfBirth',
      'identificationId',
      'expiryDate',
      'issuePlace',
    ]) {
      form.get(f)?.setValidators([Validators.required]);
    }
  }

  private clearPersonalValidators(form: FormGroup): void {
    for (const f of [
      'identificationType',
      'issueDate',
      'dateOfBirth',
      'identificationId',
      'expiryDate',
      'issuePlace',
    ]) {
      form.get(f)?.clearValidators();
    }
  }

  private setCompanyValidators(form: FormGroup): void {
    for (const f of [
      'businessLicenseNo',
      'businessLicenseDate',
      'issuedBy',
      'legalRepName',
      'legalRepTitle',
      'legalRepIdNo',
    ]) {
      form.get(f)?.setValidators([Validators.required]);
    }
  }

  private clearCompanyValidators(form: FormGroup): void {
    for (const f of [
      'businessLicenseNo',
      'businessLicenseDate',
      'issuedBy',
      'legalRepName',
      'legalRepTitle',
      'legalRepIdNo',
    ]) {
      form.get(f)?.clearValidators();
    }
  }

  private updateAllFieldsValidity(form: FormGroup): void {
    for (const key of Object.keys(form.controls)) {
      form.get(key)?.updateValueAndValidity({ emitEvent: false });
    }
  }

  // ============================================================================
  // 2. ĐỔ DỮ LIỆU VÀO FORM (DATA POPULATION)
  // ============================================================================

  /**
   * Đổ dữ liệu từ profile vào Form hiện tại
   */
  populateForm(
    mainForm: FormGroup,
    customerProfile?: CustomerProfileDto,
    customerRelations?: CustomerRelationResponseDto[],
  ): void {
    if (!customerProfile || !mainForm) return;

    this.populateBasicInfo(mainForm, customerProfile.basicInfo || {});
    this.populateIdentificationInfo(
      mainForm,
      customerProfile.identityInfoPersonal || {},
      customerProfile.identityInfoCompany || {},
    );
    this.populateExtendedInfo(mainForm, customerProfile.extendedInfo || {});
    this.populateAddressInfo(mainForm, customerProfile.addressInfo || []);
  }

  private populateBasicInfo(mainForm: FormGroup, basicInfo: any): void {
    mainForm.get('formBasicInfo')?.patchValue({
      ...basicInfo,
      customerType: basicInfo.customerType || 'CM007.001',
      isInsurance: basicInfo.isInsurance ?? 0,
    });
  }

  private populateIdentificationInfo(mainForm: FormGroup, personal: any, company: any): void {
    mainForm.get('formIdentificationInfo')?.patchValue({
      ...personal,
      issueDate: formatDateToISOString(personal.issueDate),
      dateOfBirth: formatDateToISOString(personal.dateOfBirth),
      expiryDate: formatDateToISOString(personal.expiryDate),
      ...company,
      businessLicenseDate: formatDateToISOString(company.businessLicenseDate),
      establishedDate: formatDateToISOString(company.establishedDate),
    });
  }

  private populateExtendedInfo(mainForm: FormGroup, extended: any): void {
    mainForm.get('formExtendedInfo')?.patchValue({
      ...extended,
      segmentType: extended.segmentType || extended.customerType || '',
      isPoorHousehold: extended.isPoorHousehold ?? 0,
    });
  }

  private populateAddressInfo(mainForm: FormGroup, addressInfo: CustomerAddressDto[]): void {
    const addressArray = mainForm.get('formAddressInfo') as FormArray;
    if (!addressArray) return;
    addressArray.clear();
    if (addressInfo?.length) {
      for (const addr of addressInfo) {
        this.addAddressToArray(addressArray, addr);
      }
    } else {
      this.ensureAtLeastOneAddress(addressArray);
    }
  }

  // ============================================================================
  // 3. CHUYỂN ĐỔI DỮ LIỆU (FORM -> DTO MAPPING)
  // ============================================================================

  /**
   * Chuyển đổi giá trị từ Form sang DTO phù hợp với API
   */
  mapFormToDto(mainForm: FormGroup, customerRelations: any[]): Pick<CustomerInfoDto, 'profile'> {
    const val = mainForm.getRawValue();
    const basic = val.formBasicInfo || {};
    const ident = val.formIdentificationInfo || {};
    const ext = val.formExtendedInfo || {};
    const addr = val.formAddressInfo || [];

    const profile: CustomerProfileDto = {
      basicInfo: cleanDto({
        customerCode: basic.customerCode,
        customerType: basic.customerType,
        orgCode: basic.orgCode,
        customerName: basic.customerName,
        areaCode: basic.areaCode,
        mobileNumber: basic.mobileNumber,
        phoneNumber: basic.phoneNumber,
        email: basic.email,
        taxCode: basic.taxCode,
        fax: basic.fax,
        economicTypeCode: basic.economicTypeCode,
        industryCode: basic.industryCode,
        isInsurance: booleanToNumber(basic.isInsurance),
      }),
      identityInfoPersonal:
        basic.customerType === 'CM007.001'
          ? cleanDto({
              genderCode: ident.genderCode,
              ethnicityCode: ident.ethnicityCode,
              professionTypeCode: ident.professionTypeCode,
              identificationType: ident.identificationType,
              issueDate: formatDateToISOString(ident.issueDate),
              dateOfBirth: formatDateToISOString(ident.dateOfBirth),
              maritalStatus: ident.maritalStatus,
              eduLevelCode: ident.eduLevelCode,
              identificationId: ident.identificationId,
              expiryDate: formatDateToISOString(ident.expiryDate),
              placeOfBirth: ident.placeOfBirth,
              eduBackgroundCode: ident.eduBackgroundCode,
              identificationIdOld: ident.identificationIdOld,
              issuePlace: ident.issuePlace,
            })
          : undefined,
      identityInfoCompany:
        basic.customerType === 'CM007.002'
          ? cleanDto({
              corpShortName: ident.corpShortName,
              businessLicenseNo: ident.businessLicenseNo,
              businessLicenseDate: formatDateToISOString(ident.businessLicenseDate),
              issuedBy: ident.issuedBy,
              establishedDate: formatDateToISOString(ident.establishedDate),
              website: ident.website,
              legalRepName: ident.legalRepName,
              legalRepTitle: ident.legalRepTitle,
              legalRepIdNo: ident.legalRepIdNo,
              industryDetail: ident.industryDetail,
            })
          : undefined,
      addressInfo: addr.map((a: any) => ({
        provinceCode: a.provinceCode,
        wardCode: a.wardCode,
        address: a.detailAddress,
        isPrimary: a.isMainAddress ? 1 : 0,
      })),
      extendedInfo:
        basic.customerType === 'CM007.001'
          ? cleanDto({
              poorHouseholdBookNo: ext.poorHouseholdBookNo,
              segmentType: ext.segmentType,
              isPoorHousehold: booleanToNumber(ext.isPoorHousehold),
              segmentCode: ext.segmentCode,
              segmentRankCode: ext.segmentRankCode,
              profession: ext.profession,
              jobTitle: ext.jobTitle,
              workTimeValue: ext.workTimeValue,
              workTimeUnit: ext.workTimeUnit,
              contractType: ext.contractType,
              workplace: ext.workplace,
              workAddress: ext.workAddress,
              description: ext.description,
            })
          : undefined,
      relations: customerRelations?.map((rel) => ({
        relatedCustomerCode: rel.relatedCustomerCode,
        relatedCustomerName: rel.relatedCustomerName,
        mobileNumber: rel.mobileNumber,
        identificationId: rel.identificationId,
        address: rel.address,
        relationCode: rel.relationCode,
        reciprocalRelationCode: rel.reciprocalRelationCode,
        relationStatus: rel.relationStatus,
      })),
    };

    return { profile: removeEmptyProperties(profile) };
  }

  // ============================================================================
  // 4. LOGIC SO SÁNH & AUDIT (AUDIT & COMPARISON LOGIC)
  // ============================================================================

  /**
   * Tạo Dto từ profile API (old data - dùng cho so sánh Audit)
   * Phải map chính xác các trường tương ứng với form để buildTaskAdjustData hoạt động đúng
   */
  createDtoFromProfile(profile: any): CustomerProfileDto {
    if (!profile) return {};

    const b = profile.basicInfo || {};
    const p = profile.identityInfoPersonal || {};
    const c = profile.identityInfoCompany || {};
    const e = profile.extendedInfo || {};

    const custProfileDto: CustomerProfileDto = {
      basicInfo: cleanDto({
        customerCode: b.customerCode,
        customerType: b.customerType,
        orgCode: b.orgCode,
        customerName: b.customerName,
        areaCode: b.areaCode,
        mobileNumber: b.mobileNumber,
        phoneNumber: b.phoneNumber,
        email: b.email,
        taxCode: b.taxCode,
        fax: b.fax,
        economicTypeCode: b.economicTypeCode,
        industryCode: b.industryCode,
        isInsurance: booleanToNumber(b.isInsurance),
      }),
      identityInfoPersonal:
        b.customerType === 'CM007.001'
          ? cleanDto({
              genderCode: p.genderCode,
              ethnicityCode: p.ethnicityCode,
              professionTypeCode: p.professionTypeCode,
              identificationType: p.identificationType,
              issueDate: formatDateToISOString(p.issueDate),
              dateOfBirth: formatDateToISOString(p.dateOfBirth),
              maritalStatus: p.maritalStatus,
              eduLevelCode: p.eduLevelCode,
              identificationId: p.identificationId,
              expiryDate: formatDateToISOString(p.expiryDate),
              placeOfBirth: p.placeOfBirth,
              eduBackgroundCode: p.eduBackgroundCode,
              identificationIdOld: p.identificationIdOld,
              issuePlace: p.issuePlace || 'Bộ Công an',
            })
          : undefined,
      identityInfoCompany:
        b.customerType === 'CM007.002'
          ? cleanDto({
              corpShortName: c.corpShortName,
              businessLicenseNo: c.businessLicenseNo,
              businessLicenseDate: formatDateToISOString(c.businessLicenseDate),
              issuedBy: c.issuedBy,
              establishedDate: formatDateToISOString(c.establishedDate),
              website: c.website,
              legalRepName: c.legalRepName,
              legalRepTitle: c.legalRepTitle,
              legalRepIdNo: c.legalRepIdNo,
              industryDetail: c.industryDetail,
            })
          : undefined,
      addressInfo: (profile.addressInfo || []).map((addr: any) => ({
        provinceCode: addr.provinceCode,
        wardCode: addr.wardCode,
        address: addr.address,
        isPrimary: booleanToNumber(addr.isPrimary),
      })),
      extendedInfo:
        b.customerType === 'CM007.001'
          ? cleanDto({
              poorHouseholdBookNo: e.poorHouseholdBookNo,
              segmentType: e.segmentType || e.customerType,
              profession: e.profession,
              workplace: e.workplace,
              workAddress: e.workAddress,
              description: e.description,
              isPoorHousehold: booleanToNumber(e.isPoorHousehold),
              segmentCode: e.segmentCode,
              segmentRankCode: e.segmentRankCode,
              jobTitle: e.jobTitle,
              workTimeValue: e.workTimeValue,
              workTimeUnit: e.workTimeUnit,
              contractType: e.contractType,
            })
          : undefined,
      relations: (profile.relations || []).map((rel: any) => ({
        relatedCustomerCode: rel.relatedCustomerCode,
        relatedCustomerName: rel.relatedCustomerName,
        mobileNumber: rel.mobileNumber,
        identificationId: rel.identificationId,
        address: rel.address,
        relationCode: rel.relationCode,
        reciprocalRelationCode: rel.reciprocalRelationCode,
        relationStatus: rel.relationStatus,
      })),
    };

    return removeEmptyProperties(custProfileDto);
  }

  /**
   * Subscribe to form changes để cập nhật newCustomerDto
   */
  subscribeToFormChanges(mainFormGroup: FormGroup, customerRelations: any[]): void {
    mainFormGroup.valueChanges.subscribe(() => {
      const { profile } = this.mapFormToDto(mainFormGroup, customerRelations);
      this.newCustomerDto = profile || {};
    });
  }

  /**
   * Tạo taskAudits bằng cách so sánh oldCustomerDto và newCustomerDto
   */
  generateTaskAudits(): AuditDto[] {
    return buildTaskAdjustData(this.oldCustomerDto, this.newCustomerDto, this.fieldNameMap);
  }
}
