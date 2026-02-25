import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import {
  BaseInputParameter,
  CommonItem,
  CtgComCommonService,
  InputParameterService,
  ParameterConstrainService,
} from 'data-access';
import { commonReportTypeCode } from 'constants';

@Component({
  selector: 'lib-parameter-constraint-details',
  templateUrl: './parameter-constraint-details.component.html',
  styleUrls: ['./parameter-constraint-details.component.scss'],
})
export class ParameterConstraintDetailsComponent implements OnInit {
  isView: boolean;
  isEdit: boolean;
  formGroup: FormGroup;
  reportCode: string;
  id: string;
  // listParamTarget: BaseInputParameter[];
  listParamResource: BaseInputParameter[];
  listResource: any[];
  listConditionType: CommonItem[] = [];

  constructor(
    private toastService: ToastService,
    private fb: FormBuilder,
    private parameterConstrainService: ParameterConstrainService,
    private inputParameterService: InputParameterService,
    private commonService: CtgComCommonService,
    private dialogRef: MatDialogRef<ParameterConstraintDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    if (country.action == Action.VIEW) {
      this.isView = true;
    }
    if (country.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (country.data) {
      this.id = country.data.id;
      this.reportCode = country.data.reportCode;
    }
  }

  ngOnInit(): void {
    this.initForm();
    if (this.reportCode) {
      // this.loadParamTarget();
      this.loadParamResource();
      this.loadConditionType();

      this.formGroup.get('sourceParamCode')?.valueChanges.subscribe((value) => {
        if (value) {
          this.loadSource();
        }
      });
    }
    if (this.id && (this.isEdit || this.isView)) {
      this.loadDetail(this.id);
    }
  }

  initForm(): void {
    this.formGroup = this.fb.group({
      reportCode: this.reportCode,
      sourceParamCode: ['', [Validators.required]],
      sourceParamValue: [''],
      targetParamCode: ['', [Validators.required]],
      conditionType: ['', [Validators.required]],
      sortNumber: ['', [Validators.min(1)]],
      description: ['', [Validators.maxLength(512)]],
    });

    if (this.isView) {
      this.formGroup.disable();
    } else if (this.isEdit) {
      this.formGroup.get('sourceParamCode')?.disable();
      this.formGroup.get('targetParamCode')?.disable();
    }
  }

  private loadConditionType() {
    const conditionCode = commonReportTypeCode.CM047;
    this.commonService.getCommonByTypeCode(conditionCode).subscribe({
      next: (res) => {
        this.listConditionType = res.data;
      },
      error: (err) => {
        console.log('err', err);
      },
    });
  }

  // loadParamTarget() {
  //   this.inputParameterService.getParamTarget(this.reportCode).subscribe({
  //     next: (res) => {
  //       this.listParamTarget = res.data;
  //     },
  //     error: (err) => {
  //       console.log('err', err);
  //     },
  //   });
  // }

  loadParamResource() {
    this.inputParameterService.getParamResource(this.reportCode).subscribe({
      next: (res) => {
        this.listParamResource = res.data;
      },
      error: (err) => {
        console.log('err', err);
      },
    });
  }

  loadSource() {
    this.formGroup.patchValue({
      sourceParamValue: '',
    });
    const param = {
      parameterCode: this.formGroup.get('sourceParamCode')?.value,
      reportCode: this.reportCode,
    };

    this.inputParameterService.getSource(param).subscribe({
      next: (res) => {
        this.listResource = res.data;
      },
      error: (err) => {
        console.error('Error loading source:', err);
      },
    });
  }

  loadDetail(id: string) {
    this.parameterConstrainService.getDetail(id).subscribe({
      next: (res) => {
        this.formGroup.patchValue(res.data);
      },

      error: (err) => {
        console.error('Error loading detail:', err);
      },
    });
  }

  get title() {
    if (this.isView) {
      return 'Xem ràng buộc tham số';
    }
    if (this.isEdit) {
      return 'Sửa ràng buộc tham số';
    }
    return 'Thêm ràng buộc tham số';
  }

  onSubmit() {
    if (this.formGroup.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.formGroup.markAllAsTouched();
      return;
    }

    let formData = this.formGroup.getRawValue();

    if (this.isEdit) {
      formData = {
        ...formData,
        id: this.id,
      };
      this.parameterConstrainService.update(this.id, formData).subscribe({
        next: (res) => {
          this.toastService.showSuccess(
            'Cập nhật ràng buộc tham số thành công.'
          );
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError('Cập nhật ràng buộc tham số thất bại.');
          // this.closeModal(false);
        },
      });
    } else {
      this.parameterConstrainService.create(formData).subscribe({
        next: (res) => {
          this.toastService.showSuccess('Thêm ràng buộc tham số thành công.');
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError('Thêm ràng buộc tham số thất bại.');
          // this.closeModal(false);
        },
      });
    }
  }

  allowOnlyPositiveIntegers(event: KeyboardEvent) {
    const charCode = event.key.charCodeAt(0);
    // Chỉ cho phép nhập 0–9
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }
}
