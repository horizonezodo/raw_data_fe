export interface Group {
  id?: string;
  name: string;
  path?: string;
  parentId?: string;
  subGroupCount?: number;
  subGroups?: [];
  parentName?: string;
  userCount?: number;
}
