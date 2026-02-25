import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import {
  CtgInfProvinceModel,
  CtgInfProvinceService,
} from 'category-data-access';
import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';

@Component({
  selector: 'lib-province-detail',

  templateUrl: './province-detail.component.html',
  styleUrls: ['./province-detail.component.scss'],
})
export class ProvinceDetailComponent implements OnInit, OnDestroy {
  form: FormGroup;
  title: string;
  isView: boolean;
  isEdit: boolean;
  isAdd: boolean;
  isLoading: boolean = true;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private ts: ToastService,
    private dialogRef: MatDialogRef<ProvinceDetailComponent>,
    private ctgInfProvinceService: CtgInfProvinceService,
    @Inject(MAT_DIALOG_DATA)
    public ctgInfProvince: DataDialog<any>
  ) {
    if (ctgInfProvince.action == Action.VIEW) {
      this.isView = true;
    }
    if (ctgInfProvince.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (ctgInfProvince.action == Action.ADD) {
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
  province: CtgInfProvinceModel;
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
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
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
      this.ts.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.form.markAllAsTouched();
      return;
    }
    this.province = this.getTrimmedValue(this.form);

    this.isEdit ? this.onUpdate(this.province) : this.onCreate(this.province);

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
          return;
        },
        error: () => {
          this.ts.showError('Lỗi update dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
          return;
        },
      });
  }
  onCreate(data: CtgInfProvinceModel) {
    this.ctgInfProvinceService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.ts.showSuccess('Tạo mới thành công', 'Success');

          this.isLoading = false;
          this.cdr.detectChanges();
          this.closeModal(false);
        },
        error: () => {
          this.ts.showError('Lỗi tạo mới dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

    validateProvinceCodeExist(
      control: AbstractControl
    ): Observable<ValidationErrors | null> {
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
            })
          )
        )
      );
    }
  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
