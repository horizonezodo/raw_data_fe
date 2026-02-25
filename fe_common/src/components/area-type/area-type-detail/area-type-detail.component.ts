import {
  ChangeDetectorRef,
  Component, inject,
  Inject,
  OnDestroy,
  OnInit,
  Optional
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ReplaySubject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Action, BtnComponent, DataDialog, FormFieldComponent, ToastService } from '@epas/core';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { CtgComAreaTypeModel } from '@/interfaces/ctg-com-area-type.interface';
import { CtgComAreaTypeService } from '@/services/ctg-com-area-type.service';

@Component({
  selector: 'lib-area-type-detail',
  templateUrl: './area-type-detail.component.html',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    BtnComponent,
    FormFieldComponent,
  ]
})
export class AreaTypeDetailComponent implements OnInit, OnDestroy {
  form!: FormGroup;
  title = 'Thêm loại khu vực';

  organizations!: ComInfOrganizationModel[];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  isView: boolean = false;
  isEdit: boolean = false;
  isAdd: boolean = false;
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly ctgComAreaTypeService = inject(CtgComAreaTypeService);
  private readonly fb = inject(FormBuilder);

  constructor(
    @Optional() private readonly dialogRef: MatDialogRef<AreaTypeDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public areaType: DataDialog<any>
  ) {
    console.log(areaType);
    if (areaType.action == Action.VIEW) {
      this.isView = true;
    }
    if (areaType.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (areaType.action == Action.ADD) {
      this.isAdd = true;
    }
  }
  initForm() {
    this.form = this.fb.group({
      areaTypeCode: ['', Validators.required],
      areaTypeName: ['', Validators.required],
      description: [''],
    });
  }

  getControl(controlName: string): FormControl {
    return this.form.get(controlName) as FormControl;
  }

  ctgComAreaType: CtgComAreaTypeModel = new CtgComAreaTypeModel();
  createAreaType(data: CtgComAreaTypeModel) {
    this.ctgComAreaTypeService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.cdr.detectChanges();
          this.toastService.showSuccess('tạo mới thành công', 'Success');
          this.closeModal();
        },
        error: () => {
          this.toastService.showError('Lỗi tạo dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }
  updateAreaType(data: CtgComAreaTypeModel) {
    this.ctgComAreaTypeService
      .update(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.cdr.detectChanges();
          this.toastService.showSuccess('sửa thành công', 'Success');
          this.closeModal();
        },
        error: () => {
          this.toastService.showError('Lỗi sửa dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

  getDetail(areaTypeCode: string) {
    this.ctgComAreaTypeService
      .getDetail(areaTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.ctgComAreaType = res.data;

          this.form.patchValue(this.ctgComAreaType);
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }
  onView() {
    this.form.disable();
    this.getDetail(this.areaType.data.areaTypeCode);

    this.form.patchValue(this.ctgComAreaType);
    this.form.get('active')?.setValue(!this.ctgComAreaType?.isActive);
  }
  onEdit() {
    this.getDetail(this.areaType.data.areaTypeCode);
    this.form.get('areaTypeCode')?.disable();

    this.form.get('active')?.setValue(!this.ctgComAreaType?.isActive);
  }
  onSubmit() {
    if (this.form.invalid) {
      this.toastService.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.form.markAllAsTouched();
      return;
    }
    this.ctgComAreaType = this.getTrimmedValue(this.form);

    if (this.isEdit) {
      this.updateAreaType(this.ctgComAreaType);
    } else {
      this.createAreaType(this.ctgComAreaType);
    }
  }
  getTrimmedValue(form: FormGroup): any {
    const raw = form.getRawValue();
    const trimmed: any = {};
    for (const key in raw) {
      const val = raw[key];
      trimmed[key] = typeof val === 'string' ? val.trim() : val;
    }
    return trimmed;
  }
  closeModal() {
    this.dialogRef.close(true);
  }
  onMode() {
    if (this.isEdit) {
      this.title = 'Sửa thông tin loại khu vực';
      this.onEdit();
    } else if (this.isView) {
      console.log(this.isView);
      this.title = 'Xem chi tiết thông tin loại khu vực';
      this.onView();
    }
  }

  ngOnInit(): void {
    this.initForm();

    this.onMode();
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
