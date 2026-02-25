import { ProcessMode } from '@/components/sheet-import-export-proocess/shared/constans/sheet_config.constant';
import { EntryInfomationComponent } from '@/components/sheet-import-export-proocess/shared/ui/entry-inf/entry-infomation.component';
import { BpmClientService } from '@/services/bpm-client.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  BpmActionConfig,
  BpmData,
  BpmTabsComponent,
  BtnComponent,
  ComCfgProcessFileDto,
  ProcessFileDto,
  TabItem,
} from '@epas/core';
import { Observable } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-sheet-process-layout',
  imports: [CommonModule, EntryInfomationComponent, BpmTabsComponent, BtnComponent],
  templateUrl: './sheet-process-template.component.html',
})
export class SheetProcessTemplateComponent implements OnInit, OnChanges {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() mode: ProcessMode = 'INIT';
  @Input() inputBpmData?: BpmData;
  @Input() taskId?: string;
  @Input() bpmActionConfig?: BpmActionConfig;
  @Input() taskComments: any[] = [];
  @Input() taskInboxes: any[] = [];

  @Input() customTabs: TabItem[] = [];
  @Input() selectedTabId = 0;
  @Input() taskProcessFiles: ProcessFileDto[] = [];
  @Output() bpmAction = new EventEmitter<any>();
  @Input() downloadFileFn?: (fileId: string) => Observable<Blob>;

  @Output() tabChange = new EventEmitter<number>();
  @Output() deletedFileIdsChange = new EventEmitter<string[]>();
  @Output() taskProcessFilesChange = new EventEmitter<ProcessFileDto[]>();
  @Output() actionTriggered = new EventEmitter<string>();

  private readonly bpmClientService = inject(BpmClientService);

  tabs: TabItem[] = [];
  processFilesTemplate: ComCfgProcessFileDto[] = [];

  ngOnInit() {
    this.initTabs();
    this.loadProcessFilesTemplate();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['customTabs'] || changes['mode']) {
      this.initTabs();
    }
  }

  private loadProcessFilesTemplate(): void {
    this.bpmClientService.getProcessFiles('FAC.201.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }

  private initTabs() {
    const baseTabs = [{ id: 0, label: 'Thông tin chung' }];

    if (this.customTabs?.length > 0) {
      baseTabs.push(...this.customTabs);
    }

    this.tabs = baseTabs;
  }

  get bpmMode(): 'edit' | 'view' | 'approve' {
    if (this.mode === 'APPROVE') {
      return 'approve';
    }
    return this.mode === 'VIEW' ? 'view' : 'edit';
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
    };
  }

  onTaskFilesChange(files: ProcessFileDto[]) {
    this.taskProcessFiles = files;
    this.taskProcessFilesChange.emit(files);
  }
}
