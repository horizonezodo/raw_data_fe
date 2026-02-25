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

import { MatPaginatorModule } from '@angular/material/paginator';
import { BtnComponent } from 'btn';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { TbBeComponent } from 'tb-be';

import { CustomTbBeComponent } from 'custom-tb-be';
import { scoringTypeRoutes } from './lib.router';
import { ScoringTypeComponent } from './scoring-type/scoring-type.component';
import { ScoringTypeDetailComponent } from './scoring-type/scoring-type-detail/scoring-type-detail.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(scoringTypeRoutes),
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
    BtnComponent,
    MatCheckboxModule,

    TbBeComponent,
    CustomTbBeComponent,
  ],
  declarations: [
    ScoringTypeComponent,
    ScoringTypeDetailComponent
  ],
  exports: [],
})
export class ScoringTypeModule {}
