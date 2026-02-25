import { AfterViewInit, Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  BpmFormActionsService,
  BpmTabsComponent,
  BtnComponent,
  ComCfgProcessFileDto,
} from '@epas/core';
import { DoubleEntryAcctSharedTabComponent } from '../../shared/double-entry-acct-shared-tab/double-entry-acct-shared-tab.component';
import { DoubleEntryFileTemplate } from '@/interfaces/double-entry-file-template.interface';
import { DoubleEntryAcct } from '@/interfaces/double-entry-acct.interface';
import { DoubleEntryFormStateService } from '@/services/double-entry-state.service';
import { DoubleEntryAcctWorkflowService } from '../../shared/service/double-entry-acct-workflow.service';
import { DoubleEntryAccountingService } from '@/services/double-entry-accounting.service';
import { TabManagerService } from '../../shared/service/double-entry-manger.service';

@Component({
  selector: 'app-double-entry-acct-register-approve',
  imports: [CommonModule, BtnComponent, BpmTabsComponent, DoubleEntryAcctSharedTabComponent],
  templateUrl: './double-entry-acct-register-approve.component.html',
  providers: [DoubleEntryFormStateService, BpmFormActionsService, DoubleEntryAcctWorkflowService],
})
export class DoubleEntryAcctRegisterApproveComponent implements OnInit, AfterViewInit {
  @ViewChild('doubleEntryAcct') childDoubleEntryAcct!: DoubleEntryAcctSharedTabComponent;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  public readonly doubleEntryAcctService = inject(DoubleEntryAcctWorkflowService);
  public readonly doubleEntryService = inject(DoubleEntryAccountingService);
    private readonly tabManager = inject(TabManagerService);
  doubleEntryAcctDetail!: any;

  selectedTab = 0;
  taskId?: string;
  isLoading = false;
  processInstanceCode?: string;
  mainFormGroup?: any;
  documentTemplates!: DoubleEntryFileTemplate[];

  doubleEntryAcctData!: DoubleEntryAcct;

  processFilesTemplate: ComCfgProcessFileDto[] = [];
  action = 'APPROVE';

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
    this.childDoubleEntryAcct.onView();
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

  actionService = {
    onApprove: () => {
      if (!this.taskId) return;

      this.doubleEntryAcctService.approve(
        this.taskId,
        this.doubleEntryAcctDetail?.businessData,
        this.doubleEntryAcctDetail.bpmData.taskProcessFiles,
        () => this.router.navigate(['/bpm/transaction-inbox']),
      );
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

  onBack(): void {
    this.router.navigate(['/bpm/transaction-inbox']);
  }
}
