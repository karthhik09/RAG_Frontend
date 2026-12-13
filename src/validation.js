export function getEmailError(value) {
  const normalizedEmail = value.trim();
  if (!normalizedEmail) return 'Email is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

