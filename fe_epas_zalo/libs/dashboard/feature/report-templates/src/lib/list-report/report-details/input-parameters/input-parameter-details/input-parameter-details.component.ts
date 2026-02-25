import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  Action,
  DataDialog,
  KeyValue,
  ToastService,
} from '@mfe/service-common';
import {
  CommonItem,
  CommonService,
  InputParameter,
  InputParameterService,
  ReportParamBase,
  ReportParamBaseService,
} from 'admin/data-access';
import { commonReportTypeCode } from 'dashboard-constants';
import { forkJoin, ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-input-parameter-details',
  templateUrl: './input-parameter-details.component.html',
  styleUrls: ['./input-parameter-details.component.scss'],
})
export class InputParameterDetailsComponent implements OnInit {
  isView: boolean;
  isEdit: boolean;
  inputParameterForm: FormGroup;
  inputParameterId: string;
  reportCode: string;
  listParamBase: ReportParamBase[] = [];

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor(
    private toastService: ToastService,
    private fb: FormBuilder,
    private inputParameterService: InputParameterService,
    private commonService: CommonService,
    private dialogRef: MatDialogRef<InputParameterDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    if (country.action == Action.VIEW) {
      this.isView = true;
    }
    if (country.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (country.data) {
      this.inputParameterId = country.data.inputParameterId;
      this.reportCode = country.data.reportCode;
    }
  }

  listParameterCode: CommonItem[] = [];
  listControlType: CommonItem[] = [];
  listDisplayFrame: CommonItem[] = [];

  ngOnInit(): void {
    this.initForm();
    if (!this.isView) {
      this.loadCommon();
      this.setupFieldListeners();
    }

    if (this.inputParameterId && (this.isEdit || this.isView)) {
      this.loadDetail();
    }
  }

  get title() {
    if (this.isView) {
      return 'Xem tham số';
    }
    if (this.isEdit) {
      return 'Sửa tham số';
    }
    return 'Thêm tham số';
  }

  initForm(): void {
    this.inputParameterForm = this.fb.group({
      reportCode: [this.reportCode],
      parameterCode: ['', [Validators.required]],
      isDisplay: [0],
      parameterName: [''],
      parameterType: ['', [Validators.required]],
      controlType: ['', [Validators.required]],
      displayFrame: ['', [Validators.required]],
      sortNumber: [null, [Validators.pattern(/^\d+$/)]],
      resourceSql: ['', [Validators.maxLength(4000)]],
      description: [''],
      parameterNameEn: [''],
    });

    this.inputParameterForm.get('parameterName')?.disable();

    if (this.isView) {
      this.inputParameterForm.disable();
    } else if (this.isEdit) {
      this.inputParameterForm.get('parameterCode')?.disable();
    }
  }

  onParameterCodeChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const paramCode = selectElement.value;

    const selectedParam = this.listParameterCode.find(
      (param) => param.commonCode === paramCode
    );

    if (selectedParam) {
      this.inputParameterForm
        .get('parameterName')
        ?.setValue(selectedParam.commonName);
    } else {
      this.inputParameterForm.get('parameterName')?.setValue('');
    }
  }

  private setupFieldListeners(): void {
    this.inputParameterForm
      .get('isDisplay')
      ?.valueChanges.subscribe((value) => {
        this.inputParameterForm
          .get('isDisplay')
          ?.setValue(value ? 1 : 0, { emitEvent: false });
      });

    this.inputParameterForm
      .get('parameterType')
      ?.valueChanges.subscribe((value) => {
        const isDisplayControl = this.inputParameterForm.get('isDisplay');
        if (value === '1') {
          isDisplayControl?.enable();
        } else if (value === '2') {
          isDisplayControl?.disable();
          isDisplayControl?.setValue(0, { emitEvent: false });
        }
      });
  }

  private loadCommon(): void {
    const commonRequests = [
      this.commonService.getCommon(commonReportTypeCode.CM045),
      this.commonService.getCommon(commonReportTypeCode.CM046),
      this.commonService.getCommon(commonReportTypeCode.CM048),
    ];

    forkJoin(commonRequests)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: ([controlType, parameterCode, decimalPlaces]) => {
          this.listControlType = controlType.data;
          this.listParameterCode = parameterCode.data?.map((item) => {
            return {
              ...item,
              commonDisplay: `${item.commonCode} - ${item.commonName}`,
            };
          });
          this.listDisplayFrame = decimalPlaces.data;
        },
        error: (err) => {
          console.error('Error loading common data:', err);
        },
      });
  }

  loadDetail() {
    this.inputParameterService.getDetail(this.inputParameterId).subscribe({
      next: (response) => {
        this.inputParameterForm.patchValue(response.data);
      },
      error: (err) => {
        console.error('Error loading input parameter detail:', err);
      },
    });
  }

  onSubmit() {
    if (this.inputParameterForm.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.inputParameterForm.markAllAsTouched();
      return;
    }

    let formData: InputParameter = this.inputParameterForm.getRawValue();

    if (this.isEdit) {
      formData = {
        ...formData,
        id: this.inputParameterId,
      };
      this.inputParameterService
        .update(this.inputParameterId, formData)
        .subscribe({
          next: (res) => {
            this.toastService.showSuccess('Cập nhật thành công!', 'Thành công');
            this.closeModal(true);
          },
          error: (err) => {
            this.toastService.showError('Cập nhật thất bại!', 'Thất bại');
            this.closeModal(false);
          },
        });
    } else {
      this.inputParameterService
        .create(this.inputParameterForm.getRawValue())
        .subscribe({
          next: (res) => {
            this.toastService.showSuccess('Thêm mới thành công!', 'Thành công');
            this.closeModal(true);
          },
          error: (err) => {
            this.toastService.showError('Thêm mới thất bại!', 'Thất bại');
            this.closeModal(false);
          },
        });
    }
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }
}
