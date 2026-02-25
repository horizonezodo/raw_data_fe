import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { mfeTemplateFileRoutes } from './lib.routes';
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
import { ManagementTempalteFileComponent } from './management-tempalte-file/management-tempalte-file.component';
import { TempalteFileDetailComponent } from './management-tempalte-file/tempalte-file-detail/tempalte-file-detail.component';
import { TitleFlexComponent } from 'title-flex';
import { BtnComponent } from 'btn';
import { TbBeComponent } from 'tb-be';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(mfeTemplateFileRoutes),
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
    TitleFlexComponent,
    BtnComponent,
    TbBeComponent,
  ],
  declarations: [ManagementTempalteFileComponent, TempalteFileDetailComponent],
})
export class MfeTempalteFileModule {}
