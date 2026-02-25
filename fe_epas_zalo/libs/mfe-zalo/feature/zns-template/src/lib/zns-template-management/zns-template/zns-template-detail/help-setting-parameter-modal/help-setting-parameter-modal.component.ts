import {Component, Input} from '@angular/core';
import {MatDialogRef} from "@angular/material/dialog";

@Component({
    selector: 'lib-help-setting-parameter-modal',
    templateUrl: './help-setting-parameter-modal.component.html',
    styleUrls: ['./help-setting-parameter-modal.component.scss'],
})
export class HelpSettingParameterModalComponent {
    @Input() showTooltipTso = false;
}
