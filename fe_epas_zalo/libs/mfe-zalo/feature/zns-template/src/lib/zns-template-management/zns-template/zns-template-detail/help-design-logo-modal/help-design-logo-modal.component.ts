import {Component, Input} from '@angular/core';
import {MatDialogRef} from "@angular/material/dialog";

@Component({
  selector: 'lib-help-design-logo-modal',
  templateUrl: './help-design-logo-modal.component.html',
  styleUrls: ['./help-design-logo-modal.component.scss'],
})
export class HelpDesignLogoModalComponent {

  @Input() showTooltipLogo = false;
}
