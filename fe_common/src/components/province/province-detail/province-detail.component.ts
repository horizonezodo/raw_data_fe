import { CtgInfProvinceModel } from '@/interfaces/ctg-inf-province.interface';
import { CtgInfProvinceService } from '@/services/ctg-inf-province.service';
import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  Action,
  BtnComponent,
  DataDialog,
  FormFieldComponent,
  ToastService,
  TextareaComponent,
} from '@epas/core';
import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';

@Component({
  selector: 'app-province-detail',
  templateUrl: './province-detail.component.html',
  styleUrls: ['./province-detail.component.scss'],
  imports: [BtnComponent, ReactiveFormsModule, NgClass, FormFieldComponent, TextareaComponent],
})
export class ProvinceDetailComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<ProvinceDetailComponent>);
  private readonly ctgInfProvinceService = inject(CtgInfProvinceService);
  public ctgInfProvince = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  form!: FormGroup;
  title = '';
  isView = false;
  isEdit = false;
  isAdd = false;
  isLoading = true;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor() {
    if (this.ctgInfProvince.action == Action.VIEW) {
      this.isView = true;
    }
    if (this.ctgInfProvince.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (this.ctgInfProvince.action == Action.ADD) {
      this.isAdd = true;
    }
  }

  initForm() {
    this.form = this.fb.group({
      provinceCode: ['', [Validators.required], this.validateProvinceCodeExist.bind(this)],
      provinceName: ['', [Validators.required]],
      taxCode: [''],
      description: [''],
    });
  }
  ngOnInit() {
    this.initForm();
    if (this.isView) {
      this.getInfo(this.ctgInfProvince.data);
      this.onView();
    } else if (this.isEdit) {
      this.getInfo(this.ctgInfProvince.data);
      this.onEdit();
    } else {
      this.onAdd();
    }
  }
  province!: CtgInfProvinceModel;
  getInfo(data: CtgInfProvinceModel) {
    this.ctgInfProvinceService
      .getDetail(data.provinceCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.province = res.data;

          this.form?.patchValue(res.data);

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Lỗi');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  onView() {
    this.title = 'Xem chi tiết thông tin Tỉnh | Thành phố';

    this.form.disable();
  }

  onEdit() {
    this.title = 'Sửa thông tin Tỉnh | Thành phố';
    this.form.get('provinceCode')?.disable();
  }
  onAdd() {
    this.title = 'Thêm mới thông tin Tỉnh | Thành phố';
  }

  onSubmit() {
    if (this.form.invalid) {
      this.ts.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.form.markAllAsTouched();
      return;
    }
    this.province = this.getTrimmedValue(this.form);

    if (this.isEdit) {
      this.onUpdate(this.province);
    } else {
      this.onCreate(this.province);
    }

    this.closeModal(true);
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

  onUpdate(data: CtgInfProvinceModel) {
    this.ctgInfProvinceService
      .update(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();
          this.ts.showSuccess('Sửa thành công', 'Success');
          this.closeModal(false);
        },
        error: () => {
          this.ts.showError('Lỗi update dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  onCreate(data: CtgInfProvinceModel) {
    this.ctgInfProvinceService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.ts.showSuccess('Tạo mới thành công', 'Thành công');

          this.isLoading = false;
          this.cdr.detectChanges();
          this.closeModal(false);
        },
        error: () => {
          this.ts.showError('Lỗi tạo mới dữ liệu', 'Lỗi');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  validateProvinceCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.ctgInfProvinceService.checkExist(control.value).pipe(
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
  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.form.get(controlName) as FormControl;
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
