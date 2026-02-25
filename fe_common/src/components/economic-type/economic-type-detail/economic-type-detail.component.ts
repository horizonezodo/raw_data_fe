import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';
import { Action, BtnComponent, FormFieldComponent, ResponseData, ToastService } from '@epas/core';
import { OrganizationService } from '@/services/organization.service';
import { NgClass } from '@angular/common';
import { Organization } from '@/interfaces/organization.interface';
import { CtgInfEconomicType } from '@/interfaces/ctg-inf-economic-type.interface';
import { CtgInfEconomicTypeService } from '@/services/ctg-inf-economic-type.service';

@Component({
  selector: 'lib-economic-type-detail',
  templateUrl: './economic-type-detail.component.html',
  styleUrls: ['./economic-type-detail.component.scss'],
  imports: [ReactiveFormsModule, NgClass, BtnComponent, FormFieldComponent],
})
export class EconomicTypeDetailComponent implements OnInit, OnDestroy {
  formGroup!: FormGroup;
  data: any;
  isView: boolean;
  isEdit: boolean;
  title!: string;
  organizations: Organization[] = [];
  economicType!: CtgInfEconomicType;
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  private readonly economicTypeService = inject(CtgInfEconomicTypeService);
  private readonly organizationService = inject(OrganizationService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<CtgInfEconomicType>);
  public economicTypeResponse = inject(MAT_DIALOG_DATA);

  constructor() {
    const { action, data } = this.economicTypeResponse;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = data;
    this.organizations = data.organizations;
  }

  initForm() {
    this.formGroup = this.fb.group({
      economicTypeCode: [
        '',
        [Validators.required, Validators.maxLength(64)],
        this.validateCodeExist.bind(this),
      ],
      economicTypeName: ['', [Validators.required, Validators.maxLength(256)]],
      orgCode: ['', Validators.required],
      description: ['', Validators.maxLength(512)],
      isActive: [1, Validators.required],
    });
  }
  ngOnInit(): void {
    this.initForm();
    if (this.isView) {
      this.formGroup.disable();
    }
    if (this.data.id) {
      this.getDetail(this.data.id);
    }
    if (this.isEdit) {
      this.title = 'Sửa thông tin loại hình kinh tế';
      this.formGroup.get('economicTypeCode')?.disable();
    } else if (this.isView) {
      this.formGroup.get('economicTypeCode')?.disable();
      this.title = 'Xem thông tin loại hình kinh tế';
    } else {
      this.title = 'Thêm mới thông tin loại hình kinh tế';
    }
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

    if (this.isEdit) {
      const formUpdate = this.formGroup.getRawValue();
      this.update(formUpdate);
    } else if (!this.isView) {
      const formCreate = this.formGroup.getRawValue();
      this.create(formCreate);
    }
  }

  private create(formData: any): void {
    this.economicTypeService
      .create(formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Thêm mới loại hình kinh tế thành công!');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Thêm mới loại hình kinh tế thất bại!');
        },
      });
  }

  private update(formData: any): void {
    this.economicTypeService
      .update(this.data.id, formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật loại hình kinh tế thành công!', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Cập nhật loại hình kinh tế thất bại!', 'Thất bại');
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

  getDetail(id: number): void {
    this.economicTypeService
      .findOne(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: ResponseData<CtgInfEconomicType>) => {
          this.economicType = response.data;
          this.formGroup.patchValue(this.economicType);
        },
        error: () => {
          this.toastService.showError('Lấy thông tin loại hình kinh tế thất bại!');
        },
      });
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.economicTypeService.checkExist(control.value).pipe(
          map((isValid) => {
            if (isValid) {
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
