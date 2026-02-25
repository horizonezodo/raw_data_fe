import { inject } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { Subject, Subscription, skip, debounceTime, distinctUntilChanged } from 'rxjs';

import { MenuTreeSelectNode, MenuTreeSelection, ResponseData, ToastService } from '@epas/core';
import { TransactionService } from '@/services/transaction.service';
import { ComInfOrganizationService } from '@/services/com-inf-organization.service';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { TransactionFilter } from '@/interfaces/transaction.interface';

// Base class cho các transaction components (inbox, outbox, inquiry)
export abstract class TransactionBaseComponent {
  filterForm!: FormGroup;
  processTypeCodes: string[] = [];
  keyword: string = '';
  pageSize = 10;
  pageIndex = 0;

  treeData: MenuTreeSelectNode[] = [];
  orgs: ComInfOrganizationModel[] = [];

  protected readonly transactionService = inject(TransactionService);
  protected readonly comInfOrganizationService = inject(ComInfOrganizationService);
  protected readonly fb = inject(FormBuilder);
  protected readonly toastService = inject(ToastService);

  private readonly treeSelectionSubject = new Subject<MenuTreeSelection[]>();
  private treeSelectionSubscription?: Subscription;

  get orgCodeControl(): FormControl {
    return this.filterForm.get('orgCode') as FormControl;
  }

  protected initialize(): void {
    this.getMenu();
    this.getAllOrg();
    this.setupDateValidation();
    this.setupFormSubscription();
    this.setupTreeSelectionSubscription();
  }

  protected setupDateValidation(): void {
    const fromDateControl = this.filterForm.get('fromDate');
    const toDateControl = this.filterForm.get('toDate');

    if (fromDateControl && toDateControl) {
      // Validate khi fromDate thay đổi
      fromDateControl.valueChanges.subscribe(() => {
        this.validateDateRange('fromDate');
      });

      // Validate khi toDate thay đổi
      toDateControl.valueChanges.subscribe(() => {
        this.validateDateRange('toDate');
      });
    }
  }

  private isDateRangeValid(): boolean {
    const fromDate = this.filterForm.get('fromDate')?.value;
    const toDate = this.filterForm.get('toDate')?.value;
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time để so sánh chỉ ngày

    // Check fromDate không được lớn hơn ngày hiện tại
    if (fromDate) {
      const from = new Date(fromDate);
      from.setHours(0, 0, 0, 0);
      if (from > today) {
        return false;
      }
    }

    // Check toDate không được lớn hơn ngày hiện tại
    if (toDate) {
      const to = new Date(toDate);
      to.setHours(0, 0, 0, 0);
      if (to > today) {
        return false;
      }
    }

    // Nếu một trong hai chưa có giá trị thì hợp lệ (đã check lớn hơn today ở trên)
    if (!fromDate || !toDate) {
      return true;
    }

    // Check fromDate <= toDate
    const from = new Date(fromDate);
    const to = new Date(toDate);
    from.setHours(0, 0, 0, 0);
    to.setHours(0, 0, 0, 0);

    return from <= to;
  }

  private validateDateRange(changedField: 'fromDate' | 'toDate'): void {
    const fromDate = this.filterForm.get('fromDate')?.value;
    const toDate = this.filterForm.get('toDate')?.value;
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time để so sánh chỉ ngày

    // Check ngày không được lớn hơn ngày hiện tại
    if (changedField === 'fromDate' && fromDate) {
      const from = new Date(fromDate);
      from.setHours(0, 0, 0, 0);
      if (from > today) {
        this.toastService.showWarning('Ngày bắt đầu không được lớn hơn ngày hiện tại', 'Cảnh báo');
        this.filterForm.patchValue({ fromDate: null }, { emitEvent: false });
        return;
      }
    }

    if (changedField === 'toDate' && toDate) {
      const to = new Date(toDate);
      to.setHours(0, 0, 0, 0);
      if (to > today) {
        this.toastService.showWarning('Ngày kết thúc không được lớn hơn ngày hiện tại', 'Cảnh báo');
        this.filterForm.patchValue({ toDate: null }, { emitEvent: false });
        return;
      }
    }

    // Chỉ validate range nếu cả hai đều có giá trị
    if (!fromDate || !toDate) {
      return;
    }

    const from = new Date(fromDate);
    const to = new Date(toDate);
    from.setHours(0, 0, 0, 0);
    to.setHours(0, 0, 0, 0);

    if (from > to) {
      const message =
        changedField === 'fromDate'
          ? 'Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc'
          : 'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu';

      this.toastService.showWarning(message, 'Cảnh báo');

      // Reset field vừa thay đổi về null
      this.filterForm.patchValue(
        {
          [changedField]: null,
        },
        { emitEvent: false },
      );
    }
  }

  protected setupFormSubscription(): void {
    this.filterForm.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)),
      )
      .subscribe(() => {
        // Chỉ call API nếu date range hợp lệ
        if (!this.isDateRangeValid()) {
          return;
        }
        this.pageIndex = 0;
        this.loadTasks();
      });
  }

  protected setupTreeSelectionSubscription(debounceTimeMs: number = 100): void {
    this.treeSelectionSubscription = this.treeSelectionSubject
      .pipe(
        debounceTime(debounceTimeMs),
        distinctUntilChanged((prev, curr) => {
          const prevCodes = this.extractProcessTypeCodes(prev)
            .sort((a, b) => a.localeCompare(b))
            .join(',');
          const currCodes = this.extractProcessTypeCodes(curr)
            .sort((a, b) => a.localeCompare(b))
            .join(',');
          return prevCodes === currCodes;
        }),
      )
      .subscribe((selections) => {
        const processTypeCodes = this.extractProcessTypeCodes(selections);
        this.processTypeCodes = processTypeCodes;
        this.pageIndex = 0;
        this.loadTasks();
      });
  }

  protected getMenu(): void {
    this.transactionService.getMenu().subscribe((treeData: MenuTreeSelectNode[]) => {
      // Wrap treeData vào một node cha có tên "Loại nghiệp vụ"
      this.treeData = [
        {
          code: 'BUSINESS_TYPE_ROOT',
          name: 'Loại nghiệp vụ',
          uniqueKey: 'business-type-root',
          expanded: true,
          children: treeData,
        },
      ];
    });
  }

  protected getAllOrg(): void {
    this.comInfOrganizationService
      .getAll()
      .subscribe((response: ResponseData<ComInfOrganizationModel[]>) => {
        if (response?.status === 200 && response.data) {
          this.orgs = response.data;
        }
      });
  }

  onTreeSelectionChange(selections: MenuTreeSelection[]): void {
    this.treeSelectionSubject.next(selections);
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadTasks();
  }

  onSearchChange(keyword: string): void {
    this.keyword = keyword ?? '';
    this.pageIndex = 0;
    this.loadTasks({ keyword: this.keyword });
  }

  protected buildFilter(additionalFields?: Partial<TransactionFilter>): TransactionFilter {
    return this.buildFilterFromForm(this.filterForm.value, this.processTypeCodes, additionalFields);
  }

  protected saveFile(blob: Blob, fileName: string): void {
    this.saveFileToDownload(blob, fileName);
  }

  /**
   * Helper method để xử lý export Excel với error handling chung
   */
  protected handleExportExcel(
    exportObservable: any,
    fileName: string,
    onSuccess?: (blob: Blob) => void,
  ): void {
    exportObservable.subscribe({
      next: (blob: Blob) => {
        if (onSuccess) {
          onSuccess(blob);
        } else {
          this.saveFile(blob, `${fileName}.xlsx`);
        }
      },
      error: (e: any) => {
        console.error(e);
        this.toastService.showError(e.error?.message || 'Có lỗi xảy ra khi xuất Excel', 'Lỗi');
      },
    });
  }

  /**
   * Map SLA status thành class name và label
   */
  protected getSlaStatusInfo(slaStatus?: string): { label: string; className: string } {
    const slaStatusMap: Record<string, { label: string; className: string }> = {
      WITHIN_DEADLINE: { label: 'Trong hạn', className: 'sla-ok' },
      APPROACH: { label: 'Gần đến hạn', className: 'sla-near' },
      OVER: { label: 'Quá hạn', className: 'sla-over' },
    };
    return slaStatusMap[slaStatus || ''] || { label: '', className: '' };
  }

  /**
   * Get SLA status class name
   */
  protected getSlaStatusClass(slaStatus?: string): string {
    return this.getSlaStatusInfo(slaStatus).className;
  }

  /**
   * Get SLA status label
   */
  protected getSlaStatusLabel(slaStatus?: string): string {
    return this.getSlaStatusInfo(slaStatus).label;
  }

  private buildFilterFromForm(
    formValue: any,
    processTypeCodes: string[],
    additionalFields?: Partial<TransactionFilter>,
  ): TransactionFilter {
    return {
      orgCode: formValue.orgCode || undefined,
      fromDate: formValue.fromDate || undefined,
      toDate: formValue.toDate || undefined,
      processTypeCodes: processTypeCodes.length > 0 ? processTypeCodes : undefined,
      slaResult: formValue.slaResult !== 'ALL' ? formValue.slaResult : undefined,
      businessStatus: formValue.businessStatus !== 'ALL' ? formValue.businessStatus : undefined,
      slaStatus: formValue.slaStatus !== 'ALL' ? formValue.slaStatus : undefined,
      ...additionalFields,
    };
  }

  private saveFileToDownload(blob: Blob, fileName: string): void {
    const url = globalThis.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    globalThis.URL.revokeObjectURL(url);
  }

  private extractProcessTypeCodes(selections: any[]): string[] {
    return selections
      .filter(
        (selection) => selection.selectedChildCodes && selection.selectedChildCodes.length > 0,
      )
      .flatMap((selection) => selection.selectedChildCodes);
  }

  protected cleanup(): void {
    if (this.treeSelectionSubscription) {
      this.treeSelectionSubscription.unsubscribe();
    }
    this.treeSelectionSubject.complete();
  }

  /**
   * Helper method để format Date object thành string YYYY-MM-DD
   */
  protected formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Helper method để lấy ngày mặc định cho form filter
   * @returns Object chứa fromDate (ngày hiện tại - 1 tháng) và toDate (ngày hiện tại)
   */
  protected getDefaultDateRange(): { fromDate: string; toDate: string } {
    const today = new Date();
    const oneMonthAgo = new Date(today);
    oneMonthAgo.setMonth(today.getMonth() - 1);

    return {
      fromDate: this.formatDate(oneMonthAgo),
      toDate: this.formatDate(today),
    };
  }

  protected abstract loadTasks(params?: any): void;
}
