import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { CommonDataComponent } from './common-data/common-data.component';
import { CreditContractComponent } from './credit-contract/credit-contract.component';
import { InterestRateHistoryComponent } from '@/components/interest-process/shared/interest-rate-history/interest-rate-history.component';
import { FormGroup } from '@angular/forms';
import { ProcessFileDto } from '@epas/core';

@Component({
  selector: 'app-general-data',
  imports: [
    CommonDataComponent,
    CreditContractComponent,
  ],
  templateUrl: './general-data.component.html',
  styleUrl: './general-data.component.scss',
})
export class GeneralDataComponent {
  @Input() formBasicInfo!: FormGroup;
  @Input() formContract!: FormGroup;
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
