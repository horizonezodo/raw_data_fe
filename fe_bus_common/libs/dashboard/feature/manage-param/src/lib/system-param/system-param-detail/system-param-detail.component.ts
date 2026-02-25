import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  BusModule,
  Organization,
  ReportParamBaseService, SystemParamResponse,
  SystemParamService
} from 'admin/data-access';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';

@Component({
  selector: 'lib-system-param-detail',
  templateUrl: './system-param-detail.component.html',
  styleUrls: ['./system-param-detail.component.scss'],
})
export class SystemParamDetailComponent implements OnInit, OnDestroy {
  isEdit:boolean = false;
  isView: boolean = false;
  isLoading:boolean = false;
  formGroup: FormGroup;
  id: number = 0;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  modules: {key: string, value: string}[] = [];
  organizations: Organization[] = [
    {orgName: 'Tất cả', orgCode: '%'}
  ];
  paramTypes: {key: string, value: string}[] = [
    {key: 'Kiểu chữ', value: 'String'},
    {key: 'Kiểu số nguyên', value: 'Integer'},
    {key: 'Kiểu ngày tháng', value: 'Date'},
    {key: 'Kiểu số thực', value: 'Decimal'},
  ];

  constructor(private formBuilder: FormBuilder,
              private cdr: ChangeDetectorRef,
              private toastService: ToastService,
              private reportParamBaseService: ReportParamBaseService,
              private systemParamService: SystemParamService,
              private dialogRef: MatDialogRef<SystemParamDetailComponent>,
              @Inject(MAT_DIALOG_DATA) public systemParam: DataDialog<SystemParamResponse>) {
    if (systemParam.action === Action.VIEW) {
      this.isView = true;
    }
    if (systemParam.action === Action.EDIT) {
      this.isEdit = true;
    }
    if (systemParam.data && systemParam.data.id) {
      this.id = systemParam.data.id;
    }
  }


  get title(): string {
    if (this.isEdit) return 'Sửa giá trị tham số';
    if (this.isView) return 'Xem giá trị tham số';
    return 'Thêm mới thông tin tham số hệ thống';
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  ngOnInit(): void {
    this.initForm();
    this.getModules();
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
      orgCode: ['', [Validators.required]],
      paramName: ['', [Validators.required]],
      paramType: ['', [Validators.required]],
      moduleCode: [''],
      paramDefaultValue: ['', [Validators.required]],
      paramValue: ['', [Validators.required]],
      valueDescription: [''],

    })
  }

  getOrganizations(){
    this.reportParamBaseService.getAllOrganization().pipe(takeUntil(this.destroyed$)).subscribe({
      next: (data) => {
        this.organizations = [
          ...this.organizations,
          ...data
        ];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    })
  }

  getModules() {
    this.systemParamService.getAllModule().pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data: BusModule[]) => {
          data.forEach((item) => {
            this.modules.push({
              key: item.moduleName,
              value: item.moduleCode
            })
          })
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      })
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

    let formValues = this.formGroup.getRawValue();
    if (formValues.moduleCode) {
      formValues = {
        ...formValues,
        moduleName: this.modules
          .filter(item => formValues.moduleCode === item.value)
          .map(item => item.key)[0] || null
      }
    }
    if (this.isEdit) {
      this.systemParamService.update(this.id, formValues).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError('Lưu dữ liệu không thành công');
        },
      });
    } else {
      this.systemParamService.create(formValues).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError('Lưu dữ liệu không thành công');
        },
      });
    }
  }

  getDetail() {
    this.systemParamService.getDetail(this.id).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.formGroup.patchValue(res.data);
          this.formGroup.get('paramCode')?.disable();
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
        this.cdr.detectChanges();
      },
    });
  }

}
