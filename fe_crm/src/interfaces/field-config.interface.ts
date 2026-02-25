export interface FieldConfig {
  /** Tên hiển thị của field */
  label: string;

  /** Custom formatter function (optional) - để custom cách hiển thị value */
  formatter?: (value: any) => string;
}

export type FieldConfigMap = Record<string, FieldConfig>;

/** Flat data với chỉ primitive types - dễ so sánh và reuse */
export type FlatData = Record<string, string | number | boolean>;
