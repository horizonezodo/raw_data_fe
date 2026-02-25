import { AuditDto } from "../interfaces/task-audit.interface";

export type FieldNameMap = Record<string, string>;

/**
 * Map field path to a function that resolves a code value to its display name.
 * Example: { "basicInfo.customerType": (code) => code === "CM007.001" ? "Cá nhân" : "Tổ chức" }
 */
export type ValueResolverMap = Record<string, (value: any) => string>;

/**
 * Build flat fieldNameMap from nested structure for auditing
 * @param nestedFieldNames - Nested object with field names. Use _arrayName: 'Label' for arrays.
 * @returns Flat FieldNameMap with group.field and group[].field patterns
 */
export function buildFieldNameMap(nestedFieldNames: any): FieldNameMap {
  const flatMap: FieldNameMap = {};

  Object.entries(nestedFieldNames).forEach(
    ([groupName, fields]: [string, any]) => {
      // If it's a primitive string (simple field, not a group), just add it
      if (typeof fields === "string") {
        flatMap[groupName] = fields;
        return;
      }

      const isArray = !!fields._arrayName;

      Object.entries(fields).forEach(([fieldKey, fieldValue]) => {
        if (fieldKey === "_arrayName") {
          // Array parent name: "addressInfo" -> "Danh sách địa chỉ"
          flatMap[groupName] = fieldValue as string;
        } else {
          // Regular fields: "basicInfo.customerName" -> "Tên khách hàng"
          flatMap[`${groupName}.${fieldKey}`] = fieldValue as string;

          // Array fields pattern: "addressInfo[].provinceCode" -> "Mã tỉnh/thành phố"
          if (isArray) {
            flatMap[`${groupName}[].${fieldKey}`] = fieldValue as string;
          }
        }
      });
    },
  );

  return flatMap;
}

/**
 * Build task adjustment data by comparing oldData and newData
 * @param oldData - Raw object (nested structure) representing old state
 * @param newData - Raw object (nested structure) representing new state
 * @param fieldNameMap - Map field path to display name. Example: { "basicInfo.customerName": "Tên khách hàng" }
 * @returns Array of TaskAdjustData showing differences between old and new data
 */
export function buildTaskAdjustData(
  oldData: any,
  newData: any,
  fieldNameMap: FieldNameMap = {},
  valueResolverMap: ValueResolverMap = {},
): AuditDto[] {
  const dataTable: AuditDto[] = [];

  // Flatten both objects
  const oldFlat = flattenObject(oldData, fieldNameMap);
  const newFlat = flattenObject(newData, fieldNameMap);

  // Get all keys
  const allKeys = new Set([...Object.keys(oldFlat), ...Object.keys(newFlat)]);

  // Compare each key
  allKeys.forEach((key) => {
    const oldValue = normalizeValue(oldFlat[key]);
    const newValue = normalizeValue(newFlat[key]);

    // Only show if different
    const isDifferent =
      typeof oldValue === "object" || typeof newValue === "object"
        ? JSON.stringify(oldValue) !== JSON.stringify(newValue)
        : oldValue !== newValue;

    if (isDifferent) {
      // Extract the parent key for arrays: relations[0] -> relations
      const parentKeyMatch = key.match(/^(.+)\[\d+\]$/);
      const parentKey = parentKeyMatch ? parentKeyMatch[1] : "";

      dataTable.push({
        fieldName: getFieldDisplayName(key, fieldNameMap),
        fieldCode: key,
        oldValue: oldValue,
        newValue: newValue,
        oldDisplayValue:
          typeof oldValue === "object"
            ? getObjectDisplayString(
                oldValue,
                parentKey,
                fieldNameMap,
                valueResolverMap,
              )
            : resolveDisplayValue(key, oldValue, valueResolverMap),
        newDisplayValue:
          typeof newValue === "object"
            ? getObjectDisplayString(
                newValue,
                parentKey,
                fieldNameMap,
                valueResolverMap,
              )
            : resolveDisplayValue(key, newValue, valueResolverMap),
      });
    }
  });

  return dataTable;
}

/**
 * Convert object to display string "Field: Value\n Field2: Value2"
 */
function getObjectDisplayString(
  item: any,
  parentKey: string,
  fieldNameMap: FieldNameMap,
  valueResolverMap: ValueResolverMap = {},
): string {
  if (!item || typeof item !== "object") return String(item || "");

  const flatItem = flattenObject(item, fieldNameMap, "");
  return Object.keys(flatItem)
    .map((fieldKey) => {
      // Try arrayName[].fieldKey pattern first (e.g., "relations[].relatedCustomerName")
      const arrayFieldPattern = parentKey ? `${parentKey}[].${fieldKey}` : "";
      const displayName =
        (arrayFieldPattern ? fieldNameMap[arrayFieldPattern] : null) ||
        fieldNameMap[fieldKey] ||
        fieldKey;
      // Resolve value using resolver map
      const rawValue = flatItem[fieldKey];
      const resolverKey = arrayFieldPattern || `${parentKey}.${fieldKey}`;
      const resolvedValue = resolveDisplayValue(
        resolverKey,
        rawValue,
        valueResolverMap,
      );
      return `${displayName}: ${resolvedValue ?? ""}`;
    })
    .join("\n ");
}

/**
 * Flatten nested object into flat key-value pairs
 * Example: { a: { b: 1 } } => { "a.b": 1 }
 * Arrays: { a: [{b: 1, c: 2}, {b: 3, c: 4}] } => { "a[0]": {b: 1, c: 2}, "a[1]": {b: 3, c: 4} }
 */
function flattenObject(
  obj: any,
  fieldNameMap: FieldNameMap,
  prefix = "",
): Record<string, any> {
  const result: Record<string, any> = {};

  if (!obj || typeof obj !== "object") {
    return result;
  }

  Object.keys(obj).forEach((key) => {
    const value = obj[key];
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (value === null || value === undefined) {
      result[newKey] = value;
    } else if (Array.isArray(value)) {
      // Handle arrays - each element is a separate key
      if (value.length === 0) {
        result[newKey] = "";
      } else {
        // Process each element in array
        value.forEach((item, index) => {
          const arrayKey = `${newKey}[${index}]`;

          if (item === null || item === undefined) {
            result[arrayKey] = "";
          } else if (typeof item === "object" && !Array.isArray(item)) {
            // Keep object as is for raw data
            result[arrayKey] = item;
          } else {
            // Primitive value in array
            result[arrayKey] = item;
          }
        });
      }
    } else if (typeof value === "object") {
      // Nested object
      Object.assign(result, flattenObject(value, fieldNameMap, newKey));
    } else {
      // Primitive value
      result[newKey] = value;
    }
  });

  return result;
}

/**
 * Normalize value to string for comparison
 */
function normalizeValue(value: any): any {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  return value;
}

/**
 * Resolve a value to its display name using the valueResolverMap.
 * Falls back to the raw value if no resolver is found.
 */
function resolveDisplayValue(
  fieldPath: string,
  value: any,
  valueResolverMap: ValueResolverMap,
): any {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  // Try exact field path first (e.g., "basicInfo.customerType")
  if (valueResolverMap[fieldPath]) {
    return valueResolverMap[fieldPath](value) || value;
  }

  // Try just the field name (last segment after dot)
  const fieldName = fieldPath.includes(".")
    ? fieldPath.split(".").pop()!
    : fieldPath;
  if (fieldName !== fieldPath && valueResolverMap[fieldName]) {
    return valueResolverMap[fieldName](value) || value;
  }

  return normalizeValue(value);
}

/**
 * Get field display name from fieldNameMap
 * Handle array index: "addressInfo[0]" -> "Danh sách địa chỉ [1]"
 */
function getFieldDisplayName(
  fieldPath: string,
  fieldNameMap: FieldNameMap,
): string {
  // Check if this is an array element: "arrayName[0]", "arrayName[1]", etc.
  const arrayMatch = fieldPath.match(/^(.+)\[(\d+)\]$/);

  if (arrayMatch) {
    const arrayName = arrayMatch[1]; // e.g., "addressInfo"
    const index = parseInt(arrayMatch[2], 10); // e.g., 0
    const displayName = fieldNameMap[arrayName] || arrayName;

    // Return with 1-based index: "Danh sách địa chỉ [1]"
    return `${displayName} [${index + 1}]`;
  }

  // Normal field
  return fieldNameMap[fieldPath] || fieldPath;
}
