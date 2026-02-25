import { HrmCfgOrgUnitSearch } from '@/interfaces/org-unit.interface';
import { HrmCfgOrgUnitService } from '@/services/org-unit.service';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, BtnComponent, DataDialog, FormFieldComponent, ToastService } from '@epas/core';
import { Observable, ReplaySubject, takeUntil } from 'rxjs';
import { NgClass } from '@angular/common';
import { Common } from '@/interfaces/common.interface';
import { CommonService } from '@/services/common.service';

@Component({
  selector: 'app-org-unit-detail',
  imports: [BtnComponent, FormFieldComponent, ReactiveFormsModule, NgClass],
  templateUrl: './org-unit-detail.component.html',
  standalone: true,
})
export class OrgUnitDetailComponent implements OnInit, OnDestroy {
  private readonly toastService = inject(ToastService);
  private readonly orgUnitService = inject(HrmCfgOrgUnitService);
  private readonly commonService = inject(CommonService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<OrgUnitDetailComponent>);
  private readonly orgUnit = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly unitTypeCode = 'CM067';
  private readonly orgLevelCode = 'CM064';
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  formPosition!: FormGroup;
  data: HrmCfgOrgUnitSearch;
  isView: boolean;
  isEdit: boolean;
  title = '';
  listUnitType: Common[] = [];
  listOrgLevel: Common[] = [];

  constructor() {
    const { action } = this.orgUnit;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = this.orgUnit.data;
  }

  initForm() {
    this.formPosition = this.fb.group({
      orgUnitCode: ['', [Validators.required]],
      orgUnitName: ['', [Validators.required]],
      orgLevelCode: ['', [Validators.required]],
      unitTypeCode: ['', [Validators.required]],
      isActive: [1, [Validators.required]],
      parentCode: [''],
      description: ['', [Validators.maxLength(512)]],
    });
    this.loadCreateFormData(
      this.unitTypeCode,
      this.listUnitType,
      'Lấy thông tin loại đơn vị thất bại!',
    );
    this.loadCreateFormData(
      this.orgLevelCode,
      this.listOrgLevel,
      'Lấy thông tin cấp bậc tổ chức thất bại!',
    );
  }

  ngOnInit(): void {
    this.initForm();

    if (this.isEdit || this.isView) {
      this.getDetail(this.data.id);
    }

    if (this.isEdit) {
      this.title = 'Sửa thông tin phòng ban';
      this.formPosition.get('orgUnitCode')?.disable();
      return;
    }

    if (this.isView) {
      this.title = 'Xem thông tin phòng ban';
      this.formPosition.disable();
      return;
    }

    this.title = 'Thêm mới thông tin phòng ban';
  }

  onSubmit(): void {
    if (this.formPosition.invalid || this.isView) {
      this.handleInvalidForm();
      return;
    }

    const formData = this.formPosition.getRawValue();

    this.isEdit
      ? this.updateReport(formData)
      : this.createReport(formData);
  }

  private handleInvalidForm(): void {
    this.toastService.showWarning(
      'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
      'Cảnh báo',
    );
    this.formPosition.markAllAsTouched();
  }

  private submitRequest(
    request$: Observable<any>,
    successMsg: string,
    errorMsg: string
  ): void {
    request$.subscribe({
      next: () => {
        this.toastService.showSuccess(successMsg);
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError(errorMsg);
      },
    });
  }

  private createReport(formData: any): void {
    this.submitRequest(
      this.orgUnitService.create(formData),
      'Thêm mới phòng ban thành công!',
      'Thêm mới phòng ban thất bại!'
    );
  }

  private updateReport(formData: any): void {
    this.submitRequest(
      this.orgUnitService.update(formData, this.data.id),
      'Cập nhật thông tin phòng ban thành công!',
      'Cập nhật thông tin phòng ban thất bại!'
    );
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.formPosition.get(controlName) as FormControl;
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  loadCreateFormData(commonCode: string, targetList: Common[], message: string): void {
    this.commonService
      .getAllByTypeCode(commonCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: Common[]) => {
          targetList.length = 0;
          targetList.push(...response);
        },
        error: () => {
          this.toastService.showError(message);
        },
      });
  }

  private getDetail(id: number): void {
    this.orgUnitService.getDetail(id).subscribe({
      next: (res) => {
        this.formPosition.patchValue(res.data);
      },
      error: () => {
        this.toastService.showError('Lấy thông tin phòng ban thắt bại!');
      },
    });
  }
}
