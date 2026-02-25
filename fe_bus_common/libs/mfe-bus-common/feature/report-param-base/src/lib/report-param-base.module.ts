import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { ButtonFlexComponent } from 'button-flex';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CardFlexComponent } from 'card-flex';
import { TableFlexComponent } from 'table-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { TableBeFlexComponent } from 'table-be-flex';
import { TitleFlexComponent } from 'title-flex';
import { BtnComponent } from 'btn';
import { reportParamBaseRoutes } from './lib.routes';
import { ManageParamBaseComponent } from './manage-param-base/manage-param-base.component';
import { ParamBaseDetailComponent } from './param-base-detail/param-base-detail.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { TableBeComponent } from 'table-be';
import { TbBeComponent } from 'tb-be';
import { TbFeComponent } from 'tb-fe';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(reportParamBaseRoutes),
    HttpClientModule,
    ButtonFlexComponent,
    FormsModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatButtonModule,
    CardFlexComponent,
    TableFlexComponent,
    ErrorsFlexComponent,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    MatIconModule,
    TableBeFlexComponent,
    TitleFlexComponent,
    BtnComponent,
    MatPaginatorModule,
    TableBeComponent,
    TbBeComponent,
    TbFeComponent,
  ],
  declarations: [ManageParamBaseComponent, ParamBaseDetailComponent],
})
export class ReportParamBaseModule {}
