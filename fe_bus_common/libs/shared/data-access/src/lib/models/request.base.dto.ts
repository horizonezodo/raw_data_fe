export interface HttpOptions {
  url?: string;
  path?: string;
  body?: any;
  headers?: any;
  params?: any;
  cacheMins?: number;
  isAuthentication?: boolean;
  isLoading?: boolean;
  reportProgress?: boolean;
  autoException?: boolean;
  responseType?: 'json' | 'arraybuffer' | 'blob' | 'text';
  observe?: 'body' | 'events' | 'response';
}

export interface PageableRequest {
  page?: number;
  size?: number;
  sort?: string[];
}

export interface PageableRequestK {
  pageNumber?: number;
  pageSize?: number;
  sort?: [];
  offset?: number;
  paged?: boolean;
  unpaged?: boolean;
}

export class SearchFilter {
  filter: string;
  pageable: PageableRequest;
}

export class SearchFilterK {
  filter: string;
  pageable: PageableRequestK;
}

export interface KeyValue {
  key: string;
  value: string;
}
