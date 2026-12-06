export interface PhoneValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

/**
 * Validate and normalize an Ethiopian (09/07 + 8 digits) or international (+country code) phone number.
 * Local Ethiopian numbers (e.g. 0911121314) are normalized to +251911121314.
 */
export function validateInternationalPhone(raw: string): PhoneValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      error: 'Phone number is required.',
    };
  }

  if (!/^[0-9+\-\s()]+$/.test(trimmed)) {
    return {
      valid: false,
      normalized: '',
      error: 'Phone number may only contain digits, spaces, +, -, and parentheses.',
    };
  }

  let normalized = trimmed.replace(/[\s\-()]+/g, '');

  // Support Ethiopian local mobile format: 09xxxxxxxx or 07xxxxxxxx -> +251...
  if (/^0[79]\d{8}$/.test(normalized)) {
    normalized = `+251${normalized.slice(1)}`;
  }

  if (!/^\+[1-9]/.test(normalized)) {
    return {
      valid: false,
      normalized: '',
      error: 'Enter an Ethiopian number (e.g. 0911121314) or include a country code (e.g. +251 911 121 314).',
    };
  }

  if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
    return {
      valid: false,
      normalized: '',
      error: 'Enter a valid Ethiopian number (e.g. 0911121314) or international number (8-15 digits).',
    };
  }

  return {
    valid: true,
    normalized,
  };
}
