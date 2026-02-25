import { Component, Inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DataDialog, ToastService } from '@mfe/service-common';
import { ZnsTemplateService } from 'mfe-zalo/data-access';

@Component({
  selector: 'lib-parameter-configuration',
  templateUrl: './parameter-configuration.component.html',
  styleUrls: ['./parameter-configuration.component.scss'],
})
export class ParameterConfigurationComponent implements OnInit {
  constructor(
    private fb: FormBuilder,
    private znsTemplateService: ZnsTemplateService,
    private toastService: ToastService,
    private dialogRef: MatDialogRef<ParameterConfigurationComponent>,
    @Inject(MAT_DIALOG_DATA) public zns: DataDialog<any>
  ) {
    if (zns.data) {
      this.rowData = zns.data;
    }
  }
  formData: FormGroup;
  rowData: any
  listCtaoTso: { name: string; value: string }[] = [];
  listThamSo: { tenTso: string; maCtaoGtriTso: string | null }[] = [];

  ngOnInit() {
    this.initForm();
    this.getCauTaoTso();
    this.findByMau();
  }

  initForm() {
    this.formData = this.fb.group({
      maDvi: [{ value: '', disabled: true }],
      maMau: [{ value: '', disabled: true }],
      maMauDtac: [{ value: '', disabled: true }],
      tenDvi: [{ value: '', disabled: true }],
      tenMau: [{ value: '', disabled: true }],
      zoaId: [{ value: '', disabled: true }],
      caiDatTSo: this.fb.array([]),
    });

    if (this.rowData) {
      this.formData.patchValue(this.rowData);
    }
  }

  getCauTaoTso() {
    this.znsTemplateService.listCtaoTso().subscribe({
      next: (res) => {
        if (res.status === 200 && res.data) {
          this.listCtaoTso = Object.entries(res.data).map(([key, value]) => ({
            name: value as string,
            value: key
          }));
        }

        console.log("listCtaoTso", this.listCtaoTso);
      },
      error: (err) => {
        console.error("Lỗi lấy cấu tạo giá trị tham số", err);
      }
    });
  };

  findByMau() {
    if (this.rowData.maMau) {
      this.znsTemplateService.findOne(this.rowData.maMau).subscribe({
        next: (res) => {
          if (res?.status === 200 && res.data) {
            const tsoRequests = res.data.tsoRequests || [];
            const formArray = this.formData.get('caiDatTSo') as FormArray;
            formArray.clear();

            tsoRequests.forEach((item: any) => {
              formArray.push(
                this.fb.group({
                  tenTso: new FormControl({ value: item.tenTso, disabled: true }),
                  maCtaoGtriTso: new FormControl(item.maCtaoGtriTso || '', Validators.required),
                })
              );
            });
          }
        },
        error: (err) => {
          console.error('Lỗi lấy dữ liệu mẫu', err);
        },
      });
    }
  }

  get caiDatTSoControls(): FormGroup[] {
    const formArray = this.formData.get('caiDatTSo') as FormArray;
    return formArray?.controls as FormGroup[];
  }

  saveData() {
    const reqData = this.formData.getRawValue();
    const invalid = reqData.caiDatTSo.some(
      (item: any) => !item.maCtaoGtriTso || item.maCtaoGtriTso.trim() === ''
    );

    if (invalid) {
      this.toastService.showError('Vui lòng chọn đầy đủ giá trị cho tất cả tham số.', 'Thiếu dữ liệu');
      return;
    }

    this.znsTemplateService.updateThamSo(reqData).subscribe({
      next: () => {
        this.toastService.showSuccess('Cấu hình tham số mẫu thành công', 'Success');
        this.closeModal();
      },
      error: (err) => {
        this.toastService.showError('Cấu hình tham số mẫu thất bại', 'Errors');
        console.error("Lưu mẫu thất bại: ", err)
      }
    })
  }

  closeModal() {
    this.dialogRef.close();
  }
}
