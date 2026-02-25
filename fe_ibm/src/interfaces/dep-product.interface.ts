import {DepProductDtlModel} from '@/interfaces/dep-product-dtl.interface';

export interface DepProductModel {
    id: string;
    orgCode: string;
    currencyCode: string;
    ibmDepProductCode: string;
    ibmDepProductName: string;
    ibmDepProductTypeCode: string;
    interestPaymentMethod: string;
    accClassCode: string;
    accStructureCode: string;
    termValue: number;
    termUnit: string;
    interestRateCode: string;
    earlyInterestCode: string;
    effectiveDate: string;
    expiryDate: string;
    description: string;

    ibmDepProductTypeName: string;
    interestPaymentMethodName: string;
    interestRateTypeName: string;
    cfgDepProductDtls: DepProductDtlModel[];
}

