import { SheetProcessStateService } from '@/components/sheet-import-export-proocess/shared/service/sheet-process-state.service';
import { SheetProcessTemplateComponent } from '@/components/sheet-import-export-proocess/shared/ui/sheet-process-template.component';
import { SheetProcessService } from '@/services/sheet-import-export-process.service';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BpmActionConfig,
  BpmData,
  BpmFormActionsService,
  ProcessFileDto,
  ToastService,
} from '@epas/core';

@Component({
  standalone: true,
  selector: 'app-sheet-edit',
  imports: [SheetProcessTemplateComponent],
  providers: [BpmFormActionsService, SheetProcessStateService],

  templateUrl: './sheet-edit.component.html',
})
export class SheetEditComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  private readonly sheetProcessService = inject(SheetProcessService);
  private readonly stateService = inject(SheetProcessStateService);
  private readonly bpmActions = inject(BpmFormActionsService);

  selectedTab = 0;
  taskId?: string;
  deletedFileIds: string[] = [];
  processInstanceCode?: string;
  title = 'Chỉnh sửa Nhập xuất ngoại bảng';
  bpmDataDetail = signal<BpmData | undefined>(undefined);
  taskProcessFiles: ProcessFileDto[] = [];

  downloadFileFn = (fileId: string) => this.sheetProcessService.downloadFile(fileId);

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.taskId = params['taskId'];
      if (this.taskId) {
        this.loadData();
      }
    });
  }

  loadData(): void {
    if (!this.taskId) return;
    this.sheetProcessService.getDetail(this.taskId).subscribe({
      next: (res) => {
        if (res) {
          const data = res.data;
          this.processInstanceCode = data.bpmData.processInstanceCode;
          this.bpmDataDetail.set(data.bpmData);
          this.stateService?.setData(data.businessData);
          this.taskProcessFiles = data.bpmData.taskProcessFiles || [];
        }
      },
      error: () => this.toastService.showError('Không thể tải chi tiết giao dịch!'),
    });
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.sheetProcessService,
      getBusinessData: () => {
        return this.stateService.getFormData();
      },
      getProcessFiles: () => this.taskProcessFiles,
      getExistingProcessFiles: () => this.bpmDataDetail()?.taskProcessFiles || [],
      redirectPath: '/bpm/transaction-inbox',
    };
  }
}
