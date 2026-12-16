import { normalizeDui, calculateDuiCheckDigit } from './DUI.js';

const MUNICIPALITY_LIMITS = {
    '01': 12, '02': 13, '03': 16, '04': 33, '05': 22, '06': 19, '07': 16,
    '08': 22, '09': 9, '10': 13, '11': 23, '12': 20, '13': 26, '14': 18
};

function isMunicipalityCode(code) {
    if (code[0] === '9') return true;
    const limit = MUNICIPALITY_LIMITS[code.slice(0, 2)];
    const municipality = Number(code.slice(2));
    return limit !== undefined && municipality >= 1 && municipality <= limit;
}

function isDate(value) {
    const day = Number(value.slice(0, 2));
    const month = Number(value.slice(2, 4));
    const year = Number(value.slice(4));
    const today = new Date();
    // A two-digit year is ambiguous. Interpret later years as belonging to the prior century.
    const century = year > today.getFullYear() % 100 ? 1900 : 2000;
    const fullYear = century + year;
    const date = new Date(fullYear, month - 1, day);
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    return date.getFullYear() === fullYear
        && date.getMonth() === month - 1
        && date.getDate() === day
        && date <= startOfToday;
}

function formatNit(digits) {
    return digits.slice(0, 4) + '-' + digits.slice(4, 10) + '-'
        + digits.slice(10, 13) + '-' + digits.slice(13);
}

function nitDigits(value) {
    if (typeof value !== 'string') return null;
    const text = value.trim();
    if (!/^(?:\d{4}-\d{6}-\d{3}-\d|\d{14})$/.test(text)) return null;
    return text.replace(/-/g, '');
}

// Calculate the checksum for a 13-digit base. The series determines the weights.
export function calculateNitCheckDigit(base) {
    if (typeof base !== 'string') return null;
    const text = base.trim();
    if (!/^(?:\d{4}-\d{6}-\d{3}|\d{13})$/.test(text)) return null;

    const digits = text.replace(/-/g, '');
    const legacy = Number(digits.slice(10, 13)) <= 100;
    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
        const weight = legacy
            ? digits.length + 1 - i
            : 3 + 6 * Math.floor((i + 5) / 6) - (i + 1);
        sum += Number(digits[i]) * weight;
    }
    const remainder = sum % 11;
    return String(legacy ? remainder % 10 : remainder > 1 ? 11 - remainder : 0);
}

// Formatting is independent of checksum and registration status.
export function normalizeNit(document) {
    const dui = normalizeDui(document);
    if (dui) return dui;
    const digits = nitDigits(document);
    return digits ? formatNit(digits) : null;
}

export function inspectNit(document) {
    const normalized = normalizeNit(document);
    const result = { valid: false, kind: null, normalized, reason: 'INVALID_FORMAT', expectedCheckDigit: null };
    if (!normalized) return result;

    const dui = normalizeDui(normalized);
    if (dui) {
        result.kind = 'dui';
        result.expectedCheckDigit = calculateDuiCheckDigit(dui.slice(0, 8));
        result.valid = result.expectedCheckDigit === dui[9];
        result.reason = result.valid ? null : 'INVALID_CHECK_DIGIT';
        return result;
    }

    const digits = normalized.replace(/-/g, '');
    result.kind = 'nit';
    if (!isMunicipalityCode(digits.slice(0, 4))) {
        result.reason = 'INVALID_MUNICIPALITY';
        return result;
    }
    if (!isDate(digits.slice(4, 10))) {
        result.reason = 'INVALID_DATE';
        return result;
    }
    result.expectedCheckDigit = calculateNitCheckDigit(digits.slice(0, 13));
    result.valid = result.expectedCheckDigit === digits[13];
    result.reason = result.valid ? null : 'INVALID_CHECK_DIGIT';
    return result;
}

export function validateNIT(document) {
    return inspectNit(document).valid;
}

// Creates a checksum-valid test value from a 13-digit NIT base.
export function createNitFixture(base) {
    const digit = calculateNitCheckDigit(base);
    if (digit === null) return null;
    const digits = base.trim().replace(/-/g, '') + digit;
    const result = inspectNit(digits);
    return result.valid && result.kind === 'nit' ? result.normalized : null;
}
