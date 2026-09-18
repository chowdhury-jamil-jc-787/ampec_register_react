export const validators = {
  required(value) {
    return String(value ?? '').trim() ? '' : 'This field is required.';
  },
  email(value) {
    const text = String(value ?? '').trim();
    if (!text) return '';
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text) ? '' : 'Enter a valid email address.';
  },
  password(value, optional = false) {
    const text = String(value ?? '');
    if (!text && optional) return '';
    if (text.length < 12) return 'Password must contain at least 12 characters.';
    return '';
  },
};
