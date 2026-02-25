import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProcessFileDto } from '@epas/core';
import { FormGroup } from '@angular/forms';
import { CommonInfoComponent } from './common-info/common-info.component';
import { ListConstructComponent } from './list-construct/list-construct.component';

@Component({
  selector: 'app-general-info',
  imports: [
    ListConstructComponent,
    CommonInfoComponent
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
