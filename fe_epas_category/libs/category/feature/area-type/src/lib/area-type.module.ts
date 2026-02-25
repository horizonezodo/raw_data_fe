import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { ButtonFlexComponent } from 'button-flex';
import { CardFlexComponent } from 'card-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { TitleFlexComponent } from 'title-flex';
import { AreaTypeComponent } from './area-type/area-type.component';
import { areaTypeRoutes } from './lib.routes';
import { AreaTypeDetailComponent } from './area-type/area-type-detail/area-type-detail.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { CustomPaginatorComponent } from 'custom-paginator';
import { BtnComponent } from 'btn';
import {CustomButtonFlexComponent} from 'custom-button-flex'
import {TbBeComponent} from 'tb-be';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(areaTypeRoutes),
    MatToolbarModule,
    MatDatepickerModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatOptionModule,
    MatRadioModule,
    MatSelectModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatCardModule,
    ButtonFlexComponent,
    CardFlexComponent,
    ErrorsFlexComponent,
    TitleFlexComponent,
    MatPaginatorModule,
    CustomPaginatorComponent,
    BtnComponent,
    CustomButtonFlexComponent,
    TbBeComponent
],
  declarations: [AreaTypeComponent, AreaTypeDetailComponent],
  exports: [],
})
export class AreaTypeModule {}
