import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastService } from '@mfe/service-common';
import { TemplateFile, TemplateFileService } from 'admin/data-access';
import {
  CommonItem,
  CtgComCommonService,
  ReportGroupItem,
  ReportGroupService,
  ReportService,
} from 'data-access';

import { commonReportTypeCode, dataSourceType, reportType } from 'constants';
import {
  forkJoin,
  map,
  Observable,
  ReplaySubject,
  Subject,
  switchMap,
  takeUntil,
  timer,
} from 'rxjs';
import { ReportDetailsComponent } from '../report-details.component';

@Component({
  selector: 'lib-report-info',
  templateUrl: './report-info.component.html',
  styleUrls: ['./report-info.component.scss'],
})
export class ReportInfoComponent implements OnInit, OnChanges, OnDestroy {
  @Input() isView: boolean;
  @Input() isEdit: boolean;
  @Input() reportCode: string;
  @Output() event = new EventEmitter<{ isCM036001: boolean }>();
  isCM036001: boolean = false;
  formReportInfo!: FormGroup;
  listReportTypes: CommonItem[] = [];
  listRoundingDigits: CommonItem[] = [];
  listDecimalPlaces: CommonItem[] = [];
  listSeparators: CommonItem[] = [];
  listDecimalSeparators: CommonItem[] = [];
  listDecimalFormatTypes: CommonItem[] = [];
  listDecimalFormats: CommonItem[] = [];
  listZeroDisplayFormats: CommonItem[] = [];
  listNegativeDisplayFormats: CommonItem[] = [];
  listGroupReport: ReportGroupItem[] = [];
  dataSourceTypeValues = Object.values(dataSourceType);
  listTemplateFile: TemplateFile[];
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor(
    private reportGroupService: ReportGroupService,
    private toastService: ToastService,
    private commonService: CtgComCommonService,
    private reportService: ReportService,
    private templateFileService: TemplateFileService,
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ReportDetailsComponent>
  ) {}

  ngOnInit(): void {
    this.loadCommon();
    this.loadListTemplateFile();
    this.loadListGroupReport();
    this.initFormReportInfo();
    if (this.isEdit || this.isView) {
      this.loadReportDetails();
    }

    // Disable toàn bộ form nếu isView
    if (this.isView) {
      this.formReportInfo.disable();
    }

    // Disable mã báo cáo nếu isEdit
    if (this.isEdit) {
      this.formReportInfo.get('reportCode')?.disable();
    }

    if (!this.isView) {
      this.setupFieldListeners();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['triggerSubmit'] && changes['triggerSubmit'].currentValue) {
      this.onSubmit();
    }
  }

  private loadCommon(): void {
    const commonRequests = [
      this.commonService.getCommonByTypeCode(commonReportTypeCode.CM036),
      this.commonService.getCommonByTypeCode(commonReportTypeCode.CM037),
      this.commonService.getCommonByTypeCode(commonReportTypeCode.CM038),
      this.commonService.getCommonByTypeCode(commonReportTypeCode.CM039),
      this.commonService.getCommonByTypeCode(commonReportTypeCode.CM040),
      this.commonService.getCommonByTypeCode(commonReportTypeCode.CM041),
      this.commonService.getCommonByTypeCode(commonReportTypeCode.CM042),
      this.commonService.getCommonByTypeCode(commonReportTypeCode.CM043),
      this.commonService.getCommonByTypeCode(commonReportTypeCode.CM044),
    ];

    forkJoin(commonRequests)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: ([
          reportTypes,
          roundingDigits,
          decimalPlaces,
          separators,
          decimalSeparators,
          decimalFormatTypes,
          decimalFormats,
          zeroDisplayFormats,
          negativeDisplayFormats,
        ]) => {
          this.listReportTypes = reportTypes.data;
          this.listRoundingDigits = roundingDigits.data;
          this.listDecimalPlaces = decimalPlaces.data;
          this.listSeparators = separators.data;
          this.listDecimalSeparators = decimalSeparators.data;
          this.listDecimalFormatTypes = decimalFormatTypes.data;
          this.listDecimalFormats = decimalFormats.data;
          this.listZeroDisplayFormats = zeroDisplayFormats.data;
          this.listNegativeDisplayFormats = negativeDisplayFormats.data;
        },
        error: (err) => {
          console.error('Error loading common data:', err);
        },
      });
  }

  private loadListGroupReport(): void {
    this.reportGroupService.getFull().subscribe({
      next: (response) => {
        this.listGroupReport = response.data.map((item) => {
          return {
            reportGroupCode: item.reportGroupCode ?? '',
            reportGroupName: item.reportGroupName ?? '',
            reportGroupDisplay: `${item.reportGroupCode ?? ''} - ${
              item.reportGroupName ?? ''
            }`,
          };
        });
      },
      error: (err) => {
        console.error('Error loading group report list:', err);
      },
    });
  }

  private loadReportDetails(): void {
    if (!this.reportCode) return;
    this.reportService.getDetail(this.reportCode).subscribe({
      next: (res) => {
        console.log(res.data);
        this.formReportInfo.patchValue(res.data);
      },
      error: (err) => {
        console.error('Error loading report details:', err);
      },
    });
  }

  private loadListTemplateFile(): void {
    this.templateFileService.getAll().subscribe({
      next: (res) => {
        this.listTemplateFile = res.content;
      },
      error: (err) => {
        console.error('Error loading template file list:', err);
      },
    });
  }

  private initFormReportInfo(): void {
    this.formReportInfo = this.fb.group(
      {
        reportCode: [
          '',
          [Validators.required, Validators.pattern(/^[A-Za-z0-9._]+$/)],
          this.validateCodeExist.bind(this),
        ],
        reportCodeName: ['', [Validators.required, Validators.maxLength(256)]],
        reportCodeNameEn: [
          'a',
          [Validators.required, Validators.maxLength(256)],
        ],
        reportGroupCode: ['', Validators.required],
        dataSourceType: ['', Validators.required],
        reportType: ['', Validators.required],
        isDisplayHomePage: [0],
        templateCode: ['', Validators.required],
        reportSource: ['', [Validators.maxLength(4000)]],
        reportUrlCheck: ['', [Validators.maxLength(512)]],
        roundingDigits: [''],
        description: ['', [Validators.maxLength(512)]],
        separator: [''],
        decimalPlaces: [''],
        decimalSeparator: [''],
        dataFormatType: [''],
        decimalFormat: [''],
        zeroDisplayFormat: [''],
        negativeDisplayFormat: [''],
        sortNumber: ['', [Validators.pattern('^[1-9][0-9]*$')]],
      },
      { validators: this.decimalSeparatorNotSameAsSeparator }
    );
  }

  private setupFieldListeners(): void {
    this.formReportInfo
      .get('dataSourceType')
      ?.valueChanges.subscribe((value) => {
        const isCore = value === dataSourceType.CORE;
        this.formReportInfo
          .get('reportUrlCheck')
          ?.[isCore ? 'disable' : 'enable']();
        if (isCore) {
          this.formReportInfo.get('reportUrlCheck')?.setValue('');
        }
      });

    this.formReportInfo.get('reportType')?.valueChanges.subscribe((value) => {
      this.isCM036001 = value === reportType.CM036001;
      this.event.emit({ isCM036001: this.isCM036001 });

      const fieldsToToggle = [
        'templateCode',
        'roundingDigits',
        'separator',
        'decimalPlaces',
        'decimalSeparator',
        'dataFormatType',
        'decimalFormat',
        'zeroDisplayFormat',
        'negativeDisplayFormat',
      ];

      fieldsToToggle.forEach((field) => {
        const control = this.formReportInfo.get(field);
        if (this.isCM036001) {
          control?.disable();
          control?.reset();
        } else {
          control?.enable();
        }
      });

      const displayHomePageControl =
        this.formReportInfo.get('isDisplayHomePage');
      if (this.isCM036001) {
        displayHomePageControl?.enable();
      } else {
        displayHomePageControl?.disable();
        displayHomePageControl?.reset('');
      }
    });

    this.formReportInfo
      .get('isDisplayHomePage')
      ?.valueChanges.subscribe((value) => {
        this.formReportInfo
          .get('isDisplayHomePage')
          ?.setValue(value ? 1 : 0, { emitEvent: false });
      });
  }

  onSubmit(): void {
    if (this.formReportInfo.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.formReportInfo.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formReportInfo.getRawValue();
      this.updateReport(formUpdate);
    } else {
      const formCreate = this.formReportInfo.getRawValue();
      this.createReport(formCreate);
    }
  }

  private createReport(formData: any): void {
    this.reportService.create(formData).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm mới báo cáo thành công!');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Thêm mới báo cáo thất bại!');
      },
    });
  }

  private updateReport(formData: any): void {
    this.reportService.update(this.reportCode, formData).subscribe({
      next: () => {
        this.toastService.showSuccess(
          'Cập nhật báo cáo thành công!',
          'Thành công'
        );
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Cập nhật báo cáo thất bại!', 'Thất bại');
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

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
    return timer(500).pipe(
      switchMap(() =>
        this.reportService.checkExist(control.value).pipe(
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

  decimalSeparatorNotSameAsSeparator: ValidatorFn = (
    form: AbstractControl
  ): ValidationErrors | null => {
    const decimalSeparator = form.get('decimalSeparator')?.value;
    const separator = form.get('separator')?.value;

    if (decimalSeparator && separator && decimalSeparator === separator) {
      return { decimalSameAsSeparator: true };
    }

    return null;
  };
}
