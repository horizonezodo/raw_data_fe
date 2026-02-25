import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';

import { CardFlexComponent } from 'card-flex';
import { TitleFlexComponent } from 'title-flex';
import { ButtonFlexComponent } from 'button-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { TableBeFlexComponent } from 'table-be-flex';

import { BtnComponent } from 'btn';
import { MessageRoutes } from './lib.routes';

import { MessageComponent } from './message/message.component';
import { DataMiningComponent } from './data-mining/data-mining.component';

@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    HttpClientModule,
    MatIconModule,
    MatInputModule,
    MatDialogModule,
    MatSelectModule,
    MatCheckboxModule,
    MatExpansionModule,
    MatDatepickerModule,
    NgSelectModule,
    ReactiveFormsModule,
    RouterModule.forChild(MessageRoutes),

    CardFlexComponent,
    TitleFlexComponent,
    ErrorsFlexComponent,
    BtnComponent,
    ButtonFlexComponent,
    TableBeFlexComponent,
  ],
  declarations: [MessageComponent, DataMiningComponent],
})
export class MessageModule {}
