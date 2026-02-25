import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import {
  Common,
  CommonService,
  CtgCfgScoringIndcGroupModel,
  CtgCfgScoringIndcGroupService,
  CtgCfgScoringTypeModel,
  CtgCfgScoringTypeService,
} from 'category-data-access';
import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';

@Component({
  selector: 'lib-scoring-indc-group-detail',

  templateUrl: './scoring-indc-group-detail.component.html',
  styleUrls: ['./scoring-indc-group-detail.component.scss'],
})
export class ScoringIndcGroupDetailComponent implements OnInit, OnDestroy {
  form: FormGroup;
  title: string;
  isView: boolean;
  isEdit: boolean;
  isAdd: boolean;
  isLoading: boolean = true;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private ts: ToastService,
    private dialogRef: MatDialogRef<ScoringIndcGroupDetailComponent>,
    private ctgCfgScoringIndcGroupService: CtgCfgScoringIndcGroupService,
    private commonService: CommonService,
    private scoringTypeService: CtgCfgScoringTypeService,
    @Inject(MAT_DIALOG_DATA)
    public ctgCfgScoringIndcGroup: DataDialog<any>
  ) {
    if (ctgCfgScoringIndcGroup.action == Action.VIEW) {
      this.isView = true;
    }
    if (ctgCfgScoringIndcGroup.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (ctgCfgScoringIndcGroup.action == Action.ADD) {
      this.isAdd = true;
    }
  }

  initForm() {
    this.form = this.fb.group({
      scoringIndcGroupCode: ['', [Validators.required],this.validateCodeExist.bind(this)],
      scoringIndcGroupName: ['', [Validators.required]],
      weightScore: [
        ''
      ],
      sortNumber: ['', Validators.pattern('^[1-9][0-9]*$')],
      scoringTypeCode: ['', [Validators.required]],
      scoringIndcGroupType: ['', [Validators.required]],
      description: [''],
    });
  }

  ngOnInit() {
    this.getScoringIndcGroupTypes('CM058');
    this.getScoringType();
    this.initForm();
    if (this.isView) {
      this.getInfo(this.ctgCfgScoringIndcGroup.data);
      this.onView();
    } else if (this.isEdit) {
      this.getInfo(this.ctgCfgScoringIndcGroup.data);
      this.onEdit();
    } else {
      this.onAdd();
    }
  }

  commons: Common[];
  getScoringIndcGroupTypes(commonTypeCode: string) {
    this.commonService
      .getAllByTypeCode(commonTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.commons = res;

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  scoringTypes: CtgCfgScoringTypeModel[];
  getScoringType() {
    this.scoringTypeService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.scoringTypes = res.data;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  scoringIndcGroup: CtgCfgScoringIndcGroupModel;
  getInfo(data: CtgCfgScoringIndcGroupModel) {
    this.ctgCfgScoringIndcGroupService
      .getDetail(data.scoringIndcGroupCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.scoringIndcGroup = res.data;
          this.scoringIndcGroup.weightScore=this.numberToVNString(this.scoringIndcGroup.weightScore);
          this.form?.patchValue(res.data);
          
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  onView() {
    this.title = 'Xem chi tiết thông tin nhóm chỉ tiêu xếp hạng';

    this.form.disable();
  }

  onEdit() {
    this.title = 'Sửa thông tin nhóm chỉ tiêu xếp hạng';
    this.form.get('scoringIndcGroupCode')?.disable();
  }
  onAdd() {
    this.title = 'Thêm mới thông tin nhóm chỉ tiêu xếp hạng';
  }

  onSubmit() {
    if (this.form.invalid) {
      this.ts.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.form.markAllAsTouched();
      return;
    }
    this.scoringIndcGroup = this.getTrimmedValue(this.form);

    this.scoringIndcGroup.weightScore=this.vnNumberToFloat(this.form.get('weightScore')?.value);

    this.isEdit
      ? this.onUpdate(this.scoringIndcGroup)
      : this.onCreate(this.scoringIndcGroup);
  }
  getTrimmedValue(form: FormGroup): any {
    const raw = form.getRawValue();
    const trimmed: any = {};
    for (const key in raw) {
      const val = raw[key];
      trimmed[key] = typeof val === 'string' ? val.trim() : val;
    }
    return trimmed;
  }

  onUpdate(data: CtgCfgScoringIndcGroupModel) {
    this.ctgCfgScoringIndcGroupService
      .update(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();
          this.ts.showSuccess('Sửa thành công', 'Success');
          this.closeModal(true);
          return;
        },
        error: () => {
          this.ts.showError('Lỗi update dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
          return;
        },
      });
  }
  onCreate(data: CtgCfgScoringIndcGroupModel) {
    this.ctgCfgScoringIndcGroupService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.ts.showSuccess('Tạo mới thành công', 'Success');

          this.isLoading = false;
          this.cdr.detectChanges();
          this.closeModal(true);
        },
        error: () => {
          this.ts.showError('Lỗi tạo mới dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  allowOnlyPositiveIntegers(event: KeyboardEvent) {
    const charCode = event.key.charCodeAt(0);
    // Chỉ cho phép nhập 0–9
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

    validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.ctgCfgScoringIndcGroupService.checkExist(control.value).pipe(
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

  onNumberInput(event: any) {
  let value = event.target.value;

  // Bỏ ký tự không phải số hoặc dấu phẩy
  value = value.replace(/[^0-9,]/g, '');

  // Nếu có dấu phẩy thì tách phần nguyên và phần thập phân
  let [intPart, decPart] = value.split(',');

  // Format phần nguyên: thêm dấu chấm ngăn cách nghìn
  intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  // Ghép lại
  event.target.value = decPart !== undefined ? `${intPart},${decPart}` : intPart;

  // Cập nhật formControl
  this.form.get('weightScore')?.setValue(event.target.value, {
    emitEvent: false,
  });
}

vnNumberToFloat(value: string): number | null {
  if (!value) return null;

  // Bỏ dấu chấm phân tách nghìn
  let clean = value.replace(/\./g, '');

  // Đổi dấu phẩy thành dấu chấm (decimal)
  clean = clean.replace(',', '.');

  // Chuyển thành số
  const num = parseFloat(clean);

  return isNaN(num) ? null : num;
}

numberToVNString(value: number): string {
  if (value === null || value === undefined || isNaN(value)) return '';
  return value.toLocaleString('vi-VN');
}


  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
