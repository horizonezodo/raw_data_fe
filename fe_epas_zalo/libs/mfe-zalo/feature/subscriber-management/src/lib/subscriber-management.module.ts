import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { subscriberManagementRoutes } from './subscriber-management.routes';
import { TitleFlexComponent } from 'title-flex';
import { ButtonFlexComponent } from 'button-flex';
import { MatInputModule } from '@angular/material/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { CardFlexComponent } from 'card-flex';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { TableBeFlexComponent } from 'table-be-flex';
import { SubscriberDetailComponent } from './subscriber/subscriber-detail/subscriber-detail.component';
import { MatDialogModule } from '@angular/material/dialog';
import { ErrorsFlexComponent } from 'errors-flex';
import { HttpClientModule } from '@angular/common/http';
import { SubscriberComponent } from './subscriber/subscriber.component';
import { BtnComponent } from 'btn';
import { ZOAComponent } from './ZOA/ZOA.component';
import { ZOADetailComponent } from './ZOA/ZOA-detail/ZOA-detail.component';
import { ZOAReturnComponent } from './ZOA/ZOA-return/ZOA-return.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ZaloAppComponent } from './zalo-app/zalo-app.component';
import { ZaloAppDetailComponent } from './zalo-app/zalo-app-detail/zalo-app-detail.component';
import { MatPaginatorModule } from '@angular/material/paginator';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(subscriberManagementRoutes),
    TitleFlexComponent,
    HttpClientModule,
    ButtonFlexComponent,
    MatInputModule,
    ReactiveFormsModule,
    MatExpansionModule,
    MatIconModule,
    CardFlexComponent,
    MatSelectModule,
    MatDatepickerModule,
    TableBeFlexComponent,
    MatDialogModule,
    ErrorsFlexComponent,
    FormsModule,
    BtnComponent,
    NgSelectModule,
    MatPaginatorModule,
  ],
  declarations: [
    SubscriberDetailComponent,
    SubscriberComponent,
    ZOAComponent,
    ZOADetailComponent,
    ZOAReturnComponent,
    ZaloAppComponent,
    ZaloAppDetailComponent,
  ],
})
export class SubscriberManagementModule {}
