import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  TemplateRef,
  AfterViewInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { switchMap } from 'rxjs';
import { BatchApproveDialogComponent } from './batch-approve-dialog/batch-approve-dialog.component';

import {
  BtnComponent,
  FormFieldComponent,
  LayoutSidebarDynamicComponent,
  TitleFlexComponent,
  MenuTreeSelectComponent,
  ResponseData,
  PageResponse,
  TxnTableComponent,
  TxnTableConfig,
  TxnTableColumn,
  TxnTableHeaderButton,
  autoMapCellTemplates,
} from '@epas/core';
import { UserTaskBaseService, ApprovalAction } from '@/services/user-task-base.service';
import { TransactionDto } from '@/interfaces/transaction.interface';
import { TransactionBaseComponent } from '@/components/transaction/transaction-base.component';
import { BpmFormActionsService } from '@epas/core';

type TransactionInboxTask = TransactionDto & {
  progressPercent?: number;
  listFormAction?: string[];
  allowSelect?: boolean;
};

interface ActionButtonConfig {
  action: string;
  icon: string;
  colorTextHex: string;
  bgColorHex: string;
  label: string;
  clicked: (task: TransactionInboxTask) => void;
}

@Component({
  selector: 'app-transaction-inbox',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule, // Add FormsModule
    TitleFlexComponent,
    LayoutSidebarDynamicComponent,
    FormFieldComponent,
    BtnComponent,
    MenuTreeSelectComponent,
    TxnTableComponent,
    MatIconModule,
    MatTooltipModule,
    MatMenuModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
  ],
  providers: [BpmFormActionsService, UserTaskBaseService],
  templateUrl: './transaction-inbox.component.html',
  styleUrls: ['./transaction-inbox.component.scss'],
  standalone: true,
})
export class TransactionInboxComponent
  extends TransactionBaseComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('info') infoTemplate?: TemplateRef<any>;
  @ViewChild('slaStatusLabel') slaStatusLabelTemplate?: TemplateRef<any>;
  @ViewChild('time') timeTemplate?: TemplateRef<any>;
  @ViewChild('staff') staffTemplate?: TemplateRef<any>;
  @ViewChild('actions') actionsTemplate?: TemplateRef<any>;
  @ViewChild('orgName') orgNameTemplate?: TemplateRef<any>;

  // Template reference for confirm dialog
  @ViewChild('confirmActionDialog') confirmActionDialogTemplate?: TemplateRef<any>;

  private readonly userTaskBaseService = inject(UserTaskBaseService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);

  cellTemplates: Record<string, TemplateRef<any>> = {};
  title = 'Giao dịch đến';
  subtitle = 'Thông tin giao dịch đến';
  length = 0;

  // Property to bind ngModel
  comment: string = '';

  tasks: TransactionInboxTask[] = [];
  selectedTasks: TransactionInboxTask[] = [];

  txnTableConfig: TxnTableConfig = {
    showHeader: true,
    showSearch: true,
    showDownloadExcel: true,
    showViewColumn: true,
    showPagination: true,
    showSelection: true,
    showRowNumber: true,
    showActions: true,
    pageSizeOptions: [10, 20, 50, 100],
    defaultPageSize: 10,
    rowIdentifierKey: 'taskId',
    height: 'calc(100vh - 356px)',
    selectionVisibleField: 'allowSelect',
  };

  txnTableColumns: TxnTableColumn[] = [
    {
      key: 'info',
      label: 'Thông tin giao dịch / Tác vụ',
      visible: true,
    },
    {
      key: 'slaStatusLabel',
      label: 'Trạng thái SLA',
      visible: true,
      align: 'center',
      width: '150px',
    },
    {
      key: 'time',
      label: 'Tiến độ thời gian',
      align: 'center',
      visible: true,
    },
    {
      key: 'staff',
      label: 'Nhân sự xử lý',
      visible: true,
      align: 'center',
    },
    {
      key: 'orgName',
      label: 'Tên đơn vị',
      visible: false,
      align: 'center',
      width: '200px',
    },
  ];

  headerButtons: TxnTableHeaderButton[] = [];

  // ...

  slaStatusMap: Record<string, { label: string; className: string; classProcess: string }> = {
    WITHIN_DEADLINE: {
      label: 'Trong hạn',
      className: 'sla-ok',
      classProcess: 'bg-progress-success progress-bar-animated',
    },
    APPROACH: {
      label: 'Gần đến hạn',
      className: 'sla-near',
      classProcess: 'bg-progress-warning progress-bar-animated',
    },
    OVER: { label: 'Quá hạn', className: 'sla-over', classProcess: 'bg-progress-danger' },
  };

  actionLabelMap: Record<string, string> = {
    APPROVE: 'Phê duyệt',
    REJECT: 'Từ chối',
    CANCEL: 'Hủy',
    SEND_APPROVE: 'Gửi duyệt',
  };

  ngOnInit() {
    const defaultDates = this.getDefaultDateRange();

    this.filterForm = this.fb.group({
      fromDate: [defaultDates.fromDate],
      toDate: [defaultDates.toDate],
      orgCode: [''],
      isAccounting: [''],
    });
    this.initialize();
  }

  ngAfterViewInit() {
    this.cellTemplates = autoMapCellTemplates(this, this.txnTableColumns);
  }

  ngOnDestroy() {
    this.cleanup();
  }

  processTaskAction(task: TransactionInboxTask, action: string) {
    if (!task.pathComplete) {
      this.toastService.showError('Không tìm thấy đường dẫn xử lý (pathComplete)', 'Lỗi');
      return;
    }

    const mockService = {
      submitApproveTask: (body: any, taskId: string, files: any[]) => {
        if (!task.acceptedBy && task.taskId) {
          return this.transactionService.claimTask(task.taskId).pipe(
            switchMap(() => {
              task.acceptedBy = 'claimed';
              return this.transactionService.submitTask(task.pathComplete!, body);
            }),
          );
        }
        return this.transactionService.submitTask(task.pathComplete!, body);
      },
    };

    this.userTaskBaseService.submitTaskDecisionWithDialog(
      action as ApprovalAction,
      () => ({
        task: {
          taskId: task.taskId,
        },
        processInstanceCode: task.processInstanceCode,
      }),
      () => {
        this.loadTasks();
      },
      {
        title: `Xác nhận ${this.actionLabelMap[action] || action}`,
      },
      mockService,
    );
  }

  completeTask(task: TransactionInboxTask) {
    this.processTaskAction(task, ApprovalAction.APPROVE);
  }

  rejectTask(task: TransactionInboxTask) {
    this.processTaskAction(task, ApprovalAction.REJECT);
  }

  getStatusClass(slaStatus?: string): string {
    return this.getSlaStatusClass(slaStatus);
  }

  getStatusLabel(slaStatus?: string): string {
    return this.getSlaStatusLabel(slaStatus);
  }

  getActionButtons(task: TransactionInboxTask): ActionButtonConfig[] {
    const buttonConfigs: Record<string, ActionButtonConfig> = {
      APPROVE: {
        action: 'APPROVE',
        icon: 'check',
        colorTextHex: '#ffffff',
        bgColorHex: '#009e0f',
        label: 'Phê duyệt',
        clicked: (t) => this.completeTask(t),
      },
      REJECT: {
        action: 'REJECT',
        icon: 'close',
        colorTextHex: '#ffffff',
        bgColorHex: '#dc3545',
        label: 'Từ chối',
        clicked: (t) => this.rejectTask(t),
      },
    };

    if (!task.listFormAction || task.listFormAction.length === 0) {
      return [];
    }

    return task.listFormAction
      .map((action) => buttonConfigs[action])
      .filter((config) => config !== undefined);
  }

  protected loadTasks(
    params?: Partial<TransactionInboxTask> & {
      keyword?: string;
      pageIndex?: number;
      pageSize?: number;
    },
  ) {
    const {
      keyword = this.keyword,
      pageIndex = this.pageIndex,
      pageSize = this.pageSize,
    } = params ?? {};

    this.pageIndex = pageIndex;
    this.pageSize = pageSize;

    const formValue = this.filterForm.value;
    const filter = this.buildFilter({
      isAccounting:
        formValue.isAccounting !== null && formValue.isAccounting !== undefined
          ? Number(formValue.isAccounting)
          : undefined,
    });

    this.transactionService.searchInbox(keyword, filter, this.pageIndex, this.pageSize).subscribe({
      next: (response: ResponseData<PageResponse<TransactionDto[]>>) => {
        if (response?.status === 200 && response.data?.content) {
          // Parse formAction từ backend
          this.tasks = (response.data.content ?? []).map((task) => {
            const listFormAction = task.formAction
              ? task.formAction
                  .split(',')
                  .map((action) => action.trim())
                  .filter((action) => action.length > 0)
              : [];
            return {
              ...task,
              listFormAction,
              allowSelect: listFormAction.length > 0,
            };
          });
          this.length = response.data.totalElements ?? 0;
        }
      },
    });
  }

  onRowClick(row: any) {
    if (!row?.formKey || !row?.taskId) return;

    this.transactionService.claimTask(row.taskId).subscribe({
      next: (response: any) => {
        if (response?.status === 200) {
          const formKey: string = row.formKey;

          const queryParams: any = {
            taskId: row.taskId,
            layout: false,
            redirect: 'bpm/transaction-inbox',
          };

          if (row?.isFullscreen === 0) {
            delete queryParams.layout;
          }

          this.router.navigate([formKey], { queryParams });
        }
      },
      error: (err) => {
        this.toastService.showError(err.error?.message || 'Lỗi');
      },
    });
  }

  onSelectionChange(selected: TransactionInboxTask[]) {
    this.selectedTasks = selected;
  }

  onBatchApprove() {
    if (this.selectedTasks.length === 0) return;

    // Filter only tasks that have APPROVE in their formAction
    const approvableTasks = this.selectedTasks.filter(
      (t) => t.listFormAction?.includes('APPROVE') && t.pathComplete,
    );

    if (approvableTasks.length === 0) {
      this.toastService.showWarning('Không có tác vụ nào có thể phê duyệt', 'Cảnh báo');
      return;
    }

    // Open batch approve dialog directly
    const batchDialogRef = this.dialog.open(BatchApproveDialogComponent, {
      data: {
        tasks: approvableTasks,
      },
      width: '620px',
      maxHeight: '85vh',
      disableClose: true,
    });

    batchDialogRef.afterClosed().subscribe((res) => {
      if (res?.hasChanges) {
        this.loadTasks();
      }
    });
  }

  onExportExcel() {
    const formValue = this.filterForm.value;
    const filter = this.buildFilter({
      isAccounting:
        formValue.isAccounting !== null && formValue.isAccounting !== undefined
          ? Number(formValue.isAccounting)
          : undefined,
    });

    const fileName = 'transaction_inbox';
    this.handleExportExcel(this.transactionService.downloadExcelInbox(filter, fileName), fileName);
  }
}
