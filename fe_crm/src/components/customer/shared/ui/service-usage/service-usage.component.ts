import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { DepositInfoComponent } from './deposit-info/deposit-info.component';
import { LoanInfoComponent } from './loan-info/loan-info.component';

export interface ServiceUsageData {
  serviceName: string;
  serviceCode: string;
  startDate: Date | string;
  endDate?: Date | string;
  status: string;
  description?: string;
}

@Component({
  selector: 'app-service-usage',
  imports: [CommonModule, MatExpansionModule, LoanInfoComponent, DepositInfoComponent],
  templateUrl: './service-usage.component.html',
})
export class ServiceUsageComponent {
  @Input() serviceUsages: ServiceUsageData[] = [];

  loanInfo: any;
  despositInfo: any;
}
