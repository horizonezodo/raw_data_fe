import { Component, inject, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  BtnComponent,
  BpmTabsComponent,
  ProcessFileDto,
  BpmData,
  BpmFormActionsService,
  ComCfgProcessFileDto,
  ToastService,
} from '@epas/core';
import { DoubleEntryAcctSharedTabComponent } from '../../shared/double-entry-acct-shared-tab/double-entry-acct-shared-tab.component';
import { DoubleEntryFileTemplate } from '@/interfaces/double-entry-file-template.interface';
import { DoubleEntryFormStateService } from '@/services/double-entry-state.service';
import { DoubleEntryAccountingService } from '@/services/double-entry-accounting.service';
import { TabManagerService } from '../../shared/service/double-entry-manger.service';

@Component({
  selector: 'app-double-entry-acct-init',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BtnComponent,
    BpmTabsComponent,
    DoubleEntryAcctSharedTabComponent,
  ],
  templateUrl: './double-entry-acct-init.component.html',
  providers: [DoubleEntryFormStateService, BpmFormActionsService],
})
export class DoubleEntryAcctInitComponent implements OnInit {
  @ViewChild('doubleEntryAcct') childDoubleEntryAcct!: DoubleEntryAcctSharedTabComponent;
  @ViewChild('doubleEntryTabTemplate', { static: true }) doubleEntryTabTemplate!: TemplateRef<any>;
  public readonly doubleEntryService = inject(DoubleEntryAccountingService);
  private readonly tabManager = inject(TabManagerService);
  private readonly toastService = inject(ToastService);

  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  title = 'Giao dịch kế toán';
  subtitle = 'Bút toán kép đỏ,đen';
  selectedTab = 0;
  mainFormGroup!: FormGroup;

  documentTemplates!: DoubleEntryFileTemplate[];
  taskProcessFiles: ProcessFileDto[] = [];

  processFilesTemplate: ComCfgProcessFileDto[] = [];

  tabs = [{ id: 0, label: 'Thông tin chung' }];

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
    };
  }

  ngOnInit(): void {
    this.initForm();
  }
  onProcessFileChange(files: any[]) {
    this.processFilesTemplate = files;
  }

  actionService = {
    onComplete: () => {
      if (!this.taskProcessFiles || this.taskProcessFiles.length === 0) {
        this.toastService.showWarning('Chưa có file bắt buộc');
        return
      }

      this.tabManager.requestSave(this.taskProcessFiles);
    },
  };

  private initForm(): void {
    this.mainFormGroup = this.fb.group({});
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  onClose(): void {
    this.router.navigate(['/bpm/transaction-inbox']);
  }
}
