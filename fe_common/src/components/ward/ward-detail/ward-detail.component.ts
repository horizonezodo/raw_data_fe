import { CtgInfProvinceModel } from '@/interfaces/ctg-inf-province.interface';
import { CtgInfWardModel } from '@/interfaces/ctg-inf-ward.interface';
import { CtgInfProvinceService } from '@/services/ctg-inf-province.service';
import { CtgInfWardService } from '@/services/ctg-inf-ward.service';
import { NgClass } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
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
  selector: 'app-ward-detail',
  imports: [
    FormFieldComponent,
    FormsModule,
    ReactiveFormsModule,
    NgClass,
    BtnComponent,
    TextareaComponent,
  ],
  templateUrl: './ward-detail.component.html',
  styleUrls: ['./ward-detail.component.scss'],
})
export class WardDtlComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<WardDtlComponent>);
  private readonly ctgInfWardService = inject(CtgInfWardService);
  private readonly ctgInfProvinceService = inject(CtgInfProvinceService);
  public ctgInfWard = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  form!: FormGroup;
  title = '';
  isView = false;
  isEdit = false;
  isAdd = false;
  isLoading = true;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  constructor() {
    if (this.ctgInfWard.action == Action.VIEW) {
      this.isView = true;
    }
    if (this.ctgInfWard.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (this.ctgInfWard.action == Action.ADD) {
      this.isAdd = true;
    }
  }

  initForm() {
    this.form = this.fb.group({
      wardCode: ['', [Validators.required], this.validateWardCodeExist.bind(this)],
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
  ward!: CtgInfWardModel;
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

  provinces: CtgInfProvinceModel[] = [];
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
      this.ts.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.form.markAllAsTouched();
      return;
    }
    this.ward = this.getTrimmedValue(this.form);

    if (this.isEdit) {
      this.onUpdate(this.ward);
    } else {
      this.onCreate(this.ward);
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
        },
        error: () => {
          this.ts.showError('Lỗi update dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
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

  validateWardCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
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
