import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';

import { ReplaySubject, takeUntil } from 'rxjs';

import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle
} from '@angular/material/expansion';
import { TaskModel } from '@/interfaces/Task.interface';
import { ComCfgSlaProcessModel } from '@/interfaces/ComCfgSlaProcess.interface';
import { ComCfgSlaProcessDtlModel, PriorityLevel } from '@/interfaces/ComCfgSlaProcessDtl.interface';
import {
  Action,
  BtnComponent,
  ColumnsTbbeConfig,
  FormFieldComponent,
  SearchFilter,
  TbFeComponent,
  TbbeConfig,
  TbfeConfig,
  TitleFlexComponent,
  ToastService,
  ColumnsTbfeConfig
} from '@epas/core';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { ComCfgProcessTypeModel } from '@/interfaces/com-cfg-process.interface';
import { ComInfOrganizationService } from '@/services/com-inf-organization.service';
import { ComCfgProcessTypeService } from '@/services/com-cfg-process-type.service';
import { ComcfgSlaProcessService } from '@/services/comcfg-sla-process.service';
import { ComCfgSlaTaskService } from '@/services/com-cfg-sla-task.service';
import { ComCfgSla } from '@/interfaces/ComCfgSla.interface';
import { ComCfgSlaTaskDtlModel } from '@/interfaces/ComCfgSlaTaskDtl.interface';
import { ComCfgSlaTaskModel } from '@/interfaces/ComCfgSlaTask.interface';
import { CtgComCommonModel } from '@/interfaces/common.interface';
import { NgClass } from '@angular/common';

interface DataItem {
  taskName?: string;
  slaMaxDuration?: number;
  slaWarningDuration?: number;
  slaWarningPercent?: number;
  priorityLevel?: string[];
  priority?: string;
}

@Component({
  selector: 'lib-sla-process-detail',
  templateUrl: './sla-process-detail.component.html',
  imports: [
    TitleFlexComponent,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
    MatExpansionPanelTitle,
    ReactiveFormsModule,
    NgClass,
    BtnComponent,
    TbFeComponent,
    FormFieldComponent,
  ],
})
export class SlaProcessDetailComponent implements OnInit, OnDestroy {
  @ViewChild('taskTable') taskTable!: TbFeComponent;
  title: string = 'Thêm mới thông tin cấu hình SLA';
  title1: string = 'Thông tin quy trình';
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;

  isLoading = false;
  taskListData: TaskModel[] = [];

  isDisabledOrgName = false;
  isDisabledSlaType = false;
  isDisabledProcess = false;
  isDisabledUnit = false;
  isDisabledSlaWarningType = false;
  isDisabledIsActive = false;

  form!: FormGroup;

  selectedOrgCode: string = '';
  priorityLevels: PriorityLevel[] = [];

  comCfgProcessDto!: ComCfgSlaProcessModel;
  comCfgProcessDtlDto!: ComCfgSlaProcessDtlModel;
  searchFilter: SearchFilter = {
    filter: '',
    pageable: {
      page: 0,
      size: 10,
    },
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'taskName', label: 'Tên tác vụ' },
    { key: 'slaMaxDuration', label: 'Thời gian tính SLA' },
    { key: 'slaWarningDuration', label: 'Thời gian cảnh báo' },
    { key: 'slaWarningPercent', label: 'Phần trăm cảnh báo' },
    { key: 'priorityLevel', label: 'Mức độ ưu tiên' },
  ];

  dataItem: DataItem[] = [];

  options: TbbeConfig = {
    sort: true,
    paginator: true,
    selectedOne: false,
    downloadExcel: false,
    search: true,
  };

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  comInfOrg!: ComInfOrganizationModel[];
  comcfgProcessType!: ComCfgProcessTypeModel[];

  slaTypes = [
    { code: 'Auto', name: 'Tự động' },
    { code: 'Manual', name: 'Thủ công' },
  ];
  slaWarningTypes = [
    { code: 'FIXED', name: 'Cố định' },
    { code: 'PERCENT', name: 'Phần trăm' },
  ];

  isActive = [
    { code: '1', name: 'Đang hoạt động' },
    { code: '0', name: 'Ngừng hoạt động' },
  ];

  isView: boolean = false;
  isEdit: boolean = false;

  /////
  @ViewChild(MatAccordion) accordion!: MatAccordion;

  optionFes: TbfeConfig = {
    sort: true,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: true,
    viewColumn: true,
    showHeader: true,
  };

  columnFes: ColumnsTbfeConfig[] = [
    {
      key: 'taskName',
      label: 'Tên tác vụ',
    },
    { key: 'slaMaxDuration', label: 'Thời gian tính SLA', type: 'input', typeInput: 'number' },
    { key: 'slaWarningDuration', label: 'Thời gian cảnh báo', type: 'input', typeInput: 'number' },
    { key: 'slaWarningPercent', label: 'Phần trăm cảnh báo', type: 'input', typeInput: 'number' },
    {
      key: 'priorityLevel',
      label: 'Mức độ ưu tiên',
      type: 'select',
      selectOptions: this.priorityLevels,
    },
  ];

  private readonly fb = inject(FormBuilder);
  private readonly comInfOrganizationService = inject(ComInfOrganizationService);
  private readonly comCfgProcessTypeService = inject(ComCfgProcessTypeService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly comCfgProcessService = inject(ComcfgSlaProcessService);
  private readonly comCfgTaskService = inject(ComCfgSlaTaskService);

  public dialogRef = inject(MatDialogRef<SlaProcessDetailComponent>);
  public sla = inject(MAT_DIALOG_DATA);

  constructor() {
    if (this.sla.action == Action.VIEW) {
      this.isView = true;
    }
    if (this.sla.action == Action.EDIT) {
      this.isEdit = true;
    }
  }

  formSearch = this.fb.group({
    organization: [''],
    organizationType: [''],
    additionalSearch: [''],
  });

  initForm() {
    this.form = this.fb.group(
      {
        orgCode: ['', Validators.required],
        slaType: [''],
        processTypeCode: ['', Validators.required],
        unit: [''],
        slaMaxDuration: ['', Validators.required],
        slaWarningPercent: [
          '',
          [
            Validators.pattern(/^\d+(\.\d+)?$/), // số dương, có thể có phần thập phân
            Validators.min(0),
            Validators.max(100),
          ],
        ],
        slaWarningDuration: [''],
        effectiveDate: ['', Validators.required],
        slaWarningType: ['', Validators.required],
        isActive: ['', Validators.required],
      },
      {
        validators: this.slaDurationValidator(),
      },
    );
  }
  slaDurationValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const max = group.get('slaMaxDuration')?.value;
      const warning = group.get('slaWarningDuration')?.value;

      if (max != null && warning != null && warning !== '' && max !== '' && +max <= +warning) {
        return { slaDurationInvalid: true };
      }
      return null;
    };
  }

  getControl(controlName: string): FormControl {
    return this.form.get(controlName) as FormControl;
  }

  ngOnInit(): void {
    this.initForm();
    this.getAllOrg();
    this.getAllProcessType();
    this.getUnit();
    this.getPriorityLevel();

    this.disableColumns();
    console.log('this.sla.data', this.sla.data);
    if (this.isView) {
      this.onView();
    }
    if (this.isEdit) {
      this.onEdit();
    }
  }

  createReqSlaProcess(orgCode?: string) {
    this.comCfgProcessDto = this.form.getRawValue();
    this.comCfgProcessDto.processDefineCode = this.comCfgProcessDto.processTypeCode;
    if (this.form.get('orgCode')?.value === 'allOrg') {
      this.comCfgProcessDto.orgCode = orgCode;
    }
  }
  createReqSlaProcessDtl(orgCode?: string) {
    this.comCfgProcessDtlDto = this.form.getRawValue();

    this.comCfgProcessDtlDto.processDefineCode = this.form.get('processTypeCode')?.value;

    if (this.form.get('orgCode')?.value === 'allOrg') {
      this.comCfgProcessDtlDto.orgCode = orgCode;
    }
  }

  comSlaReq!: ComCfgSla;

  createReqSla(orgCode?: string) {
    this.createReqSlaProcess(orgCode);
    this.createReqSlaProcessDtl(orgCode);
    this.comSlaReq = {
      comCfgSlaProcessDto: this.comCfgProcessDto,
      comCfgSlaProcessDtlDto: this.comCfgProcessDtlDto,
    };
  }
  processDefineCode!: string;
  createProcess(orgCode?: string) {
    this.createReqSla(orgCode);
    console.log('this.data', this.data);
    this.getTaskReq(this.data, orgCode);

    this.comCfgProcessService
      .createProcessSla(this.comSlaReq)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.cdr.detectChanges();
          this.ts.showSuccess('Tạo thành công', 'Success');
        },
        error: () => {
          this.ts.showError('Lỗi tạo quy trình', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  createTaskSla(orgCode?: string) {
    this.comCfgTaskService
      .createTask(this.comSlaReq)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
          this.closeModal();
        },
        error: () => {
          this.ts.showError('Lỗi tạo tác vụ', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  createSla() {
    if (this.form.get('orgCode')?.value === 'allOrg') {
      for (const item of this.comInfOrg) {
        this.createProcess(item.orgCode);
        this.createTaskSla(item.orgCode);
      }
      return;
    }
    this.createProcess();
    this.createTaskSla();
  }
  comCfgSlaTaskDtlDto: ComCfgSlaTaskDtlModel[] = [];
  comCfgSlaTaskDto: ComCfgSlaTaskModel[] = [];

  getTaskReq(updatedData: any[], orgCode?: string) {
    this.comCfgSlaTaskDto = updatedData.map((item) => ({
      orgCode: this.form.get('orgCode')?.value,
      processDefineCode: this.form.get('processTypeCode')?.value,
      priorityLevel: item.priorityLevelSelect,
      taskDefineCode: item.taskId,
      unit: this.form.get('unit')?.value,
    }));
    if (this.form.get('orgCode')?.value === 'allOrg') {
      for (const item of this.comCfgSlaTaskDto) {
        item.orgCode = orgCode;
      }
    }

    this.comCfgSlaTaskDtlDto = updatedData.map((item) => ({
      orgCode: this.form.get('orgCode')?.value,
      processDefineCode: this.form.get('processTypeCode')?.value,
      slaWarningDuration: item.slaWarningDuration,
      slaMaxDuration: item.slaMaxDuration,
      slaWarningPercent: item.slaWarningPercent,
      taskDefineCode: item.taskId,
      effectiveDate: this.form?.value.effectiveDate,
      slaWarningType: this.form.get('slaWarningType')?.value,
    }));

    if (this.form.get('orgCode')?.value === 'allOrg') {
      for (const item of this.comCfgSlaTaskDtlDto) {
        item.orgCode = orgCode;
      }
    }

    this.comSlaReq = {
      ...this.comSlaReq,
      comCfgSlaTaskDto: this.comCfgSlaTaskDto,
      comCfgSlaTaskDtlDto: this.comCfgSlaTaskDtlDto,
    };
  }

  data: any[] = [];
  hasSkippedFirstViewOrEdit: boolean = false;
  isFormExpanded = true;
  isTaskExpanded = false;

  onFormOpened() {
    this.isFormExpanded = true;
    this.isTaskExpanded = false;
  }

  onTaskOpened() {
    this.isTaskExpanded = true;
    this.isFormExpanded = false;
  }

  handleDataChanged(updatedData: any[]) {
    this.data = updatedData;

    if (this.slaType === 'Auto') {
      this.form
        .get('slaMaxDuration')
        ?.setValue(this.data.reduce((sum, item) => sum + Number(item.slaMaxDuration ?? 0), 0));

      this.form
        .get('slaWarningDuration')
        ?.setValue(this.data.reduce((sum, item) => sum + Number(item.slaWarningDuration ?? 0), 0));

      const totalWeighted = this.data.reduce(
        (sum, item) => sum + Number(item.slaMaxDuration ?? 0) * Number(item.slaWarningPercent ?? 0),
        0,
      );

      const totalDuration = this.data.reduce(
        (sum, item) => sum + Number(item.slaMaxDuration ?? 0),
        0,
      );

      const weightedAverage = totalDuration === 0 ? 0 : (totalWeighted / totalDuration).toFixed(2);

      this.form.get('slaWarningPercent')?.setValue(weightedAverage);
    }

    if (this.hasSkippedFirstViewOrEdit) {
      this.hasSkippedFirstViewOrEdit = false;
      if (this.isView) {
        this.onChangeFormView(this.sla.data);
      } else {
        this.onChangeFormEdit(this.sla.data);
      }
    }
  }

  updateProcess() {
    this.comCfgProcessService
      .updateProcessSla(this.comSlaReq)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
          this.ts.showSuccess('Sửa process thành công', 'Success');
        },
        error: () => {
          this.ts.showError('Lỗi process sửa dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  updateTask() {
    this.comCfgTaskService
      .updateTask(this.comSlaReq)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
          this.ts.showSuccess('Sửa task thành công', 'Success');
          this.closeModal();
        },
        error: () => {
          this.ts.showError('Lỗi sửa task dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  updateSla() {
    this.createReqSla();
    this.getTaskReq(this.data);
    this.updateProcess();
    this.updateTask();
  }
  getAllOrg() {
    this.comInfOrganizationService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.comInfOrg = res.data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getAllProcessType() {
    this.comCfgProcessTypeService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.comcfgProcessType = res.data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  comCommon!: CtgComCommonModel[];

  comCommonPriorityLevel!: CtgComCommonModel[];

  getUnit() {
    this.comCfgProcessService
      .getUnit()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.comCommon = res.data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  priorityLevel!: string[];
  mapPriority = new Map<string, string>();
  getPriorityLevel() {
    this.comCfgProcessService
      .getPriorityLevel()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.comCommonPriorityLevel = res.data;
          this.priorityLevels = this.comCommonPriorityLevel.map((item) => ({
            label: item.commonName,
            value: item.commonCode,
          }));
          this.columnFes = this.columnFes.map((col) =>
            col.key === 'priorityLevel' ? { ...col, selectOptions: this.priorityLevels } : col,
          );
          this.cdr.detectChanges();

          this.isLoading = false;

          for (const item of this.taskListData) {
            item.priorityLevel = this.comCommonPriorityLevel;
          }

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  mapListTask = new Map<string, string>();
  getListTask(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.comCfgTaskService.getListTasks(this.form.get('processTypeCode')?.value).subscribe({
        next: (res: any) => {
          this.taskListData = res.data;

          this.mapListTask = this.taskListData.reduce((map, item) => {
            if (item.taskName && item.taskId) {
              map.set(item.taskName, item.taskId);
            }
            return map;
          }, new Map<string, string>());

          this.cdr.detectChanges();
          this.getPriorityLevel();
          resolve();
        },
        error: (err) => {
          this.ts.showError('Lỗi tải danh sách task', 'Errors');
          this.cdr.detectChanges();
          reject(err instanceof Error ? err : new Error(err?.message || 'Lỗi tải danh sách task'));
        },
      });
    });
  }

  async getDetailTask() {
    await this.getListTask();
    console.log('this.searchFilter', this.searchFilter);
    this.searchFilter.pageable = {
      page: this.currentPage,
      size: this.pageSize,
    };
    this.comCfgTaskService
      .getDetailTasks(
        this.sla.data.processTypeCode,
        this.sla.data.orgCode,
        this.searchFilter.pageable,
      )
      .subscribe({
        next: (res: any) => {
          this.comCfgSlaTaskDtlDto = res.data.content;

          let index = 0;
          for (const item of this.taskListData) {
            for (const itemDtl of this.comCfgSlaTaskDtlDto) {
              if (item.taskId !== itemDtl.taskDefineCode) {
                continue;
              }

              this.applySlaInfo(item, itemDtl, index);
            }
            index++;
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  private applySlaInfo(item: any, itemDtl: any, index: number): void {
    item.slaMaxDuration = itemDtl.slaMaxDuration;
    item.slaWarningDuration = itemDtl.slaWarningDuration;
    item.slaWarningPercent = itemDtl.slaWarningPercent;

    if (
      !Array.isArray(item.priorityLevel) ||
      itemDtl.priorityLevel === undefined ||
      !item.priorityLevel[index]
    ) {
      return;
    }

    item.priorityLevel[index].selected = itemDtl.priorityLevel;
  }

  getKeyByValue(map: Map<string, string>, value: string): string | undefined {
    for (const [key, val] of map.entries()) {
      if (val === value) return key;
    }
    return undefined;
  }

  getSumSlaMaxDuration(): Promise<number> {
    return new Promise((resolve, reject) => {
      this.comCfgTaskService
        .getSumSlaDuration()
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: any) => resolve(res.data),
          error: (err) => reject(err),
        });
    });
  }

  getSumSlaWarningDuration(): Promise<number> {
    return new Promise((resolve, reject) => {
      this.comCfgTaskService
        .getSumSlaWarningDuration()
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: any) => resolve(res.data),
          error: (err) => reject(err),
        });
    });
  }

  getSumSlaWarningPercent(): Promise<number> {
    return new Promise((resolve, reject) => {
      this.comCfgTaskService
        .getSumSlaWarningPercent()
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: any) => resolve(res.data),
          error: (err) => reject(err),
        });
    });
  }

  slaType!: string;

  onSelectChangeSlaType() {
    const slaWarningPercentControl = this.form?.get('slaWarningPercent');
    const slaMaxDurationControl = this.form?.get('slaMaxDuration');
    const slaWarningDurationControl = this.form?.get('slaWarningDuration');

    if (this.form?.get('slaType')?.value === 'Auto') {
      this.slaType = 'Auto';
      this.isReadOnly = true;

      slaWarningPercentControl?.disable();
      slaMaxDurationControl?.disable();
      slaWarningDurationControl?.disable();
    } else {
      this.slaType = 'Manual';
      this.isReadOnly = false;

      slaWarningPercentControl?.enable();
      slaMaxDurationControl?.enable();
      slaWarningDurationControl?.enable();
    }

    this.onSelectChangeSlaWarningType();
  }

  isReadOnly: boolean = false;

  onSelectChangeSlaWarningType() {
    if (this.form?.get('slaWarningType')?.value != 'FIXED') {
      this.listColumns = ['slaWarningDuration'];
      this.form.get('slaWarningPercent')?.enable();
      this.form.get('slaWarningDuration')?.disable();
    }
    if (this.form?.get('slaWarningType')?.value != 'PERCENT') {
      this.form.get('slaWarningPercent')?.disable();
      this.form.get('slaWarningDuration')?.enable();
      this.listColumns = ['slaWarningPercent'];
    }
  }

  onView() {
    this.title = 'Xem chi tiết thông tin cấu hình SLA';
    this.comCfgProcessService
      .getInfoProcessSla(this.sla.data.orgCode, this.sla.data.processTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.sla.data = {
            ...this.sla.data,
            comCfgSlaProcessDto: res.data.comCfgSlaProcessDto,
            comCfgSlaProcessDtlDto: res.data.comCfgSlaProcessDtlDto,
          };

          this.onChangeFormView(this.sla.data);
          this.getDetailTask();

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onChangeFormView(data: ComCfgSla) {
    const proc = data.comCfgSlaProcessDto ?? {};
    const dtl = data.comCfgSlaProcessDtlDto ?? {};

    const { effectiveDate, ...dtlWithoutEffective } = dtl;

    this.form.patchValue({
      ...proc,
      ...dtlWithoutEffective,
    });

    const formatted = this.formatDate(data);
    if (formatted) {
      this.form.get('effectiveDate')?.setValue(formatted);
    }

    this.form.get('isActive')?.setValue(data.comCfgSlaProcessDto?.isActive);

    this.form.disable();
    this.cdr.detectChanges();
  }

  onEdit() {
    this.title = 'Sửa thông tin cấu hình SLA';
    this.comCfgProcessService
      .getInfoProcessSla(this.sla.data.orgCode, this.sla.data.processTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.sla.data = {
            ...this.sla.data,
            comCfgSlaProcessDto: res.data.comCfgSlaProcessDto,
            comCfgSlaProcessDtlDto: res.data.comCfgSlaProcessDtlDto,
          };

          this.onChangeFormEdit(this.sla.data);
          this.cdr.detectChanges();

          this.getDetailTask();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onChangeFormEdit(data: ComCfgSla) {
    this.form.get('orgCode')?.disable();
    this.form.get('processTypeCode')?.disable();

    const proc = data.comCfgSlaProcessDto ?? {};
    const dtl = data.comCfgSlaProcessDtlDto ?? {};

    const { effectiveDate, ...dtlWithoutEffective } = dtl;

    this.form.patchValue({
      ...proc,
      ...dtlWithoutEffective,
    });

    const formatted = this.formatDate(data);
    if (formatted) {
      this.form.get('effectiveDate')?.setValue(formatted);
    }

    this.form.get('isActive')?.setValue(data.comCfgSlaProcessDto?.isActive);

    const slaWarningPercentControl = this.form?.get('slaWarningPercent');
    const slaMaxDurationControl = this.form?.get('slaMaxDuration');
    const slaWarningDurationControl = this.form?.get('slaWarningDuration');

    if (this.form?.get('slaType')?.value === 'Auto') {
      slaWarningPercentControl?.disable();
      slaMaxDurationControl?.disable();
      slaWarningDurationControl?.disable();
    }

    this.onSelectChangeSlaWarningType();

    this.cdr.detectChanges();
  }
  onValueChanged(event: { index: number; selectedValue: any }) {
    const { index, selectedValue } = event;

    this.dataItem[index] = {
      ...this.dataItem[index],
      priority: this.getKeyByValue(this.mapPriority, selectedValue),
    };
  }
  formatDate(data: ComCfgSla): string {
    const rawDate = data.comCfgSlaProcessDtlDto?.effectiveDate;
    let effectiveDate = '';
    if (rawDate) {
      const dateObj = new Date(rawDate); // rawDate chắc chắn có giá trị
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      effectiveDate = `${year}-${month}-${day}`;
    }
    return effectiveDate;
  }

  onSubmit() {
    if (this.form.invalid) {
      this.ts.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.form.markAllAsTouched();
      return;
    }
    const tableData = this.taskTable?.dataTable || [];

    if (tableData.length === 0) {
      this.ts.showWarning('Danh sách tác vụ đang trống!', 'Cảnh báo');
      return;
    }

    this.data = tableData;
    console.log('this.data', this.data);

    this.isEdit ? this.updateSla() : this.createSla();
  }

  closeModal() {
    this.dialogRef.close(true);
  }
  listColumns: string[] = [];
  disableColumns() {
    if (this.isView) {
      this.form.disable();
      this.listColumns = [
        'slaMaxDuration',
        'slaWarningDuration',
        'slaWarningPercent',
        'priorityLevel',
      ];
    }
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
