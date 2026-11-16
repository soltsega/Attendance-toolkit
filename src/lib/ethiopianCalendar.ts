// Ethiopian Calendar & Date Utilities

export const ETHIOPIAN_MONTHS = [
  'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት',
  'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ'
];

export const AMHARIC_DAYS = [
  'እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'
];

/**
 * Returns formatted Amharic date string from a Date or ISO string
 */
export function formatAmharicDate(dateInput: Date | string = new Date()): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return '';
  
  // Approximate Ethiopian Year conversion (Sept 11 transition)
  const gYear = d.getFullYear();
  const gMonth = d.getMonth() + 1; // 1-12
  const gDay = d.getDate();

  // Simple Ethiopic calendar offset estimation for display
  let ethYear = gYear - 8;
  if (gMonth > 9 || (gMonth === 9 && gDay >= 11)) {
    ethYear = gYear - 7;
  }

  const dayOfWeek = AMHARIC_DAYS[d.getDay()];
  const formattedGregorian = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return `${dayOfWeek} (${formattedGregorian})`;
}

/**
 * Formats time in Amharic 12-hour style
 */
export function formatAmharicTime(timeStr: string): string {
  if (!timeStr) return '';
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  const ampm = hours >= 12 ? 'ከሰዓት' : 'ከጠዋቱ';
  
  if (hours > 12) hours -= 12;
  if (hours === 0) hours = 12;

  return `${ampm} ${hours}:${minutes}`;
}

/**
 * Get current time string in HH:MM:SS
 */
export function getCurrentTimeString(): string {
  const now = new Date();
  return now.toTimeString().split(' ')[0];
}

/**
 * Get today's ISO date string YYYY-MM-DD
 */
export function getTodayDateString(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

