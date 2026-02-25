import { ProcessFileDto } from '@epas/core';
import { CustomerProfileDto } from './customer-register.interface';

export interface CustRelnDetailDto {
  customerCode?: string;
  customerName?: string;
  mobileNumber?: string;
  identificationId?: string;
  address?: string;
}

export interface CustomerInfoDto {
  profile?: CustomerProfileDto;
  files?: ProcessFileDto[];
  histories?: TransactionHistory[];
}

export interface TransactionHistory {
  txnDate: string;
  createdBy: string;
  processTypeName: string;
  txnContent: string;
}
