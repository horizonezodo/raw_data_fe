import { Common } from '@/interfaces/common.interface';
import { CtgCfgScoringBenchmarkDTO } from '@/interfaces/ctg-cfg-scoring-benchmark.interface';
import { CtgCfgScoringTypeModel } from '@/interfaces/ctg-cfg-scoring-type.interface';
import { CommonService } from '@/services/common.service';
import { CtgCfgScoringBenchmarkService } from '@/services/ctg-cfg-scoring-benchmark.service';
import { CtgCfgScoringTypeService } from '@/services/ctg-cfg-scoring-type.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { ToastService, BtnComponent, FormFieldComponent } from '@epas/core';
import { takeUntil, ReplaySubject } from 'rxjs';

@Component({
  selector: 'lib-add-ctg-cfg-scoring-benchmark',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatExpansionModule, BtnComponent, ReactiveFormsModule, FormFieldComponent],
  templateUrl: './add-ctg-cfg-scoring-benchmark.component.html',
})
export class AddCtgCfgScoringBenchmarkComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly ctgCommonService = inject(CommonService);
  private readonly ctgCfgScoringTypeService = inject(CtgCfgScoringTypeService);
  private readonly dialogRef = inject(MatDialogRef<AddCtgCfgScoringBenchmarkComponent>);
  private readonly ctgCfgScoringBenchmarkService = inject(CtgCfgScoringBenchmarkService);
  private readonly fb = inject(FormBuilder);
  private readonly incomingData = inject(MAT_DIALOG_DATA) as { data: CtgCfgScoringBenchmarkDTO, action: string };

  destroyed$ = new ReplaySubject<boolean>(1);

  formData!: FormGroup;
  panelState1 = signal(false);
  action = this.incomingData.action;
  title = signal('Thêm mới chỉ tiêu xếp hạng');
  lstControlltype: Common[] = [];
  listScoringType: CtgCfgScoringTypeModel[] = [];
  myDoubleValue = (0).toFixed(2);

  ngOnInit(): void {
    this.initForm();
    this.loadScoringIndcGroupType('CM058');
    this.loadScoringType();

    // valueChanges để check min/max
    this.formData.get('scoreValueMin')?.valueChanges.pipe(takeUntil(this.destroyed$)).subscribe(() => {
      this.formData.get('scoreValueMax')?.updateValueAndValidity();
    });

    // Action setup
    if (this.action === 'edit') this.title.set('Sửa chỉ tiêu xếp hạng');
    if (this.action === 'view') {
      this.title.set('Xem chỉ tiêu xếp hạng');
      this.formData.disable();
    }

    // Patch data
    if (this.incomingData.data) {
      this.formData.patchValue(this.incomingData.data);
    }
  }

  initForm() {
    this.formData = this.fb.group({
      benchmarkCode: ['', Validators.required],
      benchmarkName: ['', Validators.required],
      scoringIndcGroupType: [''],
      scoringTypeCode: [''],
      benchmarkValue: ['', Validators.required],
      benchmarkDesc: [''],
      scoreValueMin: [0, [Validators.required, Validators.min(0)]],
      scoreValueMax: [0, Validators.min(0)],
      conditionExpression: [''],
      sortNumber: [''],
      desc: [''],
    });
  }

  getControl(controlName: string): FormControl {
    return this.formData.get(controlName) as FormControl;
  }

  loadScoringIndcGroupType(commonCode: string) {
    this.ctgCommonService.getAllByTypeCode(commonCode).pipe(takeUntil(this.destroyed$)).subscribe({
      next: (res: any) => {
        this.lstControlltype = res;
        if (this.action === 'add' && this.lstControlltype.length > 0) {
          this.formData.get('scoringIndcGroupType')?.setValue(this.lstControlltype[0].commonCode);
        }
        this.cdr.detectChanges();

      },
      error: (err: any) => this.ts.showError(err.error?.message, 'ERRORS')
    });
  }

  loadScoringType() {
    this.ctgCfgScoringTypeService.getAll().pipe(takeUntil(this.destroyed$)).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          this.listScoringType = [{ scoringTypeCode: '%', scoringTypeName: 'Tất cả' }, ...res.data];
          if (this.action === 'add' && this.listScoringType.length > 0) {
            this.formData.get('scoringTypeCode')?.setValue(this.listScoringType[0].scoringTypeCode);
          }
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => this.ts.showError(err.error?.message, 'ERRORS')
    });
  }

  submit() {
    if (this.formData.invalid) {
      this.formData.markAllAsTouched();
      this.ts.showError('Vui lòng kiểm tra lại các trường dữ liệu.', 'ERROR');
      return;
    }

    const dataToSend: CtgCfgScoringBenchmarkDTO = this.formData.value;

    if (this.action === 'add') {
      this.ctgCfgScoringBenchmarkService.addScoring(dataToSend).pipe(takeUntil(this.destroyed$)).subscribe({
        next: () => { this.ts.showSuccess('Thêm mới thành công', 'SUCCESS'); this.dialogRef.close(true); },
        error: err => this.ts.showError(err.error?.message, 'ERROR')
      });
    } else if (this.action === 'edit') {
      this.ctgCfgScoringBenchmarkService.updateScoring(dataToSend, dataToSend.benchmarkCode).pipe(takeUntil(this.destroyed$)).subscribe({
        next: () => { this.ts.showSuccess('Cập nhật thành công', 'SUCCESS'); this.dialogRef.close(true); },
        error: err => this.ts.showError(err.error?.message, 'ERROR')
      });
    }
  }

  closeModal() {
    this.dialogRef.close();
  }

  checkBenchmarkCode() {
    if (this.action !== 'add') return;
    const control = this.formData.get('benchmarkCode');
    const value = control?.value?.trim();

    if (!value || control?.hasError('required')) return;

    this.ctgCfgScoringBenchmarkService
      .checkExistsBenchmarkCode(value)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: isDuplicated => {
          if (!control) return;

          const errors = control.errors
            ? { ...control.errors }
            : {};

          if (isDuplicated) {
            errors['exist'] = true;
          } else {
            delete errors['exist'];
          }

          control.setErrors(Object.keys(errors).length ? errors : null);
        },
        error: () =>
          console.error('Error call check benchmark code exist!')
      });

  }

  maxLessThanMin() {
    const minControl = this.formData.get('scoreValueMin');
    const maxControl = this.formData.get('scoreValueMax');

    if (!minControl || !maxControl) return;

    const minValue = Number.parseFloat(minControl.value);
    const maxValue = Number.parseFloat(maxControl.value);

    if (Number.isNaN(minValue) || Number.isNaN(maxValue)) {
      maxControl.setErrors(null);
      return;
    }

    if (maxValue <= minValue) {
      maxControl.setErrors({
        ...maxControl.errors,
        maxLessThanMin: {
          message: `Giá trị lớn nhất phải lớn hơn ${minValue}`,
          minValue,
          maxValue
        }
      });
    } else if (maxControl.hasError('maxLessThanMin')) {
      const { maxLessThanMin, ...rest } = maxControl.errors ?? {};
      maxControl.setErrors(Object.keys(rest).length ? rest : null);
    }
  }

}
