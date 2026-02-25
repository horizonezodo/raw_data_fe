export interface MenuTreeSelectNode {
  name: string;
  code: string;
  expanded?: boolean;
  children?: MenuTreeSelectNode[];
  uniqueKey: string; // Để tránh duplicate
}
export interface MenuTreeSelection {
  key: string;
  code: string;
  selectedChildCodes: string[];
  parentCode: string | null;
}
