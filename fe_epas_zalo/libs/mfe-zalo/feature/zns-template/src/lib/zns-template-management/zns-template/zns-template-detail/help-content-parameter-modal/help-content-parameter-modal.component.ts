import {Component, Input} from '@angular/core';
import {MatDialogRef} from "@angular/material/dialog";

@Component({
  selector: 'lib-help-content-parameter-modal',
  templateUrl: './help-content-parameter-modal.component.html',
  styleUrls: ['./help-content-parameter-modal.component.scss'],
})
export class HelpContentParameterModalComponent {
  @Input() showTooltipTsoContent = false
}
