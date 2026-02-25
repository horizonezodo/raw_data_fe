import { CtgCfgScoringIndcAdd, CtgCfgScoringIndcResult } from '@/interfaces/ctg-cfg-scoring-indc.interface';
import { CtgCfgScoringIndcService } from '@/services/ctg-cfg-scoring-indc.service';
import { Component, OnInit, signal, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { ToastService, BtnComponent } from '@epas/core';
import { CtgCfgScoringIndcResultInfComponent } from './ctg-cfg-scoring-indc-result-inf/ctg-cfg-scoring-indc-result-inf.component';
import { CtgCfgScoringIndcInfComponent } from './ctg-cfg-scoring-indc-inf/ctg-cfg-scoring-indc-inf.component';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'lib-add-ctg-cfg-scoring-indc',
  templateUrl: './add-ctg-cfg-scoring-indc.component.html',
  standalone: true,
  imports: [BtnComponent, MatExpansionModule, CtgCfgScoringIndcResultInfComponent, CtgCfgScoringIndcInfComponent, CommonModule],
})
export class AddCtgCfgScoringIndcComponent implements OnInit {

  // inject replacement for constructor DI
  private readonly fb = inject(FormBuilder);
  private readonly ts = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<AddCtgCfgScoringIndcComponent>);
  private readonly ctgCfgScoringIndcService = inject(CtgCfgScoringIndcService);

  // inject dialog data
  incomingData = inject(MAT_DIALOG_DATA) as { data: CtgCfgScoringIndcAdd, action: string };

  formData!: FormGroup;
  form!: FormGroup;
  ListCtgCfgScoringIndcResultForm!: FormArray;
  CtgCfgScoringIndcResultForm = new FormArray<FormGroup>([]);
  resultData: CtgCfgScoringIndcResult[] = [];
  panelState1 = signal(false);
  panelState2 = signal(false);
  action!: string;
  title: string = 'Thêm mới chỉ tiêu xếp hạng';

  // ------------------------------------------
  // INIT FORM
  // ------------------------------------------
  initForm() {
    this.formData = this.fb.group({
      indicatorCode: ['', Validators.required],
      indicatorName: ['', Validators.required],
      weightScore: ['', Validators.required],
      controlType: ['', Validators.required],
      dataType: ['', Validators.required],
      sqlExecute: [''],
      desc: [''],
      orgCode: [''],
      description: ['']
    })
  }

  initFormResults() {
    this.form = this.fb.group({
      results: this.fb.array([])
    });
  }

  // ------------------------------------------
  // NG ON INIT
  // ------------------------------------------
  ngOnInit(): void {
    this.initForm();
    this.action = this.incomingData.action;

    if (this.action === 'edit') {
      this.title = 'Sửa chỉ tiêu xếp hạng';
    } else if (this.action === 'view') {
      this.title = 'Xem chỉ tiêu xếp hạng';
    }

    if (this.incomingData.data) {
      this.formData.patchValue(this.incomingData.data.ctgCfgScoringIndcDto);
    }
  }

  // ------------------------------------------
  // VALIDATION
  // ------------------------------------------
  private findOutOfRangeErrors(
    form: FormGroup | FormArray,
    path: string[] = []
  ): string[] {
    const errors: string[] = [];

    if (form.errors?.['outOfRange']) {
      errors.push(`Lỗi outOfRange tại: ${path.join(' > ') || 'root'}`);
    }

    for (const key of Object.keys(form.controls)) {
      const ctrl = form.get(key);
      if (!ctrl) continue;

      const newPath = [...path, key];

      if (ctrl instanceof FormGroup || ctrl instanceof FormArray) {
        errors.push(...this.findOutOfRangeErrors(ctrl, newPath));
      } else if (ctrl.errors?.['outOfRange']) {
        errors.push(`Lỗi outOfRange tại: ${newPath.join(' > ')}`);
      }
    }

    return errors;
  }

  // ------------------------------------------
  // SUBMIT
  // ------------------------------------------
  submit() {
    if (this.formData.invalid) {
      this.formData.markAllAsTouched();
      this.ts.showError('Vui lòng nhập đầy đủ thông tin.', 'ERROR');
      return;
    }

    const dataToSend: CtgCfgScoringIndcAdd = {
      ctgCfgScoringIndcDto: this.formData.value,
      ctgCfgScoringIndcResultDTOS: this.resultData
    };

    console.log(dataToSend);
    if (this.action === 'add') {
      this.ctgCfgScoringIndcService.addScoring(dataToSend).subscribe({
        next: (response) => {
          this.ts.showSuccess('Thêm mới thành công', 'SUCCESS');
          this.dialogRef.close(response);
        },
        error: (error) => {
          this.ts.showError(error.error.message, 'ERROR');
        }
      })
    } else if (this.action === 'edit') {
      this.ctgCfgScoringIndcService.updateScoring(
        dataToSend, dataToSend.ctgCfgScoringIndcDto.indicatorCode
      ).subscribe({
        next: (response) => {
          this.ts.showSuccess('Cập nhật thành công', 'SUCCESS');
          this.dialogRef.close(response);
        },
        error: (error) => {
          this.ts.showError(error.error.message, 'ERROR');
        }
      })
    }
  }

  closeModal() {
    this.dialogRef.close();
  }

  handleTableChange(newData: any[]) {
    this.resultData = newData;
  }

}
