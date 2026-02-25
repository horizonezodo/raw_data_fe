import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { CommonDataComponent } from "./common-data/common-data.component";
import { InterestRateHistoryComponent } from '../interest-rate-history/interest-rate-history.component';
import { ProcessFileDto } from '@epas/core';

@Component({
  selector: 'app-general-info',
  imports: [
    MatExpansionModule,
    CommonDataComponent,
    InterestRateHistoryComponent
  ],
  templateUrl: './general-info.component.html',
})
export class GeneralInfoComponent {

  @Input() formBasicInfo!: FormGroup;
  @Input() isView: boolean = false;
  @Input() auditMode: boolean = false;
  @Input() action: 'approve' | 'edit' | 'init' = 'init';
  @Input() type: 'approve' | 'register' | 'adjust' = 'register';
  @Input() taskProcessFiles: ProcessFileDto[] = [];
  @Output() taskProcessFilesChange = new EventEmitter<ProcessFileDto[]>();
  @ViewChild('InterestRateHistoryComponent')
  interestRateHistoryComponent!: InterestRateHistoryComponent;

  get isDisabled(): boolean {
    return this.action === 'approve';
  }

  onTaskProcessFilesChange(files: ProcessFileDto[]): void {
    this.taskProcessFilesChange.emit(files);
  }
}
