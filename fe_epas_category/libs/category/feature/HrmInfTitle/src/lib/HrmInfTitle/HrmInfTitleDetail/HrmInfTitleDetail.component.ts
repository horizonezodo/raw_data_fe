import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import {
  Common,
  CommonService,
  HrmInfPositionModel,
  HrmInfPositionService,
  HrmInfTitleModel,
  HrmInfTitleService,
  Organization,
  OrganizationService,
} from 'category-data-access';
import { Observable, ReplaySubject, map, switchMap, timer } from 'rxjs';

@Component({
  selector: 'lib-hrm-inf-title-detail',
  templateUrl: './HrmInfTitleDetail.component.html',
  styleUrls: ['./HrmInfTitleDetail.component.scss'],
})
export class HrmInfTitleDetailComponent implements OnInit, OnDestroy {
  formTitle!: FormGroup;
  data: HrmInfTitleModel;
  isView: boolean;
  isEdit: boolean;
  title: string;
  lstOrganization: Organization[] = [];
  lstCommon2: Common[] = [];
  lstPosition: HrmInfPositionModel[] = [];
  lstCommon: Common[] = [];
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  constructor(
    private toastService: ToastService,
    private hrmInfTitleService: HrmInfTitleService,
    private fb: FormBuilder,
    private organizationService: OrganizationService,
    private hrmInfPositionService: HrmInfPositionService,
    private commonService: CommonService,
    private dialogRef: MatDialogRef<HrmInfTitleDetailComponent>,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    const { action, data } = country;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = country.data;
  }

  initForm() {
    this.formTitle = this.fb.group({
      titleCode: ['', [Validators.required], this.validateCodeExist.bind(this)],
      titleName: ['', Validators.required],
      description: [''],
      isDelete: [1],
      positionCode: ['', Validators.required],
      investorRole: [''],
      educaionLevel: [''],
      functionTask: [''],
      orgCode: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.getAllOrganization();
    this.getAllPosition();
    this.getAllCommon('CM003');
    this.getAllCommon2('CM051');

    this.formTitle.patchValue(this.data);
    if (this.isEdit) {
      this.title = 'Sửa thông tin chức danh';
      this.formTitle.get('titleCode')?.disable();
    } else if (this.isView) {
      this.title = 'Xem thông tin chức danh';
      this.formTitle.get('titleCode')?.disable();
    } else {
      this.title = 'Thêm mới chức danh';
    }
  }

  getAllOrganization() {
    this.organizationService.getAllOrganization().subscribe({
      next: (res) => {
        this.lstOrganization = res.data;
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
        console.log(err.message);
      },
    });
  }

  getAllPosition() {
    this.hrmInfPositionService.list().subscribe({
      next: (res) => {
        this.lstPosition = res.data;
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
        console.log(err.message);
      },
    });
  }

  getAllCommon(commonCode: string) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res) => {
        this.lstCommon = res;
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
        console.log(err.message);
      },
    });
  }

  getAllCommon2(commonCode: string) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res) => {
        this.lstCommon2 = res;
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
        console.log(err.message);
      },
    });
  }

  onSubmit(): void {
    if (this.formTitle.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.formTitle.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formTitle.getRawValue();
      this.updateReport(formUpdate);
    } else if (!this.isView) {
      const formCreate = this.formTitle.getRawValue();
      this.createReport(formCreate);
    }
  }

  private createReport(formData: any): void {
    this.hrmInfTitleService.create(formData).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm mới chức vụ thành công!');
        this.closeModal(true);
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'ERROR');
      },
    });
  }

  private updateReport(formData: any): void {
    this.hrmInfTitleService.update(formData, this.data.titleCode).subscribe({
      next: () => {
        this.toastService.showSuccess(
          'Cập nhật thông tin chức vụ thành công!',
          'Thành công'
        );
        this.closeModal(true);
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'ERROR');
      },
    });
  }

  validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.hrmInfTitleService.checkExist(control.value).pipe(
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

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
