import {
  ChangeDetectorRef,
  Component, inject,
  Inject,
  OnDestroy,
  OnInit
} from '@angular/core';
import {
  FormBuilder,
  Validators,
  FormGroup,
  AbstractControl,
  ValidationErrors, ReactiveFormsModule, FormControl
} from '@angular/forms';
import {
  Observable,
  ReplaySubject,
  map,
  switchMap,
  takeUntil,
  timer,
} from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Area, AreaType, WardDto } from '@/interfaces/area.interface';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { Common } from '@/interfaces/common.interface';
import { AreaService } from '@/services/area.service';
import { OrganizationService } from '@/services/organization.service';
import { Action, BtnComponent, DataDialog, FormFieldComponent, ToastService } from '@epas/core';
import { MatCheckbox } from "@angular/material/checkbox";
import { CommonModule } from '@angular/common';


@Component({
  selector: 'lib-area-detail',
  templateUrl: './area-detail.component.html',
  styleUrls: ['./area-detail.component.scss'],
  imports: [
    ReactiveFormsModule,
    BtnComponent,
    FormFieldComponent,
    MatCheckbox,
    CommonModule
  ]
})
export class AreaDetailComponent implements OnInit, OnDestroy {
  data!: Area;
  isLoading = true;
  isView = false;
  isEdit = false;
  formGroup!: FormGroup;
  id = 0;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  organizations!: ComInfOrganizationModel[];
  wards!: WardDto[];
  areaTypes!: AreaType[];
  ruralAreas!: Common[];
  selectedChildCode: string | null = null;
  selectedParentCode: string | null = null;

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly areaService = inject(AreaService);
  private readonly fb = inject(FormBuilder);
  private readonly organizationService = inject(OrganizationService);

  constructor(
    private readonly dialogRef: MatDialogRef<AreaDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public reportParamBase: DataDialog<Area>,
  ) {
    if (reportParamBase.action === Action.EDIT) {
      this.isEdit = true;
    }
    if (reportParamBase.action === Action.VIEW) {
      this.isView = true;
    }
    const id = reportParamBase.data?.id;
    if (id != null) {
      this.id = id;
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  get title(): string {
    if (this.isEdit) return 'Sửa thông tin khu vực';
    if (this.isView) return 'Xem thông tin khu vực';
    return 'Thêm thông tin khu vực';
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.formGroup.markAllAsTouched();
      return;
    }

    const formData = this.formGroup.getRawValue();

    if (this.isEdit) {
      this.areaService.update(this.id, formData).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Lưu dữ liệu không thành công');
        },
      });
    } else {
      this.areaService.create(formData).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Lưu dữ liệu không thành công');
        },
      });
    }
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnInit(): void {
    this.initForm();
    this.getAllWard();
    this.getAllAreaType();
    this.getOrganizations();
    this.getAllRuralArea('CM035');
  }

  initForm(): void {
    this.formGroup = this.fb.group({
      areaCode: ['', [Validators.required], this.validateCodeExist.bind(this)],
      areaName: ['', [Validators.required]],
      areaTypeCode: ['', [Validators.required]],
      orgCode: ['', [Validators.required]],
      wardCode: ['', [Validators.required]],
      areaType: ['', [Validators.required]],
      selectedChildCode: [null, [Validators.required]],
      description: [''],
      isRuralArea: [false],
    });
  }

  getOrganizations() {
    this.organizationService
      .getAllOrganization()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data) => {
          this.organizations = data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getAllWard() {
    this.areaService
      .getAllWard()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data) => {
          this.wards = data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getAllAreaType() {
    this.areaService
      .getAllAreaType()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data) => {
          this.areaTypes = data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getAllRuralArea(code: string) {
    this.areaService
      .getAllRuralArea(code)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data) => {
          this.ruralAreas = data;
          this.isLoading = false;
          if (this.isEdit || this.isView) this.getDetail(); // Gọi sau khi ruralAreas đã có

          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getDetail() {
    this.areaService.getDetail(this.id).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.formGroup.patchValue(res.data);

          // Tìm child đã chọn
          const childCode = res.data.areaType;
          let parentCode: string | null = null;

          for (const parent of this.ruralAreas) {
            if (parent.children?.some((c) => c.commonCode === childCode)) {
              parentCode = parent.commonCode;
              break;
            }
          }

          // Gán lại selected
          this.selectedParentCode = parentCode;
          this.selectedChildCode = childCode;

          // Cập nhật control
          const control = this.formGroup.get('selectedChildCode');
          control?.setValue(childCode, { emitEvent: false });
          control?.setErrors(null);
          control?.markAsTouched();
          control?.updateValueAndValidity();

          if (this.isEdit) {
            this.formGroup.get('areaCode')?.disable();
          } else if (this.isView) {
            this.formGroup.disable();
          }

          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
        this.cdr.detectChanges();
      },
    });
  }

  onChildChange(child: any): void {
    const selectedControl = this.formGroup.get('selectedChildCode');

    if (this.selectedChildCode === child.commonCode) {
      // Bỏ chọn
      this.selectedChildCode = null;
      this.selectedParentCode = null;
      this.formGroup.get('areaType')?.setValue('');
      selectedControl?.setValue(null); // 👈 đặt lại value trong form
      selectedControl?.setErrors({ required: true }); // 👈 kích hoạt lỗi required
    } else {
      // Chọn
      this.selectedChildCode = child.commonCode;
      this.selectedParentCode = child.parentCode;
      this.formGroup.get('areaType')?.setValue(child.commonCode);
      selectedControl?.setValue(child.commonCode);
      selectedControl?.setErrors(null);
    }

    selectedControl?.markAsTouched(); // 👈 để hiển thị lỗi nếu cần
  }

  onTouched(): void {
    this.formGroup.get('selectedChildCode')?.markAsTouched();
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.areaService.checkExist(control.value).pipe(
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
