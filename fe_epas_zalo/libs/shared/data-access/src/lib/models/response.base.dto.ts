export interface Results<T> {
  totalCount: number;
  items: T;
}

export interface HttpResponses<T> {
  result: Results<T>;
  targetUrl: string | null;
  success: boolean;
  error: Errors;
  unAuthorizedRequest: boolean;
  __abp: boolean;
}

export interface Errors {
    code?: string | number;
    message?: string;
    details?: any;
    validationErrors?: any;
}


export interface HttpResponse<T> {
  result: T;
  targetUrl: string | null;
  success: boolean;
  error: Errors;
  unAuthorizedRequest: boolean;
  __abp: boolean;
}

export interface ResponseData<T> {
  status: number;
  message: string;
  data: T
}

export interface PageResponse<T> {
  content: T;
  pageNumber: number;
  pageSize: number;
  totalElements: number
}

