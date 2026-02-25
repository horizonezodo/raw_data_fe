import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { ButtonFlexComponent } from 'button-flex';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { TableFlexComponent } from 'table-flex';
import { ErrorsFlexComponent } from 'errors-flex';

import { reportGroupRoutes } from './lib.routes';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';

import { TitleFlexComponent } from 'title-flex';
import { BtnComponent } from 'btn';
import { ReportGroupComponent } from './report-group/report-group.component';
import { ReportDetailComponent } from './report-detail/report-detail.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { TableBeComponent } from 'table-be';
import { CustomPaginatorComponent } from 'custom-paginator';
import { TbBeComponent } from 'tb-be';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(reportGroupRoutes),
    HttpClientModule,
    ButtonFlexComponent,
    FormsModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatButtonModule,
    TableFlexComponent,
    ErrorsFlexComponent,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    MatIconModule,
    TitleFlexComponent,
    BtnComponent,
    MatPaginatorModule,
    TableBeComponent,
    CustomPaginatorComponent,
    TbBeComponent,
  ],
  declarations: [ReportDetailComponent, ReportGroupComponent],
})
export class ReportGroupModule {}
