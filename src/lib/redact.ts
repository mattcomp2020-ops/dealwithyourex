/**
 * Server-side safety net for anything a document scan (or a person correcting one) wants to store.
 * The AI is told the same rules, but these run on every value regardless, so a bad model answer
 * or a manipulated document can't put a full SSN, card number or policy number into the database.
 *
 * Rules (Operations Playbook, chapter 6): never extract SSNs or card numbers; mask policy numbers and VINs.
 * Pure functions with no imports, so they can be tested on their own (scripts/test-redact.mts).
 */

export type Redacted = { value: string; masked: boolean; withheld: string[] };

const SENSITIVE_LABEL = /\b(policy|vin|vehicle id|account|acct|member|subscriber|group|id number|identification|license|licence|routing|iban|claim)\b/i;
const NEVER_LABEL = /\b(ssn|social security|card number|credit card|debit card|cvv|cvc|security code|pin)\b/i;

/** Keeps the last 4 letters/digits: "ABC123456789" → "•••• 6789". */
export function maskTail(raw: string): string {
  const chars = raw.replace(/[^A-Za-z0-9]/g, "");
  if (chars.length <= 4) return "••••";
  return `•••• ${chars.slice(-4)}`;
}

function luhnValid(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

export function redactValue(label: string, rawValue: string): Redacted {
  const withheld = new Set<string>();
  let masked = false;
  let value = rawValue.trim().slice(0, 500);

  if (NEVER_LABEL.test(label)) {
    return { value: "[not stored]", masked: true, withheld: [/ssn|social/i.test(label) ? "ssn" : "payment_card_number"] };
  }

  // Social Security numbers: 123-45-6789, 123 45 6789 (and 9 bare digits when the label suggests it).
  value = value.replace(/\b\d{3}[- ]\d{2}[- ]\d{4}\b/g, () => {
    withheld.add("ssn");
    return "[SSN not stored]";
  });

  // Payment card numbers: 13–19 digits, optionally grouped, that pass the Luhn check.
  value = value.replace(/\b(?:\d[ -]?){12,18}\d\b/g, (m) => {
    const digits = m.replace(/\D/g, "");
    if (digits.length >= 13 && digits.length <= 19 && luhnValid(digits)) {
      withheld.add("payment_card_number");
      return "[card number not stored]";
    }
    return m;
  });

  // VINs: 17 characters, no I/O/Q.
  value = value.replace(/\b[A-HJ-NPR-Z0-9]{17}\b/gi, (m) => {
    if (!/\d/.test(m) || !/[A-Z]/i.test(m)) return m;
    masked = true;
    return maskTail(m);
  });

  if (SENSITIVE_LABEL.test(label)) {
    // The whole value is an identifier (policy number, account number...): keep only the last 4.
    if (/[0-9]/.test(value) && !value.includes("•")) {
      if (/^ssn$/i.test(label.trim())) withheld.add("ssn");
      value = maskTail(value);
      masked = true;
    }
  } else {
    // Any other long run of digits (9+) is treated as an account-style number.
    value = value.replace(/\b\d{9,}\b/g, (m) => {
      masked = true;
      return maskTail(m);
    });
  }

  return { value, masked: masked || value.includes("••••"), withheld: [...withheld] };
}
