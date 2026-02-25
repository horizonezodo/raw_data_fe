import { AfterViewInit, Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  BpmFormActionsService,
  BpmTabsComponent,
  BtnComponent,
  ComCfgProcessFileDto,
  ProcessFileDto,
} from '@epas/core';
import { DoubleEntryAcctSharedTabComponent } from '../../shared/double-entry-acct-shared-tab/double-entry-acct-shared-tab.component';
import { DoubleEntryFileTemplate } from '@/interfaces/double-entry-file-template.interface';
import { DoubleEntryAcct } from '@/interfaces/double-entry-acct.interface';
import { DoubleEntryAcctWorkflowService } from '../../shared/service/double-entry-acct-workflow.service';
import { DoubleEntryFormStateService } from '@/services/double-entry-state.service';
import { DoubleEntryAccountingService } from '@/services/double-entry-accounting.service';
import { TabManagerService } from '../../shared/service/double-entry-manger.service';

@Component({
  selector: 'app-double-entry-acct-register-edit',
  imports: [CommonModule, BtnComponent, BpmTabsComponent, DoubleEntryAcctSharedTabComponent],
  templateUrl: './double-entry-acct-register-edit.component.html',
  providers: [DoubleEntryFormStateService, BpmFormActionsService, DoubleEntryAcctWorkflowService],
})
export class DoubleEntryAcctRegisterEditComponent implements OnInit, AfterViewInit {
  @ViewChild('doubleEntryAcct') childDoubleEntryAcct!: DoubleEntryAcctSharedTabComponent;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  public readonly doubleEntryAcctService = inject(DoubleEntryAcctWorkflowService);
  public readonly doubleEntryService = inject(DoubleEntryAccountingService);
  private readonly bpmActions = inject(BpmFormActionsService);
  private readonly tabManager = inject(TabManagerService);

  selectedTab = 0;
  taskId?: string;
  isLoading = false;
  processInstanceCode?: string;

  deletedFileIds: string[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  mainFormGroup?: any;
  documentTemplates!: DoubleEntryFileTemplate[];
  doubleEntryAcctData!: DoubleEntryAcct;
  doubleEntryAcctDetail!: any;

  processFilesTemplate: ComCfgProcessFileDto[] = [];
  action = 'EDIT';

  tabs = [{ id: 0, label: 'Thông tin chung' }];

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.taskId = params['taskId'];
      if (this.taskId) {
        this.loadData();
      }
    });
  }

  ngAfterViewInit(): void {
    this.childDoubleEntryAcct.getDetailDoubleEntryAcct(this.taskId);
  }
  onProcessFileChange(files: any[]) {
    this.processFilesTemplate = files;
  }

  getDataChild(data: any) {
    this.doubleEntryAcctDetail = data;
  }

  loadData() {
    if (this.taskId) {
      this.isLoading = true;

      this.isLoading = false;
    }
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  getFiles(files: any[]) {
    this.processFilesTemplate = files;
  }

  onComplete(): void {
    if (!this.tabManager.requestSave(this.doubleEntryAcctDetail.bpmData.taskProcessFiles)) return;
    this.bpmActions.submitEditTask({
      businessData: this.doubleEntryAcctDetail.businessData,
      taskId: this.taskId || '',
      processInstanceCode: this.processInstanceCode,
      taskProcessFiles: this.taskProcessFiles,
      existingProcessFiles: this.doubleEntryAcctDetail.bpmData.taskProcessFiles,
      service: this.doubleEntryService,
      redirectPath: '/bpm/transaction-inbox',
    });
  }

  actionService = {
    onComplete: () => {
      this.onComplete();
    },
    onReject: () => {
      this.doubleEntryAcctService.reject(
        this.taskId || '',
        this.doubleEntryAcctDetail?.businessData,
        this.doubleEntryAcctDetail.bpmData.taskProcessFiles,
        () => this.router.navigate(['/bpm/transaction-inbox']),
      );
    },
  };

  onReject(): void {
    this.doubleEntryAcctService.reject(
      this.taskId || '',
      this.doubleEntryAcctDetail?.businessData,
      this.doubleEntryAcctDetail.bpmData.taskProcessFiles,
      () => this.router.navigate(['/bpm/transaction-inbox']),
    );
  }

  onBack(): void {
    this.router.navigate(['/bpm/transaction-inbox']);
  }
}
