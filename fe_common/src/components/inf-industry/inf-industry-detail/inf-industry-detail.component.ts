import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
  ReactiveFormsModule,
  FormControl,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';
import { CommonModule } from '@angular/common';

import {
  ToastService,
  DataDialog,
  Action,
  ResponseData,
  BtnComponent,
  FormFieldComponent,
} from '@epas/core';
import { CtgInfIndustry } from '@/interfaces/ctg-crm-industry.interface';
import { CtgInfIndustryService } from '@/services/ctg-inf-industry.service';
import { Organization } from '@/interfaces/organization.interface';

@Component({
  selector: 'lib-inf-industry-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BtnComponent, FormFieldComponent],
  templateUrl: './inf-industry-detail.component.html',
  styleUrls: ['./inf-industry-detail.component.scss'],
})
export class InfIndustryDetailComponent implements OnInit, OnDestroy {
  // ---------- inject() thay cho constructor ----------
  private readonly toastService = inject(ToastService);
  private readonly infIndustryService = inject(CtgInfIndustryService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<InfIndustryDetailComponent>);
  public infIndustryResponse = inject<DataDialog<any>>(MAT_DIALOG_DATA);

  // ----------------------------------------------------

  formGroup!: FormGroup;
  data: any;
  isView: boolean;
  isEdit: boolean;
  title!: string;
  listOrg: Organization[] = [];
  infIndustry!: CtgInfIndustry;

  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  constructor() {
    const { action, data } = this.infIndustryResponse;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = data;
    this.listOrg = data.organizations;
  }

  // ================= INIT FORM =====================
  initForm() {
    this.formGroup = this.fb.group({
      industryCode: [
        '',
        [Validators.required, Validators.maxLength(64)],
        this.validateInfIndustryCodeExist.bind(this),
      ],
      industryName: ['', [Validators.required, Validators.maxLength(256)]],
      orgCode: ['', Validators.required],
      isActive: [1, Validators.required],
      description: ['', Validators.maxLength(512)],
    });
  }
  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  ngOnInit(): void {
    this.initForm();

    if (this.data?.id) {
      this.getDetail(this.data.id);
    }

    if (this.isEdit) {
      this.title = 'Sửa thông tin ngành kinh tế';
      this.formGroup.get('industryCode')?.disable();
    } else if (this.isView) {
      this.title = 'Xem thông tin ngành kinh tế';
      this.formGroup.disable();
    } else {
      this.title = 'Thêm mới thông tin ngành kinh tế';
    }
  }

  // ================= SUBMIT =====================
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
      this.update(this.formGroup.getRawValue());
    } else if (!this.isView) {
      this.create(this.formGroup.getRawValue());
    }
  }

  // ================= CREATE =====================
  private create(formData: any): void {
    this.infIndustryService
      .create(formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Thêm mới ngành kinh tế thành công!');
          this.closeModal(true);
        },
        error: () => this.toastService.showError('Thêm mới ngành kinh tế thất bại!'),
      });
  }

  // ================= UPDATE =====================
  private update(formData: any): void {
    this.infIndustryService
      .update(this.data.id, formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật ngành kinh tế thành công!', 'Thành công');
          this.closeModal(true);
        },
        error: () => this.toastService.showError('Cập nhật ngành kinh tế thất bại!', 'Thất bại'),
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  // ================= GET DETAIL =====================
  getDetail(id: number): void {
    this.infIndustryService
      .findOne(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: ResponseData<CtgInfIndustry>) => {
          this.infIndustry = response.data;
          this.formGroup.patchValue(this.infIndustry);
        },
        error: () => this.toastService.showError('Lấy thông tin loại tài sản bảo đảm thất bại!'),
      });
  }

  // ================= ASYNC VALIDATOR =====================
  validateInfIndustryCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.infIndustryService
          .checkIndustryCodeExist(control.value)
          .pipe(map((isValid) => (isValid ? { isExist: true } : null))),
      ),
    );
  }

  // ================= DESTROY =====================
  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
