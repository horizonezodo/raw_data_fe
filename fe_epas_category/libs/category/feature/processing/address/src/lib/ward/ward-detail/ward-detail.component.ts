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
  CtgInfWardModel,
  CtgInfWardService,
} from 'category-data-access';
import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';

@Component({
  selector: 'lib-ward-detail',

  templateUrl: './ward-detail.component.html',
  styleUrls: ['./ward-detail.component.scss'],
})
export class WardDtlComponent implements OnInit, OnDestroy {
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
    private dialogRef: MatDialogRef<WardDtlComponent>,
    private ctgInfWardService: CtgInfWardService,
    private ctgInfProvinceService: CtgInfProvinceService,

    @Inject(MAT_DIALOG_DATA)
    public ctgInfWard: DataDialog<any>
  ) {
    if (ctgInfWard.action == Action.VIEW) {
      this.isView = true;
    }
    if (ctgInfWard.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (ctgInfWard.action == Action.ADD) {
      this.isAdd = true;
    }
  }

  initForm() {
    this.form = this.fb.group({
      wardCode: ['', [Validators.required],this.validateWardCodeExist.bind(this)],
      wardName: ['', [Validators.required]],
      provinceCode: ['', [Validators.required]],
      description: [''],
    });
  }
  ngOnInit() {
    this.initForm();

    if (this.isView) {
      this.getInfo(this.ctgInfWard.data);
      this.onView();
    } else if (this.isEdit) {
      this.getInfo(this.ctgInfWard.data);
      this.onEdit();
    } else {
      this.onAdd();
    }
    this.getAllProvince();
  }
  ward: CtgInfWardModel;
  getInfo(data: CtgInfWardModel) {
    this.ctgInfWardService
      .getDetail(data.wardCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.ward = res.data;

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

  provinces: CtgInfProvinceModel[];
  getAllProvince() {
    this.ctgInfProvinceService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.provinces = res.data;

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
    this.title = 'Xem chi tiết thông tin Phường | Xã';

    this.form.disable();
  }

  onEdit() {
    this.title = 'Sửa thông tin Phường | Xã';
    this.form.get('wardCode')?.disable();
  }
  onAdd() {
    this.title = 'Thêm mới thông tin Phường | Xã';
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
    this.ward = this.getTrimmedValue(this.form);

    this.isEdit ? this.onUpdate(this.ward) : this.onCreate(this.ward);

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

  onUpdate(data: CtgInfWardModel) {
    this.ctgInfWardService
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
  onCreate(data: CtgInfWardModel) {
    this.ctgInfWardService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;

          this.ts.showSuccess('Tạo mới thành công', 'Success');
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

   validateWardCodeExist(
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
