/**
 * Utility functions for handling DTOs and Data structures
 */

/**
 * Clean a DTO by removing empty strings, nulls, and undefined values.
 * Optional: exclude specific keys from being removed even if empty.
 */
export function cleanDto(obj: any, excludeKeys: string[] = []): any {
  if (!obj || typeof obj !== "object") return obj;

  const result: any = {};
  Object.keys(obj).forEach((key) => {
    const value = obj[key];
    const shouldKeep =
      excludeKeys.includes(key) ||
      (value !== "" && value !== null && value !== undefined);

    if (shouldKeep) {
      result[key] = value;
    }
  });

  return Object.keys(result).length > 0 ? result : undefined;
}

/**
 * Remove properties that are null or undefined from an object.
 */
export function removeEmptyProperties(obj: any): any {
  if (!obj || typeof obj !== "object") return obj;

  const result: any = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined && obj[key] !== null) {
      result[key] = obj[key];
    }
  });
  return result;
}

/**
 * Format date to yyyy-MM-dd string (Local date)
 */
export function formatDateToISOString(date: any): string {
  if (!date) return "";

  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }

  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return "";

  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Convert boolean to number (0 or 1)
 */
export function booleanToNumber(value: any): any {
  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }
  return value;
}
