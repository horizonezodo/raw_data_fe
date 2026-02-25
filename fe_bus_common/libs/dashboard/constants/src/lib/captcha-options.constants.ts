export const CAPTCHA_OPTIONS = {
  DATA_TYPE: [
    { label: 'Kiểu số', value: 'Numberic' },
    { label: 'Kiểu chữ', value: 'Alpha' },
    { label: 'Kiểu chữ và kiểu số', value: 'Mix' },
  ],
  CASE_SENSITIVE: [
    { label: 'Chữ in thường', value: 'Lowercase' },
    { label: 'Chữ in hoa', value: 'Uppercase' },
    { label: 'Cả chữ in thường và in hoa', value: 'Mix' },
  ],
  IS_APPLY: [
    { label: 'Có', value: 'True' },
    { label: 'Không', value: 'Fail' },
  ],
};

export const CAPTCHA_DEFAULT = {
  LENGTH: 4,
  DATA_TYPE: 'Numberic',
  CASE_SENSITIVE: 'Mix',
  IS_APPLY: 'True',
};

export const CAPTCHA_COMPARISON = {
  UPPERCASE: 'Uppercase',
  LOWERCASE: 'Lowercase',
  MIX: 'Mix',
  NUMBERIC: 'Numberic',
  ALPHA: 'Alpha',
  MIX_DATA: 'Mix',
  IS_APPLY_TRUE: 'True',
  IS_APPLY_FALSE: 'Fail',
};
