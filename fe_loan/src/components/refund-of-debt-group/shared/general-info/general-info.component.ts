import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ConstractInfoComponent } from './constract-info/constract-info.component';
import { ListDebtRepaymentPlanComponent } from './list-debt-repayment-plan/list-debt-repayment-plan.component';
import { TransactionInfoComponent } from './transaction-info/transaction-info.component';
import { FormGroup } from '@angular/forms';
import { ProcessFileDto } from '@epas/core';

@Component({
  selector: 'app-general-info',
  imports: [
    ConstractInfoComponent,
    ListDebtRepaymentPlanComponent,
    TransactionInfoComponent
  ],
  templateUrl: './general-info.component.html',
  styleUrl: './general-info.component.scss',
})
export class GeneralInfoComponent {
  @Input() formBasicInfo!: FormGroup;
  @Input() formContractInfo!: FormGroup;
  @Input() auditMode: boolean = false;
  @Input() action: 'approve' | 'edit' | 'init' = 'init';
  @Input() type: 'approve' | 'register' | 'adjust' = 'register';
  @Input() taskProcessFiles: ProcessFileDto[] = [];
  @Output() taskProcessFilesChange = new EventEmitter<ProcessFileDto[]>();

  onTaskProcessFilesChange(files: ProcessFileDto[]): void {
    this.taskProcessFilesChange.emit(files);
  }
}
