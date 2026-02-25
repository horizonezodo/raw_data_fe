/**
 * Chuyển đổi mảng settings thành một object với các key được ánh xạ.
 * @param settings Mảng settings bao gồm `settingCode` và `settingValue`.
 * @param settingMap Object ánh xạ mã setting (`settingCode`) sang tên các trường (field name).
 * @returns Object với các key là tên trường và giá trị là giá trị tương ứng.
 */

export function convertToFormData(
  settings: { settingCode: string; settingValue: string }[],
  settingMap: Record<string, string>
): Record<string, string> {
  return settings.reduce((result, setting) => {
    const fieldName = settingMap[setting.settingCode];
    if (fieldName) {
      result[fieldName] = setting.settingValue;
    }
    return result;
  }, {} as Record<string, string>);
}

/**
 * Chuyển đổi object dữ liệu form thành mảng settings.
 * @param data Object với các key là tên trường (field name) và giá trị là giá trị tương ứng.
 * @param settingMap Object ánh xạ mã setting (`settingCode`) sang tên các trường (field name).
 * @returns Mảng settings bao gồm `settingCode` và `settingValue`.
 */
export function convertToSettings(
  data: Record<string, string>,
  settingMap: Record<string, string>
): { settingCode: string; settingValue: string }[] {
  const reverseMap = Object.entries(settingMap).reduce((acc, [code, field]) => {
    acc[field] = code;
    return acc;
  }, {} as Record<string, string>);

  const result: { settingCode: string; settingValue: string }[] = [];
  for (const [key, value] of Object.entries(data)) {
    const settingCode = reverseMap[key];
    if (settingCode && value !== undefined && value !== null) {
      result.push({ settingCode, settingValue: value });
    }
  }
  return result;
}
