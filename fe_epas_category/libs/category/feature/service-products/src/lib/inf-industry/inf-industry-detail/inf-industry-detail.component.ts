import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  Action,
  DataDialog,
  ResponseData,
  ToastService,
} from '@mfe/service-common';
import {
  CtgInfIndustry,
  CtgInfIndustryResponse,
  CtgInfIndustryService,
  Organization,
  OrganizationService,
} from 'category-data-access';
import {
  map,
  Observable,
  ReplaySubject,
  switchMap,
  takeUntil,
  timer,
} from 'rxjs';

@Component({
  selector: 'lib-inf-industry-detail',
  templateUrl: './inf-industry-detail.component.html',
  styleUrls: ['./inf-industry-detail.component.scss'],
})
export class InfIndustryDetailComponent implements OnInit, OnDestroy {
  formGroup!: FormGroup;
  data: any;
  isView: boolean;
  isEdit: boolean;
  title: string;
  organizations: Organization[] = [];
  infIndustry: CtgInfIndustry;
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  constructor(
    private toastService: ToastService,
    private infIndustryService: CtgInfIndustryService,
    private organizationService: OrganizationService,
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CtgInfIndustry>,
    @Inject(MAT_DIALOG_DATA) public infIndustryResponse: DataDialog<any>
  ) {
    const { action, data } = infIndustryResponse;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = data;
    this.organizations = data.organizations;
  }

  initForm() {
    this.formGroup = this.fb.group({
      industryCode: [
        '',
        [Validators.required, Validators.maxLength(64)],
        this.validateInfIndustryCodeExist.bind(this),
      ],
      industryName: ['', [Validators.required, Validators.maxLength(256)]],
      orgCode: ['', Validators.required],
      isActive: [true, Validators.required],
      description: ['', Validators.maxLength(512)],
    });
  }
  ngOnInit(): void {
    this.initForm();
    if (this.data.id) {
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

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.formGroup.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formGroup.getRawValue();
      this.update(formUpdate);
    } else if (!this.isView) {
      const formCreate = this.formGroup.getRawValue();
      this.create(formCreate);
    }
  }

  private create(formData: any): void {
    this.infIndustryService
      .create(formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Thêm mới ngành kinh tế thành công!');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Thêm mới ngành kinh tế thất bại!');
        },
      });
  }

  private update(formData: any): void {
    this.infIndustryService
      .update(this.data.id, formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess(
            'Cập nhật ngành kinh tế thành công!',
            'Thành công'
          );
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError(
            'Cập nhật ngành kinh tế thất bại!',
            'Thất bại'
          );
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
  getOrganizations(): void {
    this.organizationService
      .getAllOrganization()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: ResponseData<Organization[]>) => {
          this.organizations = response.data;
        },
        error: () => {
          this.toastService.showError(
            'Lấy danh sách tổ chức tín dụng thất bại!'
          );
        },
      });
  }
  getDetail(id: number): void {
    this.infIndustryService
      .findOne(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: ResponseData<CtgInfIndustry>) => {
          this.infIndustry = response.data;
          this.formGroup.patchValue(this.infIndustry);
        },
        error: () => {
          this.toastService.showError(
            'Lấy thông tin loại tài sản bảo đảm thất bại!'
          );
        },
      });
  }

  validateInfIndustryCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.infIndustryService.checkIndustryCodeExist(control.value).pipe(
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
}
