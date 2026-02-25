import { mfeEmailRoutes } from './lib.routes';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatPaginatorModule } from '@angular/material/paginator';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BtnComponent } from 'btn';
import { TableBeComponent } from 'table-be';
import { CardFlexComponent } from 'card-flex';
import { TableFlexComponent } from 'table-flex';
import { TitleFlexComponent } from 'title-flex';
import { ButtonFlexComponent } from 'button-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { TableSelectComponent } from 'table-select';
import { TableBeFlexComponent } from 'table-be-flex';
import { EmailLogDetailComponent } from './email-log-detail/email-log-detail.component';
import { EmailTemplateComponent } from './email-template/email-template.component';
import { EmailTemplateDetailComponent } from './email-template-detail/email-template-detail.component';
import { EmailSenderConfigComponent } from './email-sender-config/email-sender-config.component';
import { EmailSenderConfigDetailComponent } from './email-sender-config-detail/email-sender-config-detail.component';
import { EmailLogComponent } from './email-log/email-log.component';
import { EmailSenderConfigModalComponent } from './email-sender-config-modal/email-sender-config-modal.component';
import { CustomPaginatorComponent } from './custom-paginator/custom-paginator.component';

@NgModule({
  imports: [
    RouterModule.forChild(mfeEmailRoutes),
    FormsModule,
    CommonModule,
    MatIconModule,
    MatInputModule,
    NgSelectModule,
    MatButtonModule,
    MatDialogModule,
    HttpClientModule,
    MatFormFieldModule,
    MatExpansionModule,
    MatPaginatorModule,
    ReactiveFormsModule,
    BtnComponent,
    TableBeComponent,
    CardFlexComponent,
    TableFlexComponent,
    TitleFlexComponent,
    ButtonFlexComponent,
    ErrorsFlexComponent,
    TableSelectComponent,
    TableBeFlexComponent,
    CustomPaginatorComponent,
  ],
  declarations: [
    EmailTemplateComponent,
    EmailTemplateDetailComponent,
    EmailSenderConfigComponent,
    EmailSenderConfigModalComponent,
    EmailSenderConfigDetailComponent,
    EmailLogComponent,
    EmailLogDetailComponent,
  ],
})
export class MfeEmailModule {}
