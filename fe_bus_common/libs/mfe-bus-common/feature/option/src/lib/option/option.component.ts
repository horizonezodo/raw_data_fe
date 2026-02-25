import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { SearchFilter, ToastService } from '@mfe/service-common';
import { ReplaySubject, takeUntil } from 'rxjs';

import {
  ComCfgProcessTypeModel,
  ComCfgProcessTypeService,
  ComInfOrganizationModel,
  ComInfOrganizationService,
  CtgCfgProcessGroupModel,
  CtgCfgProcessGroupService,
  ProcessModel,
  ProcessService,
  SearchProcessModel,
  StateModel,
} from 'data-access';

import {
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'custom-paginator';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { environment } from 'environments';

@Component({
  selector: 'lib-option',
  templateUrl: './option.component.html',
  styleUrls: ['./option.component.scss'],
})
export class OptionComponent implements OnInit, OnDestroy {
  form: FormGroup;
  sidebarFormGroup: FormGroup;
  title: string = 'Tìm kiếm phương án';
  subTitle: string = 'Danh sách phương án';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;

  pageSizes = [5, 10, 25, 100];
  searchFilter = new SearchFilter();
  process: ProcessModel[];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  pageChange: string;
  organizations: ComInfOrganizationModel[];
  processTypes: ComCfgProcessTypeModel[];
  processGroups: CtgCfgProcessGroupModel[];
  typeGroup: boolean = false;
  stateGroup: boolean = false;

  states: StateModel[] = [
    { name: 'Hoàn thành', code: 'COMPLETE' },
    { name: 'Đang thực hiện', code: 'ACTIVE' },
    { name: 'Hủy', code: 'CANCEL' },
  ];

  stateSlas: StateModel[] = [
    { name: 'Trong hạn', code: 'GREEN' },
    { name: 'Quá hạn', code: 'RED' },
    { name: 'Gần đến hạn', code: 'YELLOW' },
  ];

  tbConfig: TbbeConfig = {
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'processInstanceCode', label: 'Mã giao dịch' },

    { key: 'processTypeName', label: 'Loại giao dịch' },

    { key: 'createdBy', label: 'Người lập' },
    { key: 'slaMaxDurationFormat', label: 'Cam kết (phút)', width: '90px' },
    { key: 'createdDateFormat', label: 'Thời gian tạo', type: 'dateFormat' },
    { key: 'slaProcessDeadlineFormat', label: 'Thời hạn', type: 'dateFormat' },
    {
      key: 'modifiedDateFormat',
      label: 'Thời gian hoàn thành',
      type: 'dateFormat',
      width: '110px',
    },
    { key: 'description', label: 'Mô tả' },
    { key: 'businessStatus', label: 'Trạng thái giao dịch', width: '110px' },
    { key: 'slaResultFormat', label: 'Trạng thái SLA', type: 'button' },
  ];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,

    private processService: ProcessService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private organizationService: ComInfOrganizationService,
    private processTypeService: ComCfgProcessTypeService,
    private processGroupService: CtgCfgProcessGroupService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.getData();
    this.getOrganization();
    this.getProcessType();
    this.getProcessGroup();

    this.initBusinessTree(true);
  }

  businessStatusListTree: string[] = [];
  processTypeListTree: string[] = [];
  isAllSelectedStates?: boolean = true;

  sizeProcess: number;

  onOrgCodeChange() {
    this.getReqOrgCode();
    this.searchAdvance();
  }

  getReqOrgCode() {
    this.searchProcessDto.orgCode = this.sidebarFormGroup.get('orgCode')?.value;
    if (this.searchProcessDto.orgCode === '0') {
      this.searchProcessDto.orgCode = '';
    }
  }

  isAllProcessTypeSelected(groupCode: string): boolean {
    const typesInGroup = this.processTypes.filter(
      (t) => t.processGroupCode === groupCode
    );

    return typesInGroup.every((t) =>
      this.processTypeListTree.includes(t.processTypeCode)
    );
  }

  initBusinessTree(checked?: boolean) {
    this.isAllSelectedStates = checked;

    if (checked || this.isAllSelectedStates) {
      this.businessStatusListTree = this.states.map((s) => s.code);
    } else {
      this.businessStatusListTree = [];
    }
    this.searchProcessDto = new SearchProcessModel();
    this.getReqOrgCode();
    this.searchProcessDto.businessStatusList = this.businessStatusListTree;
    this.searchAdvance();
  }
  isAllSelect: boolean = true;
  toggleAllProcessGroups(checked?: boolean) {
    if (checked) {
      this.processTypeListTree = this.processTypes.map(
        (s) => s.processTypeCode
      );
    } else {
      this.processTypeListTree = [];
    }
    this.searchProcessDto = new SearchProcessModel();
    this.searchProcessDto.processTypeCodeList = this.processTypeListTree;
    this.getReqOrgCode();
    this.searchAdvance();
  }
  initProcessTypeTree(processGroupCode?: string, checked?: boolean) {
    if (checked) {
      this.processTypeListTree = this.processTypes.map(
        (s) => s.processTypeCode
      );
    } else {
      const codesToRemove = this.processTypes
        .filter((p) => p.processGroupCode === processGroupCode)
        .map((p) => p.processTypeCode);

      this.processTypeListTree = this.processTypeListTree.filter(
        (code) => !codesToRemove.includes(code)
      );
    }
    this.getReqOrgCode();

    this.searchProcessDto.processTypeCodeList = this.processTypeListTree;
    this.searchAdvance();
  }

  initForm() {
    this.form = this.fb.group({
      processInstanceCode: [''],
      processTypeCode: [''],
      businessStatus: [''],
      customerCode: [''],
      orgCode: [''],
      slaProcessColor: [''],
      fromDate: ['', Validators.required],
      toDate: ['', Validators.required],
    });

    this.sidebarFormGroup = this.fb.group({
      orgCode: ['0'],
    });
  }

  getProcessGroup() {
    this.isLoading = true;

    this.processGroupService.getAll().subscribe({
      next: (res) => {
        this.processGroups = res.data;

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');

        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  getOrganization() {
    this.isLoading = true;

    this.organizationService.getAll().subscribe({
      next: (res) => {
        this.organizations = res.data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');

        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }
  getProcessType() {
    this.isLoading = true;

    this.processTypeService.getAll().subscribe({
      next: (res) => {
        this.processTypes = res.data;
        this.initProcessTypeTree('', true);
        this.sizeProcess = this.processTypes.length;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');

        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: ',asc',
    };
    this.filter = this.searchTerm;

    this.processService.search(params).subscribe({
      next: (res) => {
        this.process = res.data.content;
        this.pageChange = 'search';
        this.totalElements = res.data.totalElements;

        this.process = this.changeTimeAndStatus(this.process);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');

        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  changeTimeAndStatus(data: any[]): any[] {
    data.forEach((item) => {
      if (item.businessStatus !== 'COMPLETE') {
        item.modifiedDate = null;
      }

      item.slaMaxDurationFormat = item.slaMaxDuration;
      item.createdDateFormat = this.formatDateTime(item.createdDate);
      item.modifiedDateFormat = item.modifiedDate
        ? this.formatDateTime(item.modifiedDate)
        : null;
      item.slaProcessDeadlineFormat = this.formatDateTime(
        item.slaProcessDeadline
      );

      if (item.businessStatus === 'COMPLETE') {
        if (item.slaResult === 'BREACHED') {
          item.slaResultFormat = 'Quá hạn';
        } else if (item.slaResult === 'ACHIEVED') {
          item.slaResultFormat = 'Trong hạn';
        }
        item.businessStatus = 'Hoàn thành';
      } else if (item.businessStatus === 'ACTIVE') {
        item.businessStatus = 'Đang thực hiện';
      } else {
        if (item.slaResult === 'BREACHED') {
          item.slaResultFormat = 'Quá hạn';
        } else if (item.slaResult === 'ACHIEVED') {
          item.slaResultFormat = 'Trong hạn';
        }
        item.businessStatus = 'Hủy';
      }

      const now = new Date();
      item.createdDate = new Date(item.createdDate);
      const diffTime =
        (now.getTime() - item.createdDate.getTime()) / (1000 * 60);

      if (item.slaResult === null && item.slaWarningType === 'FIXED') {
        if (diffTime < item.slaWarningDuration) {
          item.slaResultFormat = 'Trong hạn';
        }
        if (
          diffTime >= item.slaWarningDuration &&
          diffTime <= item.slaMaxDuration
        ) {
          item.slaResultFormat = 'Gần đến hạn';
        }
        if (diffTime > item.slaMaxDuration) {
          item.slaResultFormat = 'Quá hạn';
        }
      }
      if (item.slaResult === null && item.slaWarningType === 'PERCENT') {
        if (diffTime < item.slaMaxDuration * item.slaWarningPercent) {
          item.slaResultFormat = 'Trong hạn';
        }
        if (
          diffTime >= item.slaMaxDuration * item.slaWarningPercent &&
          diffTime <= item.slaMaxDuration
        ) {
          item.slaResultFormat = 'Gần đến hạn';
        }
        if (diffTime > item.slaMaxDuration) {
          item.slaResultFormat = 'Quá hạn';
        }
      }
    });

    return data;
  }

  keyword: string = '';

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm;

    if (this.searchTerm != this.keyword) {
      this.keyword = this.searchTerm;
      this.getData();
      return;
    }
    if (this.pageChange === 'search') {
      this.keyword = this.searchTerm;
      this.getData();
      return;
    }

    this.searchAdvance();
  }

  formatDateTime(date: Date | string | null | undefined): string {
    if (!(date instanceof Date) && typeof date !== 'string') {
      return '';
    }
    const d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) {
      return '';
    }
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = String(d.getFullYear());
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  }
  onRefresh() {
    this.form.reset();
  }

  resetPage() {
    this.pageIndex = 0;
    this.pageSize = 5;
  }

  filter: string;

  downloadExcel(event: boolean) {
    if (event) {
      this.searchProcessDto = this.form.getRawValue();
      this.searchProcessDto.businessStatusList = this.businessStatusListTree;
      this.searchProcessDto.processTypeCodeList = this.processTypeListTree;

      const fileName = 'Danh sách phương án';
      this.searchProcessDto.labels = this.columns.map((col) => col.label);

      this.processService.download(this.searchProcessDto, fileName).subscribe({
        next: (res) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (e) => {
          this.toastService.showError('Lỗi xuất file', 'Errors');
        },
      });
    }
  }
  private saveFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  setUrlCustomer(path: string, row: ProcessModel): string {
    const baseUrl = window.location.origin;

    const url: string =
      baseUrl +
      '/bus-pcf/' +
      path +
      '?processInstanceId=' +
      row.procInstId +
      '&taskId=' +
      row.taskId +
      '&disable=true&disableButton=true';

    return url;
  }
  setUrlLoan(path: string, row: ProcessModel): string {
    const baseUrl = window.location.origin;

    const url: string =
      baseUrl +
      '/bus-pcf/' +
      path +
      '?processInstanceId=' +
      row.procInstId +
      '&taskId=' +
      row.taskId +
      '&disable=true&disableButton=true';

    return url;
  }

  onRowClick(row: any) {
    localStorage.setItem('processInstanceCode', row.processInstanceCode);
    if (row.taskName === 'Phê duyệt đăng ký vay vốn') {
      window.location.href = this.setUrlLoan('loan-approval-form', row);
    } else if (row.taskName === 'Đăng ký vay vốn') {
      window.location.href = this.setUrlLoan('create-loan-form', row);
    } else if (row.taskName === 'Đăng ký khách hàng') {
      window.location.href = this.setUrlCustomer('register-form', row);
    } else if (row.taskName === 'Phê duyệt đề nghị điều chỉnh thông tin KH') {
      window.location.href = this.setUrlCustomer('approval-audit', row);
    } else if (row.taskName === 'Điều chỉnh thông tin khách hàng') {
      window.location.href = this.setUrlCustomer('audit-customer', row);
    } else {
      window.location.href = this.setUrlCustomer('approval-form', row);
    }
  }

  searchProcessDto: SearchProcessModel = new SearchProcessModel();

  onSubmit() {
    if (this.form.invalid) {
      this.toastService.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.form.markAllAsTouched();
      return;
    }
    if (this.pageChange === 'search' || this.pageChange === null) {
      this.resetPage();
    }

    Object.assign(this.searchProcessDto, this.form.getRawValue());
    this.searchProcessDto.businessStatusList = [];
    this.searchProcessDto.processTypeCodeList = [];
    if (this.searchProcessDto.processTypeCode) {
      this.searchProcessDto.processTypeCodeList.push(
        this.searchProcessDto.processTypeCode
      );
    }

    if (this.searchProcessDto.businessStatus) {
      this.searchProcessDto.businessStatusList.push(
        this.searchProcessDto.businessStatus
      );
    }

    console.log(this.searchProcessDto);
    this.searchAdvance();
  }

  searchAdvance() {
    const params: any = {
      page: this.pageIndex,
      size: this.pageSize,
      sort: ',asc',
    };

    this.processService
      .searchAdvance(this.searchProcessDto, params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.process = res.data.content;
          this.totalElements = res.data.totalElements;
          this.pageChange = 'searchAdvance';

          this.process = this.changeTimeAndStatus(this.process);

          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getProcessReq(processTypeCode: string, event: MatCheckboxChange) {
    if (event.checked) {
      if (!this.processTypeListTree.includes(processTypeCode)) {
        this.processTypeListTree.push(processTypeCode);
      }
    } else {
      this.processTypeListTree = this.processTypeListTree.filter(
        (item) => item !== processTypeCode
      );
    }
    this.searchProcessDto = new SearchProcessModel();
    this.getReqOrgCode();
    this.searchProcessDto.processTypeCodeList = this.processTypeListTree;
    this.searchAdvance();
  }

  searchTree(state: string, event: MatCheckboxChange) {
    if (event.checked) {
      if (!this.businessStatusListTree.includes(state)) {
        this.businessStatusListTree.push(state);
      }
    } else {
      this.businessStatusListTree = this.businessStatusListTree.filter(
        (item) => item !== state
      );
    }
    if (this.businessStatusListTree.length < 3) {
      this.isAllSelectedStates = false;
    } else {
      this.isAllSelectedStates = true;
    }
    this.searchProcessDto = new SearchProcessModel();
    this.getReqOrgCode();
    this.searchProcessDto.businessStatusList = this.businessStatusListTree;

    this.searchAdvance();
  }

  isExpandProcessGroup() {
    this.typeGroup = !this.typeGroup;
  }

  isExpandState() {
    this.stateGroup = !this.stateGroup;
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
