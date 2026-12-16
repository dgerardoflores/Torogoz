// Accept the compact and standard hyphenated forms, preserving leading zeroes.
export function normalizeDui(document) {
    if (typeof document !== 'string') return null;
    const value = document.trim();

    if (/^\d{8}-\d$/.test(value)) return value;
    if (/^\d{9}$/.test(value)) return value.slice(0, 8) + '-' + value.slice(8);
    return null;
}

// The eight base digits are weighted from 9 down to 2.
export function calculateDuiCheckDigit(base) {
    if (typeof base !== 'string') return null;
    const digits = base.trim();
    if (!/^\d{8}$/.test(digits)) return null;

    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
        sum += (9 - i) * Number(digits[i]);
    }
    return String((10 - sum % 10) % 10);
}

export function validateDUI(document) {
    const normalized = normalizeDui(document);
    if (!normalized) return false;

    return calculateDuiCheckDigit(normalized.slice(0, 8)) === normalized[9];
}
