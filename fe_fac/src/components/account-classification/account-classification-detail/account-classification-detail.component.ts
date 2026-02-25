import { ChangeDetectorRef, Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { catchError, map, Observable, of, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';
import { DataDialog, FormFieldComponent, ToastService } from '@epas/core';
import { CommonModule } from '@angular/common';
import { CtgCfgAccClassService } from '@/services/ctg-cfg-acc-class.service';
import { CtgCfgAccClass } from '@/interfaces/ctg-cfg-acc-class.interface';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';

@Component({
  selector: 'app-account-classification-detail',
  templateUrl: './account-classification-detail.component.html',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, FormFieldComponent],
})
export class AccountClassificationDetailComponent implements OnInit, OnDestroy {
  form!: FormGroup;
  title = 'Thêm mới phân loại tài khoản';
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  accClass!: CtgCfgAccClass;
  commons!: Common[];
  @Input() action: string;
  accSideTypes!: Common[];
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly accClassService = inject(CtgCfgAccClassService);
  private readonly commonService = inject(CommonService);
  private readonly dialogRef = inject(MatDialogRef<AccountClassificationDetailComponent>, {
    optional: true,
  });
  public data = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  constructor() {
    this.action = this.data.action;
  }

  initForm() {
    this.form = this.fb.group({
      accClassCode: ['', [Validators.required], [this.validateCodeExist.bind(this)]],
      accClassName: ['', Validators.required],
      accSideType: ['', Validators.required],
      accNature: ['', Validators.required],
      description: [''],
    });
  }

  getDetail(id: number) {
    this.accClassService
      .getDetail(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.form.patchValue(res.data);

          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

  getCommonNameByCommonCode(commonCode: string): Observable<Common[]> {
    return this.commonService.getAll(commonCode).pipe(
      map((res: any) => res.data),
      catchError(() => {
        this.toastService.showError('Lấy danh sách thất bại!');
        return of([]);
      }),
    );
  }

  create(data: CtgCfgAccClass) {
    this.accClassService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.cdr.detectChanges();
          this.toastService.showSuccess('Tạo mới thành công', 'Success');
          this.closeModal();
        },
        error: () => {
          this.toastService.showError('Lỗi tạo dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

  update(data: CtgCfgAccClass) {
    this.accClassService
      .update(this.data.data.id, data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.cdr.detectChanges();
          this.toastService.showSuccess('Sửa thành công', 'Success');
          this.closeModal();
        },
        error: () => {
          this.toastService.showError('Lỗi sửa dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }

onSave() {
  if (this.form.invalid) {
    this.form.markAllAsTouched();

    const controls = Object.values(this.form.controls);

    const hasRequiredError = controls.some(
      ctrl => ctrl.errors?.['required']
    );

    const hasExistError = controls.some(
      ctrl => ctrl.errors?.['isExist']
    );

    if (hasRequiredError && !hasExistError) {
      this.toastService.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
    }
    return;
  }

  this.accClass = this.form.value;
  this.accClass.accClassCode = this.form.get('accClassCode')?.value;

  if (this.action === 'edit') {
    this.update(this.accClass);
  } else {
    this.create(this.accClass);
  }
}


  onView() {
    this.form.disable();
    this.title = 'Xem thông tin phân loại tài khoản';
  }
  onEdit() {
    this.title = 'Sửa phân loại tài khoản';
    this.form.get('accClassCode')?.disable();
  }

  closeModal() {
    this.dialogRef?.close(true);
  }

  ngOnInit(): void {
    this.initForm();
    this.form.get('templateResultCode')?.disable();
    this.getCommonNameByCommonCode('CM143').subscribe((data) => {
      this.commons = data;
    });

    this.getCommonNameByCommonCode('CM156').subscribe((data) => {
      this.accSideTypes = data;
    });

    if (this.action === 'view') {
      this.onView();
    } else if (this.action === 'edit') {
      this.onEdit();
    }

    if (this.action != 'add') {
      this.form.get('statScoreTypeCode')?.disable();
      this.getDetail(this.data.data.id);
    }
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.accClassService.checkExist(control.value).pipe(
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

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
