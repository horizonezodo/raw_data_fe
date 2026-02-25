import { SheetProcessStateService } from '@/components/sheet-import-export-proocess/shared/service/sheet-process-state.service';
import { SheetProcessTemplateComponent } from '@/components/sheet-import-export-proocess/shared/ui/sheet-process-template.component';
import { SheetProcessService } from '@/services/sheet-import-export-process.service';
import { Component, inject } from '@angular/core';
import { BpmActionConfig, BpmFormActionsService, ProcessFileDto, TabItem } from '@epas/core';

@Component({
  standalone: true,
  selector: 'app-sheet-import-export-proocess',
  imports: [SheetProcessTemplateComponent],
  providers: [BpmFormActionsService, SheetProcessStateService],
  templateUrl: './sheet-start-proocess.component.html',
})
export class SheetStartProocessComponent {
  private readonly sheetProcessService = inject(SheetProcessService);
  private readonly stateService = inject(SheetProcessStateService);

  title = 'Giao dịch kế toán';
  subtitle = 'Nhập xuất ngoại bảng';
  selectedTab = 0;
  customTabs: TabItem[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  redirectPath?: string;

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      service: this.sheetProcessService,
      getBusinessData: () => {
        return this.stateService.getFormData();
      },
      getProcessFiles: () => this.taskProcessFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      processDefinitionKey: 'FAC.201.01',
    };
  }
}
