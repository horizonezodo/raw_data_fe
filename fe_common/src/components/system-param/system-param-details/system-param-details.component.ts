import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  Action,
  BtnComponent,
  FormFieldComponent,
  TextareaComponent,
  ToastService,
} from '@epas/core';
import { Organization } from '@/interfaces/organization.interface';
import { OrganizationService } from '@/services/organization.service';
import { SystemParamService } from '@/services/system-param.service';

@Component({
  selector: 'app-system-param-details',
  imports: [CommonModule, ReactiveFormsModule, BtnComponent, FormFieldComponent, TextareaComponent],
  templateUrl: './system-param-details.component.html',
  styleUrls: ['./system-param-details.component.scss'],
})
export class SystemParamDetailsComponent implements OnInit {
  isEdit = false;
  isView = false;
  isLoading = false;
  formGroup!: FormGroup;
  id = 0;

  modules: { key: string; value: string }[] = [];
  organizations: Organization[] = [{ orgName: '00 - Tất cả chi nhánh', orgCode: '%' }];
  paramTypes: { key: string; value: string }[] = [
    { key: 'Kiểu chữ', value: 'String' },
    { key: 'Kiểu số nguyên', value: 'Integer' },
    { key: 'Kiểu ngày tháng', value: 'Date' },
    { key: 'Kiểu số thực', value: 'Decimal' },
  ];

  // inject() based services and dialog data
  private readonly formBuilder = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly organizationService = inject(OrganizationService);
  private readonly systemParamService = inject(SystemParamService);
  private readonly dialogRef = inject(MatDialogRef<SystemParamDetailsComponent>);
  public systemParam = inject(MAT_DIALOG_DATA);

  constructor() {
    if (this.systemParam.action === Action.VIEW) {
      this.isView = true;
    }
    if (this.systemParam.action === Action.EDIT) {
      this.isEdit = true;
    }
    if (this.systemParam.data?.id) {
      this.id = this.systemParam.data.id;
    }
  }

  get title(): string {
    if (this.isEdit) return 'Sửa thông tin tham số';
    if (this.isView) return 'Xem thông tin tham số';
    return 'Thêm mới thông tin tham số hệ thống';
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnInit(): void {
    this.initForm();
    this.getOrganizations();
    if (this.isEdit) {
      this.getDetail();
    }
    if (this.isView) {
      this.getDetail();
      this.formGroup.disable();
    }
  }

  initForm() {
    this.formGroup = this.formBuilder.group({
      paramCode: ['', [Validators.required]],
      orgCode: ['%', [Validators.required]],
      paramName: ['', [Validators.required]],
      paramType: ['String', [Validators.required]],
      moduleCode: [''],
      paramDefaultValue: ['', [Validators.required]],
      paramValue: ['', [Validators.required]],
      valueDescription: [''],
    });
  }

  getOrganizations() {
    this.organizationService.getAllOrganization().subscribe({
      next: (data: any) => {
        this.organizations = [...this.organizations, ...data];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.formGroup.markAllAsTouched();
      return;
    }

    let formValues = this.formGroup.getRawValue();
    if (formValues.moduleCode) {
      formValues = {
        ...formValues,
        moduleName:
          this.modules
            .filter((item) => formValues.moduleCode === item.value)
            .map((item) => item.key)[0] || null,
      };
    }
    if (this.isEdit) {
      this.systemParamService.update(this.id, formValues).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Lưu dữ liệu không thành công', 'Lỗi');
        },
      });
    } else {
      this.systemParamService.create(formValues).subscribe({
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

  getDetail() {
    this.systemParamService.getDetail(this.id).subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.formGroup.patchValue(res.data);
          this.formGroup.get('paramCode')?.disable();
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
        this.cdr.detectChanges();
      },
    });
  }
}
