import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, ReplaySubject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import {
  Action,
  BtnComponent,
  DataDialog,
  FormFieldComponent,
  TextareaComponent,
  ToastService,
} from '@epas/core';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ResourceService } from '@/services/resource.service';
import { CtgComCommonService } from '@/services/ctg-com-common.service';
import { Resource } from '@/interfaces/resource.interface';
import { CtgComCommonModel } from '@/interfaces/ctg-com-common.interface';

@Component({
  selector: 'app-resource-detail',
  templateUrl: './resource-detail.component.html',
  styleUrls: ['./resource-detail.component.scss'],
  imports: [
    CommonModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatOptionModule,
    NgSelectComponent,
    MatIconModule,
    FormsModule,
    MatButtonModule,
    BtnComponent,
    FormFieldComponent,
    TextareaComponent,
  ],
})
export class ResourceDetailComponent implements OnInit, OnDestroy {
  formGroup!: FormGroup;

  isLoading = false;
  commonCode = 'CM032';
  listTaiNguyen: { label: string; value: string; name: string }[] = [];

  private readonly destroyed$ = new ReplaySubject<false>(1);

  private readonly formBuilder = inject(FormBuilder);
  private readonly resourceService = inject(ResourceService);
  private readonly ctgComCommonService = inject(CtgComCommonService);
  private readonly toastService = inject(ToastService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly matDialogRef = inject(MatDialogRef<ResourceDetailComponent>);
  private readonly resource = inject(MAT_DIALOG_DATA) as DataDialog<Resource>;
  action: Action = this.resource.action;
  id: string = this.resource.data?.id;

  get isView(): boolean {
    return this.action === Action.VIEW;
  }

  get isEdit(): boolean {
    return this.action === Action.EDIT;
  }

  get isAdd(): boolean {
    return !this.isView && !this.isEdit;
  }

  get title(): string {
    if (this.isEdit) return 'Sửa loại tài nguyên';
    if (this.isView) return 'Xem loại tài nguyên';
    return 'Thêm mới loại tài nguyên';
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  ngOnInit(): void {
    this.initForm();

    if (this.isView || this.isEdit) {
      this.getDetail();
    }

    if (this.isView) {
      this.formGroup.disable();
    } else if (this.isEdit) {
      this.formGroup.get('resourceTypeCode')?.disable();
      this.formGroup.get('resourceTypeName')?.disable();
    } else if (this.isAdd) {
      this.formGroup.get('resourceTypeName')?.disable();
    }
    this.getLoaiTaiNguyen();
  }

  initForm(): void {
    this.formGroup = this.formBuilder.group({
      resourceTypeCode: ['', Validators.required],
      resourceTypeName: [''],
      resourceSql: ['', Validators.required],
    });
  }

  getLoaiTaiNguyen() {
    this.ctgComCommonService
      .getCommon(this.commonCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          if (res.status === 200) {
            this.listTaiNguyen = res.data.map((item: CtgComCommonModel) => ({
              label: `${item.commonCode} - ${item.commonName}`,
              value: item.commonCode,
              name: item.commonName,
            }));

            if (this.isAdd && this.listTaiNguyen.length > 0) {
              this.formGroup.get('resourceTypeCode')?.setValue(this.listTaiNguyen[0].value);
              this.formGroup.get('resourceTypeName')?.setValue(this.listTaiNguyen[0].name);
            }
          }
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
        },
      });
  }

  onMaTaiNguyenChange(event: any) {
    if (event) {
      const selectedItem = this.listTaiNguyen.find((item) => item.value === event.value);
      if (selectedItem) {
        this.formGroup.get('resourceTypeName')?.setValue(selectedItem.name);
      }
    }
  }

  getDetail(): void {
    this.isLoading = true;
    this.resourceService
      .getDetail(this.id)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => {
          this.isLoading = false;
          this.changeDetectorRef.detectChanges();
        }),
      )
      .subscribe({
        next: (res: any) => {
          if (res.status === 200) {
            this.formGroup.patchValue({
              resourceTypeCode: res.data.resourceTypeCode,
              resourceTypeName: res.data.resourceTypeName,
              resourceSql: res.data.resourceSql,
            });
          }
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
        },
      });
  }

  create(data: Resource): void {
    this.isLoading = true;
    this.resourceService
      .create(data)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => {
          this.isLoading = false;
          this.changeDetectorRef.detectChanges();
        }),
      )
      .subscribe({
        next: (res: any) => {
          this.toastService.showSuccess('Thêm mới thành công!', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Lỗi thêm mới dữ liệu', 'Lỗi');
        },
      });
  }

  update(data: Resource): void {
    this.isLoading = true;
    this.resourceService
      .update(this.id, data)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => {
          this.isLoading = false;
          this.changeDetectorRef.detectChanges();
        }),
      )
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật thành công!', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Lỗi cập nhật dữ liệu', 'Lỗi');
        },
      });
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      this.toastService.showError('Vui lòng kiểm tra lại thông tin!', 'Lỗi');
      return;
    }

    const data: Resource = this.formGroup.getRawValue();
    if (this.isEdit) {
      this.update(data);
    } else {
      this.create(data);
    }
  }

  closeModal(ok: boolean): void {
    this.matDialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }
}
