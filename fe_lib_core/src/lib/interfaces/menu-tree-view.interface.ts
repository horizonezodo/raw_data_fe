export type MenuTreeViewNode<TExtra extends Record<string, unknown> = Record<string, unknown>> = {
  key: string;
  name: string;
  expanded?: boolean;
  selected?: boolean;
  children?: MenuTreeViewNode<TExtra>[];
} & TExtra;
