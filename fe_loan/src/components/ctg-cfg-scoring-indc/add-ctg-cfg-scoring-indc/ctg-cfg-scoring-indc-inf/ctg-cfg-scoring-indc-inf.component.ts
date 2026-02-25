import { ChangeDetectorRef, Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { CtgCfgScoringIndcService } from '@/services/ctg-cfg-scoring-indc.service';
import { FormFieldComponent, ToastService } from '@epas/core';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';


@Component({
  selector: 'lib-ctg-cfg-scoring-indc-inf',
  standalone: true, // standalone component
  imports: [CommonModule, ReactiveFormsModule, FormFieldComponent],
  templateUrl: './ctg-cfg-scoring-indc-inf.component.html',
  styleUrls: ['./ctg-cfg-scoring-indc-inf.component.scss'],
})
export class CtgCfgScoringIndcInfComponent implements OnInit {

  // ----------------- inject() -----------------
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly ctgCfgScoringIndcService = inject(CtgCfgScoringIndcService);
  private readonly ctgComCommonService = inject(CommonService);
  // -------------------------------------------

  @Input() form!: FormGroup;
  @Input() action!: string;

  isAdd: boolean = false;
  isEdit: boolean = false;
  isView: boolean = false;

  lstControlltype: Common[] = [];
  lsDataType = [
    { key: 'Numberic', value: 'Kiểu số' },
    { key: 'Alpha', value: 'Kiểu chữ' },
    { key: 'Mix', value: 'Kiểu chữ và số' },
  ];

  getControl(controlName: string): FormControl {
    return this.form.get(controlName) as FormControl;
  }

  ngOnInit(): void {
    this.loadControllType('CM045');

    switch (this.action) {
      case 'add':
        this.isAdd = true;
        this.form.get('dataType')?.setValue('Numberic');
        break;
      case 'edit':
        this.isEdit = true;
        break;
      case 'view':
        this.isView = true;
        this.form.disable();
        break;
    }
  }

  loadControllType(commonCode: string) {
    this.ctgComCommonService.getAllByTypeCode(commonCode).subscribe({
      next: (res: any) => {
        this.lstControlltype = res;
        if (this.isAdd && this.lstControlltype.length > 0) {
          this.form.get('controlType')?.setValue(this.lstControlltype[0].commonCode);
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.ts.showError(err.error.message, 'ERRORS');
        this.cdr.detectChanges();
      }
    });
  }

  checkCode() {
    const control = this.form.get('indicatorCode');
    const code = control?.value?.trim();
    if (!code) return;

    this.ctgCfgScoringIndcService.checkCode(code).subscribe({
      next: (res: any) => {
        if (res?.status === 200 && res?.data) {
          control?.setErrors({ codeExists: true });
        } else if (control?.hasError('codeExists')) {
          const errors = { ...control.errors };
          delete errors['codeExists'];
          control.setErrors(Object.keys(errors).length ? errors : null);
        }
      },
      error: (err: any) => {
        this.ts.showError(err.error.message, 'ERRORS');
        this.cdr.detectChanges();
      }
    });
  }
}
