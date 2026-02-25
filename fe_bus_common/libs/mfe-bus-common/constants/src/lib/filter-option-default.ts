import { OptionTfd } from 'title-filter-date';

const currentDate = new Date();
const currentDateOption: OptionTfd = {
  value: currentDate.toISOString().split('T')[0], // Ngày hiện tại
  label: 'Ngày hiện tại',
};

// Tính toán các giá trị ngày khác
const calculateDate = (offsetDays: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays); // Lùi lại số ngày
  return date.toISOString().split('T')[0];
};

const calculateMonthStart = (): string => {
  const date = new Date();
  date.setDate(1); // Đặt ngày đầu tháng
  return date.toISOString().split('T')[0];
};

const calculateYearStart = (): string => {
  const date = new Date();
  date.setMonth(0); // Tháng 0 = Tháng 1
  date.setDate(1); // Ngày đầu năm
  return date.toISOString().split('T')[0];
};

export const filterOptionsDefault: OptionTfd[] = [
  currentDateOption,
  { value: calculateDate(7), label: '7 ngày gần nhất' }, // Lùi 7 ngày
  { value: calculateMonthStart(), label: 'Từ đầu tháng hiện tại' }, // Đầu tháng hiện tại
  { value: calculateYearStart(), label: 'Từ ngày 01/01 năm hiện tại' }, // Đầu năm hiện tại
];
