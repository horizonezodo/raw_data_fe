import { ChangeDetectorRef, Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import { Organization, ReportParamBase, ReportParamBaseService } from 'admin/data-access';
import { debounceTime, map, Observable, ReplaySubject, Subject, switchMap, timer } from 'rxjs';

@Component({
  selector: 'lib-param-base-detail',
  templateUrl: './param-base-detail.component.html',
  styleUrls: ['./param-base-detail.component.scss'],
})
export class ParamBaseDetailComponent implements OnInit, OnDestroy{
  data: ReportParamBase;
  isView = false;
  isEdit = false;
  formGroup: FormGroup;
  disable = false;
  id = 0;
  fileSize = 0;
  selectedFile: File | null = null;
  fileChanged = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  organizations: Organization[];

  constructor(
    private fb: FormBuilder,
    private reportParamBaseService: ReportParamBaseService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<ParamBaseDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public reportParamBase: DataDialog<ReportParamBase>
  ) {
    if (reportParamBase.action === Action.VIEW) {
      this.isView = true;
    }
    if (reportParamBase.action === Action.EDIT) {
      this.isEdit = true;
    }
    if (reportParamBase.data && reportParamBase.data.id) {
      this.id = reportParamBase.data.id;
    }
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }


  get title(): string {
    if (this.isEdit) return 'Sửa giá trị tham số';
    if (this.isView) return 'Xem giá trị tham số';
    return 'Thêm giá trị tham số';
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.toastService.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.formGroup.markAllAsTouched();
      return;
    }

    const formValues = this.formGroup.value;

    console.log("form value {}",  formValues);
    

    const formData = this.formGroup.getRawValue();
    formData.orgName = this.organizations.find(
      (org) => org.orgCode === formValues.orgCode
    )?.orgName;

    if (this.isEdit) {
      this.reportParamBaseService.update(this.id, formData).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError('Lưu dữ liệu không thành công');
          console.error(err);
        },
      });
    } else {
      this.reportParamBaseService.create(formData).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError('Lưu dữ liệu không thành công');
          console.error(err);
        },
      });
    }
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnInit(): void {
    this.organizations = this.reportParamBaseService.organizations;
    this.initForm();
    if (this.isEdit) {
      this.getDetail();
      this.formGroup.get('paramBaseCode')?.disable();
    }
    if (this.isView) {
      this.getDetail();
      this.formGroup.disable();
    }
  }

  initForm(): void {
    this.formGroup = this.fb.group({
      paramBaseCode: [
        '',
        [Validators.required],
        this.validateParamBaseCodeExist.bind(this)
      ],
      paramBaseName: ['', [Validators.required]],
      orgCode: [''],
      paramBaseType: ['',[Validators.required]],
      description: [''],
    });
  }

  getDetail() {
    this.reportParamBaseService.getDetail(this.id).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.formGroup.patchValue(res.data);
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
        this.cdr.detectChanges();
      },
    });
  }

  validateParamBaseCodeExist(control: AbstractControl):  Observable<ValidationErrors | null> {
      return timer(300).pipe(
        switchMap(() =>
          this.reportParamBaseService.checkParamBaseCodeExist(control.value).pipe(
            map(isValid => {
              if (isValid) {
                return {
                paramCodeDuplicated: true
              };
                
              }
              return null;
            })
          )
        )
      );
    }
}
