import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup, ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import {
  map,
  Observable,
  ReplaySubject,
  switchMap,
  takeUntil,
  timer,
} from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CtgCfgCollateralType, CtgCfgCollateralTypeResponse } from '@/interfaces/ctg-cfg-collateral-type.interface';
import { Common } from '@/interfaces/common.interface';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { Action, BtnComponent, FormFieldComponent, ResponseData, ToastService } from '@epas/core';
import { CtgCfgCollateralTypeService } from '@/services/ctg-cfg-collateral-type.service';
import { OrganizationService } from '@/services/organization.service';
import { CommonService } from '@/services/common.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'lib-collateral-type-detail',
  templateUrl: './collateral-type-detail.component.html',
  styleUrls: ['./collateral-type-detail.component.scss'],
  imports: [ReactiveFormsModule, NgClass, BtnComponent, FormFieldComponent],
})
export class CollateralTypeDetailComponent implements OnInit, OnDestroy {
  formGroup!: FormGroup;
  data: CtgCfgCollateralTypeResponse;
  isView: boolean;
  isEdit: boolean;
  title!: string;
  collateralType!: CtgCfgCollateralType;
  collateralGroup: Common[] = [];
  organizations: ComInfOrganizationModel[] = [];
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  private readonly fb = inject(FormBuilder);
  private readonly collateralTypeService = inject(CtgCfgCollateralTypeService);
  private readonly organizationService = inject(OrganizationService);
  private readonly commonService = inject(CommonService);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<CtgCfgCollateralType>);
  public collateralTypeResponse = inject(MAT_DIALOG_DATA);

  constructor() {
    const { action, data } = this.collateralTypeResponse;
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
      collateralTypeName: ['', [Validators.required, Validators.maxLength(256)]],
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
    if (this.isView) {
      this.formGroup.disable();
    }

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
        'Cảnh báo',
      );
      this.formGroup.markAllAsTouched();
      return;
    }

    let formValue = this.formGroup.getRawValue();
    const round2 = (value: unknown): number | null =>
      value == null || value === ''
        ? null
        : Number.parseFloat(Number(value).toFixed(2));

    formValue = {
      ...formValue,
      deductionRatio: round2(formValue.deductionRatio),
      guaranteeRatio: round2(formValue.guaranteeRatio),
      riskCoefficient: round2(formValue.riskCoefficient),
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
          this.toastService.showSuccess('Cập nhật báo cáo thành công!', 'Thành công');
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
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: ResponseData<ComInfOrganizationModel[]>) => {
          this.organizations = response.data;
        },
        error: () => {
          this.toastService.showError('Lấy danh sách tổ chức tín dụng thất bại!');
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
          this.toastService.showError('Lấy thông tin loại tài sản bảo đảm thất bại!');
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
          this.toastService.showError('Lấy danh sách nhóm tài sản bảo đảm thất bại!');
        },
      });
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.collateralTypeService.checkExist(control.value).pipe(
          map((isValid) => {
            if (isValid) {
              this.toastService.showError(
                'Mã loại tài sản đã tồn tại trong hệ thống !'
              );
              return {
                isExist: true,
              };
            }
            return null;
          }),
        ),
      ),
    );
  }
}
