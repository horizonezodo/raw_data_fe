import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import {
  BpmActionConfig,
  BpmData, BpmFormActionsService,
  BpmTabConfig,
  BpmTabsComponent,
  BtnComponent, ComCfgProcessFileDto,
  ProcessFileDto,
} from '@epas/core';
import {
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { SingleEntryAcctService } from '@/services/single-entry-acct.service';
import {
  TransactionInfoComponent
} from '@/components/single-entry-acct/shared/ui/transaction-info/transaction-info.component';
import {
  SingleEntryAcctManagerService
} from '@/components/single-entry-acct/shared/services/single-entry-acct-manager.service';
import { BpmClientService } from '@/services/bpm-client.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'single-entry-acct',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    TransactionInfoComponent,
    BtnComponent,
    BpmTabsComponent,
  ],
  providers: [BpmFormActionsService, SingleEntryAcctManagerService, DatePipe],
  templateUrl: './single-entry-acct-init.component.html',
  styleUrls: [],
  standalone: true,
})
export class SingleEntryAcctInitComponent implements OnInit {
  title = 'Giao dịch kế toán';
  subtitle = 'Bút toán lẻ';
  selectedTab = 0;
  formGroup!: FormGroup;
  private readonly singleEntryAcctManagerService = inject(SingleEntryAcctManagerService);
  readonly singleEntryAcctService = inject(SingleEntryAcctService);
  taskProcessFiles: ProcessFileDto[] = [];
  voucherTypeCodeSelected = '';
  redirectPath?: string;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  @Output() actionTriggered = new EventEmitter<string>();
  private readonly bpmClientService = inject(BpmClientService);

  constructor() {}

  ngOnInit(): void {
    this.initForm();
    this.loadProcessFilesTemplate();

    this.formGroup.get('voucherTypeCode')!.valueChanges.subscribe((value) => {
      if (value != null) {
        this.voucherTypeCodeSelected = value;
      }
    });
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
    };
  }

  get visibleBusinessTabs(): BpmTabConfig[] {
    return [
      { id: 0, label: 'Thông tin chung' },
    ];
  }

  private initForm() {
    this.formGroup = this.singleEntryAcctManagerService.createMainForm();
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  private loadProcessFilesTemplate(): void {
    this.bpmClientService.getProcessFiles('FAC.200.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      service: this.singleEntryAcctService,
      getBusinessData: () => {
        const { profile } = this.singleEntryAcctManagerService.mapFormToDto(
          this.formGroup,
        );
        return profile;
      },
      getProcessFiles: () => this.taskProcessFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      formGroup: this.formGroup,
      processDefinitionKey: 'FAC.200.01',
    };
  }
}
