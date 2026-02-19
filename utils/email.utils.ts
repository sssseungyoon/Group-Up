export function extractUniversityFromEmail(email: string): string {
  const domain = email.split('@')[1];
  if (!domain) return '';
  // Remove common TLDs and 'edu' suffix
  const parts = domain.split('.');
  // e.g. "student.university.edu" → "university"
  if (parts.length >= 3) {
    return parts[parts.length - 2];
  }
  return parts[0];
}

export function isEduEmail(email: string): boolean {
  return email.toLowerCase().endsWith('.edu');
}
