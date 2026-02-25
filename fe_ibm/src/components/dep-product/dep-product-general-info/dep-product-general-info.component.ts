import { NgClass, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import {
  Action,
  BtnComponent,
  DataDialog,
  FormFieldComponent,
  TextareaComponent,
  ToastService,
  MODAL_SIZE,
} from '@epas/core';

import { ReplaySubject, takeUntil } from 'rxjs';
import { MatCheckbox } from '@angular/material/checkbox';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';
import { DepProductService } from '@/services/dep-product.service';
import { DepProductModel } from '@/interfaces/dep-product.interface';
import { DepProductDtlInfoComponent } from '../dep-product-dtl-info/dep-product-dtl-info.component'; // <-- adjust path if needed
import { InterestRateComponent } from './interest-rate/interest-rate.component';
import { AccClassComponent } from './acc-class/acc-class.component';
import { AccStructureComponent } from './acc-structure/acc-structure.component';
import { EarlyInterestRateComponent } from './early-interest-rate/early-interest-rate.component';
import { Organization } from '@/interfaces/organization.interface';
import { OrganizationService } from '@/services/organization.service';
import { CurrencyTypeService } from '@/services/currency-type.service';
import { CurrencyType } from '@/interfaces/currency-type.interface';
import { DepProductDtlModel } from '@/interfaces/dep-product-dtl.interface';
import { IbmCfgDepIntRateService } from '@/services/ibm-cfg-dep-int-rate.service';
import { FacAccClassService } from '@/services/fac-acc-class.service';
import { FacAccStructureService } from '@/services/fac-acc-structure.service';
import { InterestRate } from '@/interfaces/interest-rate.interface';
import { AccClass } from '@/interfaces/acc-class.interface';
import { AccStructure } from '@/interfaces/acc-structure.interface';

@Component({
  selector: 'app-dep-product-general-info',
  templateUrl: './dep-product-general-info.component.html',
  styleUrls: ['./dep-product-general-info.component.scss'],
  imports: [
    ReactiveFormsModule,
    NgClass,
    BtnComponent,
    FormFieldComponent,
    MatCheckbox,
    TextareaComponent,
    DatePipe,
    DepProductDtlInfoComponent,
  ],
  standalone: true,
})
export class DepProductGeneralInfoComponent implements OnInit, OnDestroy {
  private readonly toastService = inject(ToastService);
  private readonly depProductService = inject(DepProductService);
  private readonly organizationService = inject(OrganizationService);
  private readonly commonService = inject(CommonService);
  private readonly currencyTypeService = inject(CurrencyTypeService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<DepProductGeneralInfoComponent>);
  public country = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ibmCfgDepIntRateService = inject(IbmCfgDepIntRateService);
  private readonly facAccClassService = inject(FacAccClassService);
  private readonly facAccStructureService = inject(FacAccStructureService);

  title = '';
  formDepProduct!: FormGroup;
  data: DepProductModel;
  isAdd: boolean;
  isView: boolean;
  isEdit: boolean;
  searchCtrl = new FormControl<string>('');
  detailList: any[] = [];
  private detailListSource: any[] = [];
  lstOrganization: Organization[] = [];
  ibmDepProductTypeCodeList: Common[] = [];
  interestPaymentMethodList: Common[] = [];
  currencyCodeList: CurrencyType[] = [];
  termUnitList: Common[] = [];
  cfgDepProductDtls: DepProductDtlModel[] = [];
  @ViewChild(DepProductDtlInfoComponent) depProductDtlInfoComponent?: DepProductDtlInfoComponent;

  public selectedInterestRateName: string = '';
  public selectedAccClassName: string = '';
  public selectedAccStructureName: string = '';
  public selectedEarlyInterestRateName: string = '';

  private interestRateList: { interestRateCode: string; interestRateName: string }[] = [];
  private accClassList: { accClassCode: string; accClassName: string }[] = [];
  private accStructureList: { accStructureCode: string; accStructureName: string }[] = [];

  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor() {
    const { action } = this.country;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.isAdd = action == Action.ADD;
    this.data = this.country.data;
  }

  initForm() {
    this.formDepProduct = this.fb.group(
      {
        ibmDepProductCode: ['', [Validators.required]],
        orgCode: ['%', [Validators.required]],
        ibmDepProductName: ['', [Validators.required]],
        ibmDepProductTypeCode: ['', [Validators.required]],
        interestPaymentMethod: ['', [Validators.required]],
        currencyCode: ['VND', [Validators.required]],
        termValue: ['', [Validators.required]],
        termUnit: ['', [Validators.required]],
        effectiveDate: [''],
        expiryDate: [''],
        interestRateCode: ['', [Validators.required]],
        accClassCode: ['', [Validators.required]],
        accStructureCode: ['', [Validators.required]],
        earlyInterestCode: ['', [Validators.required]],
        description: [''],
        applyAllOrgCode: [false],
      },
      { validators: [this.expiryAfterEffectiveValidator()] },
    );
    this.syncApplyAllOrgCodeFromOrgCode();
  }

  ngOnInit(): void {
    this.initForm();
    this.getAllCommon('CM134', 'ibmDepProductTypeCodeList');
    this.getAllCommon('CM135', 'interestPaymentMethodList');
    this.getAllCommon('CM148', 'termUnitList');
    this.getAllOrganization();
    this.getAllCurrencyTypes();
    this.loadInterestRateList();
    this.loadAccClassList();
    this.loadAccStructureList();

    if (this.isEdit) {
      this.title = 'Sửa thông tin sản phẩm tiền gửi';
      this.formDepProduct.get('ibmDepProductCode')?.disable();
    } else if (this.isView) {
      this.formDepProduct.disable();
      this.title = 'Xem thông tin sản phẩm tiền gửi';
    } else {
      this.title = 'Thêm mới thông tin sản phẩm tiền gửi khác';
    }

    if ((this.isEdit || this.isView) && this.data?.ibmDepProductCode) {
      this.getProductDetail(this.data.ibmDepProductCode);
      return;
    }

    if (this.data) {
      this.formDepProduct.patchValue(this.data);
      this.syncApplyAllOrgCodeFromOrgCode();
    }

    this.formDepProduct
      .get('orgCode')
      ?.valueChanges.pipe(takeUntil(this.destroyed$))
      .subscribe(() => this.syncApplyAllOrgCodeFromOrgCode());

    const maybeDetails = (this.data as any)?.detailList ?? (this.data as any)?.details ?? [];
    this.detailList = Array.isArray(maybeDetails) ? [...maybeDetails] : [];
    this.detailListSource = [...this.detailList];

    this.searchCtrl.valueChanges.pipe(takeUntil(this.destroyed$)).subscribe((term) => {
      const q = String(term ?? '')
        .toLowerCase()
        .trim();

      if (q.length === 0) {
        this.detailList = [...this.detailListSource];
        return;
      }

      this.detailList = this.detailListSource.filter((d) =>
        Object.values(d ?? {}).some((v) => {
          if (v === null || v === undefined) {
            return false;
          }

          if (typeof v === 'string') {
            return v.toLowerCase().includes(q);
          }

          if (typeof v === 'number' || typeof v === 'boolean') {
            return String(v).toLowerCase().includes(q);
          }

          return false;
        }),
      );
    });
  }

  onSubmit(): void {
    if (this.formDepProduct.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo',
      );
      this.formDepProduct.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formDepProduct.getRawValue();
      this.updateProduct(formUpdate);
    } else if (!this.isView) {
      const formCreate = this.formDepProduct.getRawValue();
      this.createProduct(formCreate);
    }
  }

  private createProduct(formData: any): void {
    const cfgDepProductDtls = this.depProductDtlInfoComponent?.cfgDepProductDtls ?? [];
    const payload = {
      ...formData,
      cfgDepProductDtlDTOs: cfgDepProductDtls,
    };
    this.depProductService.create(payload).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm mới sản phẩm tiền gửi thành công!');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Thêm mới sản phẩm tiền gửi thất bại!');
      },
    });
  }

  private updateProduct(formData: any): void {
    const cfgDepProductDtls = this.depProductDtlInfoComponent?.cfgDepProductDtls ?? [];
    const payload = {
      ...formData,
      cfgDepProductDtlDTOs: cfgDepProductDtls,
    };
    this.depProductService.update(payload, this.data.id).subscribe({
      next: () => {
        this.toastService.showSuccess(
          'Cập nhật thông tin sản phẩm tiền gửi thành công!',
          'Thành công',
        );
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Cập nhật thông tin sản phẩm tiền gửi thất bại!');
      },
    });
  }

  getProductDetail(productCode: string) {
    if (!productCode) {
      return;
    }
    this.depProductService.detail(productCode).subscribe({
      next: (res: any) => {
        if (res?.data) {
          const data = res.data;

          const formData = {
            ...data,
            effectiveDate: this.toInputDate(data.effectiveDate),
            expiryDate: this.toInputDate(data.expiryDate),
          };

          this.formDepProduct.patchValue(formData);
          this.syncApplyAllOrgCodeFromOrgCode();
          this.resolveNamesByCode();

          // Gán dữ liệu cho component con - OnChanges sẽ tự động cập nhật
          this.cfgDepProductDtls = Array.isArray(data.cfgDepProductDtlDTOs)
            ? [...data.cfgDepProductDtlDTOs]
            : [];

          if (this.isView) {
            this.formDepProduct.disable();
          }
        }
      },
      error: () => {
        this.toastService.showError('Lấy chi tiết sản phẩm tiền gửi thất bại!');
      },
    });
  }

  getAllCommon(commonCode: string, targetKey: keyof this) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res: any) => {
        this[targetKey] = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách chung thất bại!');
      },
    });
  }

  getAllOrganization() {
    this.organizationService.getAllOrganization().subscribe({
      next: (res: any) => {
        this.lstOrganization = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách chi nhánh thất bại!');
      },
    });
  }

  getAllCurrencyTypes(): void {
    this.currencyTypeService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: CurrencyType[]) => {
          this.currencyCodeList = response;
        },
        error: () => {
          this.toastService.showError('Lấy thông tin loại tiền tệ thất bại!');
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.formDepProduct.get(controlName) as FormControl;
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  onPickInterestRate(): void {
    const dialogRef = this.dialog.open(InterestRateComponent, {
      ...MODAL_SIZE.SMALL,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((picked: InterestRate) => {
      if (picked) {
        const code = (picked as any)?.interestCode ?? (picked as any)?.code ?? '';
        const name = (picked as any)?.interestName ?? (picked as any)?.name ?? '';

        const ctrl = this.formDepProduct.get('interestRateCode');
        if (ctrl) {
          ctrl.setValue(code);
        }
        this.selectedInterestRateName = name;
      }
    });
  }

  onPickAccClass(): void {
    const dialogRef = this.dialog.open(AccClassComponent, {
      ...MODAL_SIZE.SMALL,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((picked: AccClass) => {
      if (picked) {
        const code = (picked as any)?.accClassCode ?? (picked as any)?.code ?? '';
        const name = (picked as any)?.accClassName ?? (picked as any)?.name ?? '';

        const ctrl = this.formDepProduct.get('accClassCode');
        if (ctrl) {
          ctrl.setValue(code);
        }
        this.selectedAccClassName = name;
      }
    });
  }

  onPickAccStructure(): void {
    const dialogRef = this.dialog.open(AccStructureComponent, {
      ...MODAL_SIZE.SMALL,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((picked: AccStructure) => {
      if (picked) {
        const code = (picked as any)?.accStructureCode ?? (picked as any)?.code ?? '';
        const name = (picked as any)?.accStructureName ?? (picked as any)?.name ?? '';

        const ctrl = this.formDepProduct.get('accStructureCode');
        if (ctrl) {
          ctrl.setValue(code);
        }
        this.selectedAccStructureName = name;
      }
    });
  }

  onPickEarlyInterestRate(): void {
    const dialogRef = this.dialog.open(EarlyInterestRateComponent, {
      ...MODAL_SIZE.SMALL,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((picked: InterestRate) => {
      if (picked) {
        const code = (picked as any)?.interestCode ?? (picked as any)?.code ?? '';
        const name = (picked as any)?.interestName ?? (picked as any)?.name ?? '';

        const ctrl = this.formDepProduct.get('earlyInterestCode');
        if (ctrl) {
          ctrl.setValue(code);
        }
        this.selectedEarlyInterestRateName = name;
      }
    });
  }

  /** Đồng bộ checkbox "Áp dụng tất cả chi nhánh": tick khi orgCode là "Tất cả" (%) */
  private syncApplyAllOrgCodeFromOrgCode(): void {
    const org = this.formDepProduct.get('orgCode')?.value;
    this.formDepProduct.get('applyAllOrgCode')?.setValue(org === '%', { emitEvent: false });
  }

  /** Tải danh sách lãi suất để tra tên theo code */
  private loadInterestRateList(): void {
    this.ibmCfgDepIntRateService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.interestRateList = (res.data || []).map((x: any) => ({
            interestRateCode: x.interestRateCode ?? '',
            interestRateName: x.interestRateName ?? '',
          }));
          this.resolveNamesByCode();
        },
      });
  }

  /** Tải danh sách phân loại để tra tên theo code */
  private loadAccClassList(): void {
    this.facAccClassService
      .search('', { page: 0, size: 500 })
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          const content = res.data?.content || [];
          this.accClassList = content.map((x: any) => ({
            accClassCode: x.accClassCode ?? '',
            accClassName: x.accClassName ?? '',
          }));
          this.resolveNamesByCode();
        },
      });
  }

  /** Tải danh sách cấu trúc TK để tra tên theo code */
  private loadAccStructureList(): void {
    this.facAccStructureService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          const arr = Array.isArray(res.data) ? res.data : [];
          this.accStructureList = arr.map((x: any) => ({
            accStructureCode: x.accStructureCode ?? '',
            accStructureName: x.accStructureName ?? '',
          }));
          this.resolveNamesByCode();
        },
      });
  }

  /** Tra tên (name) theo code trong các danh sách đã tải */
  private resolveNamesByCode(): void {
    const f = this.formDepProduct;
    if (!f) return;

    this.resolveName(
      f.get('interestRateCode')?.value,
      this.interestRateList,
      (x) => x.interestRateCode,
      (x) => x.interestRateName,
      (name) => (this.selectedInterestRateName = name),
    );

    this.resolveName(
      f.get('accClassCode')?.value,
      this.accClassList,
      (x) => x.accClassCode,
      (x) => x.accClassName,
      (name) => (this.selectedAccClassName = name),
    );

    this.resolveName(
      f.get('accStructureCode')?.value,
      this.accStructureList,
      (x) => x.accStructureCode,
      (x) => x.accStructureName,
      (name) => (this.selectedAccStructureName = name),
    );

    this.resolveName(
      f.get('earlyInterestCode')?.value,
      this.interestRateList,
      (x) => x.interestRateCode,
      (x) => x.interestRateName,
      (name) => (this.selectedEarlyInterestRateName = name),
    );
  }

  private resolveName<T>(
    code: any,
    list: T[],
    getCode: (item: T) => any,
    getName: (item: T) => string | undefined,
    setter: (name: string) => void,
  ): void {
    if (!code || !list?.length) return;

    const found = list.find((item) => String(getCode(item) ?? '') === String(code ?? ''));

    if (found) {
      setter(getName(found) ?? '');
    }
  }

  private expiryAfterEffectiveValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const effectiveCtrl = group.get('effectiveDate');
      const expiryCtrl = group.get('expiryDate');

      if (!effectiveCtrl || !expiryCtrl) {
        return null;
      }

      const effectiveDate = this.parseDate(effectiveCtrl.value);
      const expiryDate = this.parseDate(expiryCtrl.value);

      if (!effectiveDate || !expiryDate) {
        this.clearExpiryError(expiryCtrl);
        return null;
      }

      if (expiryDate.getTime() > effectiveDate.getTime()) {
        this.clearExpiryError(expiryCtrl);
        return null;
      }

      this.setExpiryError(expiryCtrl);
      return { expiryAfterEffective: true };
    };
  }

  private parseDate(value: unknown): Date | null {
    if (!value) {
      return null;
    }

    if (value instanceof Date) {
      return value;
    }

    if (typeof value === 'string' && this.isYmd(value)) {
      return this.parseYmd(value);
    }

    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) {
      return null;
    }

    return date;
  }

  private toInputDate(value: unknown): string {
    const date = this.parseDate(value);
    if (!date) {
      return '';
    }

    const y = String(date.getFullYear());
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private isYmd(value: string): boolean {
    return /^\d{4}-\d{2}-\d{2}$/.test(value);
  }

  private parseYmd(value: string): Date {
    const [y, m, d] = value.split('-').map((v) => Number(v));
    return new Date(y, m - 1, d);
  }

  private setExpiryError(control: AbstractControl): void {
    const errors = control.errors ?? {};
    if (errors['expiryAfterEffective']) {
      return;
    }

    control.setErrors({ ...errors, expiryAfterEffective: true });
  }

  private clearExpiryError(control: AbstractControl): void {
    const errors = control.errors ?? {};
    if (!errors['expiryAfterEffective']) {
      return;
    }

    const { expiryAfterEffective, ...rest } = errors;
    control.setErrors(Object.keys(rest).length ? rest : null);
  }
}
