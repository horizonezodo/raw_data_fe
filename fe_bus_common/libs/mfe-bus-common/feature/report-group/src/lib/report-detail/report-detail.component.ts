import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import { ComCfgReportGroupModel, ReportGroupService } from 'data-access';
import {
  Observable,
  ReplaySubject,
  map,
  switchMap,
  takeUntil,
  timer,
} from 'rxjs';

@Component({
  selector: 'lib-mfe-report-detail',

  templateUrl: './report-detail.component.html',
  styleUrls: ['./report-detail.component.css'],
})
export class ReportDetailComponent implements OnInit, OnDestroy {
  form: FormGroup;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  title: string;
  isView: boolean;
  isEdit: boolean;
  isAdd: boolean;
  isLoading: boolean = true;
  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private ts: ToastService,
    private dialogRef: MatDialogRef<ReportDetailComponent>,
    private comCfgReportService: ReportGroupService,
    @Inject(MAT_DIALOG_DATA)
    public comCfgReportGroup: DataDialog<ComCfgReportGroupModel>
  ) {
    if (comCfgReportGroup.action == Action.VIEW) {
      this.isView = true;
    }
    if (comCfgReportGroup.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (comCfgReportGroup.action == Action.ADD) {
      this.isAdd = true;
    }
  }

  initForm() {
    this.form = this.fb.group({
      reportGroupCode: [
        '',
        [Validators.required],
        this.validateCodeExist.bind(this),
      ],
      sortNumber: ['', [Validators.pattern('^[1-9][0-9]*$')]],
      reportGroupName: ['', [Validators.required]],

      description: [''],
      nameEng: [''],
    });
  }
  ngOnInit() {
    this.initForm();
    if (this.isView) {
      this.getInfo();
      this.onView();
    } else if (this.isEdit) {
      this.getInfo();
      this.onEdit();
    } else {
      this.onAdd();
    }
  }
  comCfgReport: ComCfgReportGroupModel;
  getInfo() {
    this.comCfgReportService
      .getInfo(this.comCfgReportGroup.data.reportGroupCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.comCfgReport = res.data;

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
    this.title = 'Xem chi tiết nhóm báo cáo';

    this.form.disable();
  }

  onEdit() {
    this.title = 'Sửa nhóm báo cáo';
    this.form.get('reportGroupCode')?.disable();
  }
  onAdd() {
    this.title = 'Thêm mới nhóm báo cáo';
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
    this.comCfgReport = this.getTrimmedValue(this.form);

    this.isEdit
      ? this.onUpdate(this.comCfgReport)
      : this.onCreate(this.comCfgReport);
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

  onUpdate(data: ComCfgReportGroupModel) {
    this.comCfgReportService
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
  onCreate(data: ComCfgReportGroupModel) {
    this.comCfgReportService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();
          this.ts.showSuccess('Tạo mới thành công', 'Success');
          this.closeModal(true);
        },
        error: () => {
          this.ts.showError('Lỗi tạo mới dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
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
    return timer(500).pipe(
      switchMap(() =>
        this.comCfgReportService.checkExist(control.value).pipe(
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
  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
