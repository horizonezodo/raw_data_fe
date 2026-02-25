export interface TreeNode<
  T extends {
    name: string;
    expanded?: boolean;
    selected?: boolean;
  } = TreeNode<any>
> {
  name: string;
  expanded?: boolean;
  selected?: boolean;
  children?: T[];
}
