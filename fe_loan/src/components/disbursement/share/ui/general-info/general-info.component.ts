import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DisbursementInfoComponent } from './disbursement-info/disbursement-info.component';
import { ListEditConstructComponent } from './list-edit-construct/list-edit-construct.component';
import { ProcessFileDto } from '@epas/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-general-info',
  imports: [
    DisbursementInfoComponent,
    ListEditConstructComponent
  ],
  templateUrl: './general-info.component.html',
  styleUrl: './general-info.component.scss',
})
export class GeneralInfoComponent {
  @Input() isApprove: boolean = false;
  @Input() isResult: boolean = false;
  @Input() formBasicInfo!: FormGroup;
  @Input() auditMode: boolean = false;
  @Input() action: 'approve' | 'edit' | 'init' = 'init';
  @Input() type: 'approve' | 'register' | 'adjust' = 'register';
  @Input() taskProcessFiles: ProcessFileDto[] = [];
  @Output() taskProcessFilesChange = new EventEmitter<ProcessFileDto[]>();

  onTaskProcessFilesChange(files: ProcessFileDto[]): void {
    this.taskProcessFilesChange.emit(files);
  }
}
