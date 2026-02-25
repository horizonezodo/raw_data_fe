import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { MatInputModule } from '@angular/material/input';
import { CommonModule, DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';

import { TreeFlexComponent } from 'tree-flex';
import { CardFlexComponent } from 'card-flex';
import { TitleFlexComponent } from 'title-flex';
import { TableFlexComponent } from 'table-flex';
import { ButtonFlexComponent } from 'button-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { TableBeFlexComponent } from 'table-be-flex';

import { reportExtractionRoutes } from './lib.routes';
import { ReportExtractionComponent } from './report-extraction/report-extraction.component';
import { ReportExtractionDetailComponent } from './report-extraction-detail/report-extraction-detail.component';
import { DynamicFormComponent } from './dynamic-form/dynamic-form.component';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { SafePipe } from './pipes/safe.pipe';
import { LayoutSidebarDynamicComponent } from 'layout-sidebar-dynamic';
import { TreeDynamicComponent } from 'tree-dynamic';

@NgModule({
  imports: [
    SafePipe,
    DatePipe,
    FormsModule,
    CommonModule,
    MatIconModule,
    MatInputModule,
    MatDialogModule,
    MatSelectModule,
    MatButtonModule,
    MatDividerModule,
    HttpClientModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatExpansionModule,
    MatDatepickerModule,
    MatNativeDateModule,
    ReactiveFormsModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    MatRadioModule,
    RouterModule.forChild(reportExtractionRoutes),
    TreeFlexComponent,
    CardFlexComponent,
    TableFlexComponent,
    TitleFlexComponent,
    ErrorsFlexComponent,
    ButtonFlexComponent,
    TableBeFlexComponent,
    LayoutSidebarDynamicComponent,
    TreeDynamicComponent
  ],
  declarations: [
    DynamicFormComponent,
    ReportExtractionComponent,
    ReportExtractionDetailComponent,
  ],
})
export class ReportExtractionModule {}
