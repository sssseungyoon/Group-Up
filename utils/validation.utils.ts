export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPassword(password: string): string | null {
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
}

export function isValidName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return 'Name is required';
  }
  if (trimmed.length > 50) {
    return 'Name must be 50 characters or less';
  }
  return null;
}

export function isValidGroupName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return 'Group name is required';
  }
  if (trimmed.length > 30) {
    return 'Group name must be 30 characters or less';
  }
  return null;
}
