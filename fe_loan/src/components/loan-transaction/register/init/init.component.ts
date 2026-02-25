import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BpmData, BpmFormActionsService, BpmTabConfig, BpmTabsComponent, ProcessFileDto } from '@epas/core';
import { CommonInfoComponent } from '../../shared/ui/common-info/common-info.component';

@Component({
  selector: 'app-init',
  imports: [
    BpmTabsComponent,
    CommonInfoComponent
  ],
  providers: [BpmFormActionsService],
  templateUrl: './init.component.html',
  styleUrl: './init.component.scss',
})
export class InitComponent {
  readonly fb = inject(FormBuilder);
  private readonly bpmActions = inject(BpmFormActionsService);
  subtitle: string = 'Hình thành khoản vay';
  selectedTab = 0;
  formBasicInfo!: FormGroup;
  taskProcessFiles: ProcessFileDto[] = [];

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
    };
  }

  get visibleBusinessTabs(): BpmTabConfig[] {
    return [{ id: 0, label: 'Hồ sơ đề nghị' }];
  }
}
