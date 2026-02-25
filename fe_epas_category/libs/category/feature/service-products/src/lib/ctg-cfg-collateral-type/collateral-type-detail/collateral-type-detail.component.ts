import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  Common,
  CommonService,
  CtgCfgCollateralType,
  CtgCfgCollateralTypeResponse,
  CtgCfgCollateralTypeService,
  Organization,
  OrganizationService,
} from 'category-data-access';
import {
  map,
  Observable,
  ReplaySubject,
  switchMap,
  takeUntil,
  timer,
} from 'rxjs';
import {
  Action,
  DataDialog,
  ResponseData,
  ToastService,
} from '@mfe/service-common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'lib-collateral-type-detail',
  templateUrl: './collateral-type-detail.component.html',
  styleUrls: ['./collateral-type-detail.component.scss'],
})
export class CollateralTypeDetailComponent implements OnInit, OnDestroy {
  formGroup!: FormGroup;
  data: CtgCfgCollateralTypeResponse;
  isView: boolean;
  isEdit: boolean;
  title: string;
  collateralType: CtgCfgCollateralType;
  collateralGroup: Common[] = [];
  organizations: Organization[] = [];
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  constructor(
    private toastService: ToastService,
    private collateralTypeService: CtgCfgCollateralTypeService,
    private organizationService: OrganizationService,
    private commonService: CommonService,
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CtgCfgCollateralType>,
    @Inject(MAT_DIALOG_DATA) public collateralTypeResponse: DataDialog<any>
  ) {
    const { action, data } = collateralTypeResponse;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = data;
  }

  initForm() {
    this.formGroup = this.fb.group({
      collateralTypeCode: [
        '',
        [Validators.required, Validators.maxLength(256)],
        this.validateCodeExist.bind(this),
        Validators.required,
      ],
      collateralTypeName: [
        '',
        [Validators.required, Validators.maxLength(256)],
      ],
      collateralGroupCode: [''],
      orgCode: ['', Validators.required],
      deductionRatio: ['', Validators.max(999.9999)],
      guaranteeRatio: ['', Validators.max(999.9999)],
      riskCoefficient: ['', Validators.max(999.9999)],
      isAccountingValue: [false],
      isAccountingQuantity: [false],
      isActive: [true, [Validators.required]],
      description: ['', Validators.maxLength(512)],
    });
  }
  ngOnInit(): void {
    this.initForm();
    if (this.data) {
      this.getDetail(this.data.id);
    }
    this.getOrganizations();
    if (this.isEdit) {
      this.title = 'Sửa thông tin loại tài sản bảo đảm';
      this.formGroup.get('collateralTypeCode')?.disable();
    } else if (this.isView) {
      this.formGroup.get('collateralTypeCode')?.disable();
      this.title = 'Xem thông tin loại tài sản bảo đảm';
    } else {
      this.title = 'Thêm mới thông tin loại tài sản bảo đảm';
    }
    this.getCollateralGroup();
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.formGroup.markAllAsTouched();
      return;
    }

    let formValue = this.formGroup.getRawValue();
    formValue = {
      ...formValue,
      deductionRatio:
        !formValue.deductionRatio && formValue.deductionRatio !== 0
          ? null
          : parseFloat(parseFloat(formValue.deductionRatio).toFixed(2)),

      guaranteeRatio:
        !formValue.guaranteeRatio && formValue.guaranteeRatio !== 0
          ? null
          : parseFloat(parseFloat(formValue.guaranteeRatio).toFixed(2)),

      riskCoefficient:
        !formValue.riskCoefficient && formValue.riskCoefficient !== 0
          ? null
          : parseFloat(parseFloat(formValue.riskCoefficient).toFixed(2)),
    };

    if (this.isEdit) {
      this.update(formValue);
    } else if (!this.isView) {
      this.create(formValue);
    }
  }

  private create(formData: any): void {
    this.collateralTypeService
      .create(formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Thêm mới báo cáo thành công!');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Thêm mới báo cáo thất bại!');
        },
      });
  }

  private update(formData: any): void {
    this.collateralTypeService
      .update(this.data.id, formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess(
            'Cập nhật báo cáo thành công!',
            'Thành công'
          );
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Cập nhật báo cáo thất bại!', 'Thất bại');
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  getOrganizations(): void {
    this.organizationService
      .getAllOrganization()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: ResponseData<Organization[]>) => {
          this.organizations = response.data;
        },
        error: () => {
          this.toastService.showError(
            'Lấy danh sách tổ chức tín dụng thất bại!'
          );
        },
      });
  }

  getDetail(id: number): void {
    this.collateralTypeService
      .findOne(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: ResponseData<CtgCfgCollateralType>) => {
          this.collateralType = response.data;
          this.formGroup.patchValue(this.collateralType);
        },
        error: () => {
          this.toastService.showError(
            'Lấy thông tin loại tài sản bảo đảm thất bại!'
          );
        },
      });
  }

  getCollateralGroup(): void {
    const typeCode = 'CM053';
    this.commonService
      .getAllByTypeCode(typeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: Common[]) => {
          this.collateralGroup = response;
        },
        error: () => {
          this.toastService.showError(
            'Lấy danh sách nhóm tài sản bảo đảm thất bại!'
          );
        },
      });
  }

  validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.collateralTypeService.checkExist(control.value).pipe(
          map((isValid) => {
            if (isValid) {
              return {
                isExist: true,
              };
            }
            return null;
          })
        )
      )
    );
  }
}
