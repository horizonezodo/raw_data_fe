import {Component, Input} from '@angular/core';
import {MatDialogRef} from "@angular/material/dialog";

@Component({
    selector: 'lib-help-setting-technical-modal',
    templateUrl: './help-setting-technical-modal.component.html',
    styleUrls: ['./help-setting-technical-modal.component.scss'],
})
export class HelpSettingTechnicalModalComponent {
    @Input() showTooltipTech =false ;
}
