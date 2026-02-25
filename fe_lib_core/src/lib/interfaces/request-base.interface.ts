export interface PageableRequest {
  page?: number;
  size?: number;
}

export interface SearchFilter {
  filter: string;
  pageable: PageableRequest;
}

export interface KeyValue {
  key: string;
  value: string;
}
