import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CardFlexComponent } from 'card-flex';
import { TitleFlexComponent } from 'title-flex';
import { TableFlexComponent } from 'table-flex';
import { ButtonFlexComponent } from 'button-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { TableBeFlexComponent } from 'table-be-flex';

import { BtnComponent } from 'btn';
import { znsTemplateRoutes } from './lib.routes';

import { ParameterComponent } from './zns-template-management/parameter/parameter.component';
import { ParameterDetailComponent } from './zns-template-management/parameter/parameter-detail/parameter-detail.component';
import { ZnsTemplateComponent } from './zns-template-management/zns-template/zns-template.component';
import { ZnsTemplateDetailComponent } from './zns-template-management/zns-template/zns-template-detail/zns-template-detail.component';
import { ZnsImageComponent } from './zns-template-management/zns-template/zns-template-detail/zns-image/zns-image.component';
import { ImageCropperComponent } from './zns-template-management/zns-template/zns-template-detail/image-cropper/image-cropper.component';
import { HelpSettingParameterModalComponent } from './zns-template-management/zns-template/zns-template-detail/help-setting-parameter-modal/help-setting-parameter-modal.component';
import { HelpSettingTechnicalModalComponent } from './zns-template-management/zns-template/zns-template-detail/help-setting-technical-modal/help-setting-technical-modal.component';
import { HelpContentParameterModalComponent } from './zns-template-management/zns-template/zns-template-detail/help-content-parameter-modal/help-content-parameter-modal.component';
import { HelpDesignLogoModalComponent } from './zns-template-management/zns-template/zns-template-detail/help-design-logo-modal/help-design-logo-modal.component';
import { ZnsTemplateAvailableComponent } from './zns-template-management/zns-template/zns-template-detail/zns-template-available/zns-template-available.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SyncDataModalComponent } from './zns-template-management/zns-template/sync-data-modal/sync-data-modal.component';
import { ParameterConfigurationComponent } from './zns-template-management/zns-template/parameter-configuration/parameter-configuration.component';

@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    HttpClientModule,
    MatIconModule,
    MatInputModule,
    MatDialogModule,
    MatSelectModule,
    MatExpansionModule,
    MatDatepickerModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule,
    RouterModule.forChild(znsTemplateRoutes),

    CardFlexComponent,
    TitleFlexComponent,
    ErrorsFlexComponent,
    BtnComponent,
    ButtonFlexComponent,
    TableFlexComponent,
    TableBeFlexComponent,
    NgSelectModule,
    MatTooltipModule,
  ],
  declarations: [
    ZnsTemplateComponent,
    ZnsTemplateDetailComponent,
    ZnsImageComponent,
    ImageCropperComponent,
    HelpSettingParameterModalComponent,
    HelpSettingTechnicalModalComponent,
    HelpContentParameterModalComponent,
    HelpDesignLogoModalComponent,
    ParameterComponent,
    ParameterDetailComponent,
    ZnsTemplateAvailableComponent,
    SyncDataModalComponent,
    ParameterConfigurationComponent,
  ],
})
export class ZnsTemplateModule {}
