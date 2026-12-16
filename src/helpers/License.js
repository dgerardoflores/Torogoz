import { inspectNit } from './NIT.js';

// SERTRACEN indica que el NIT homologado se sustituye por el DUI.
// La consulta de vigencia requiere el número de control y acceso al portal.
export function inspectLicense(document) {
    const result = inspectNit(document);
    return {
        valid: result.valid,
        kind: result.kind,
        normalized: result.normalized,
        reason: result.reason,
        expectedCheckDigit: result.expectedCheckDigit
    };
}

export function normalizeLicense(document) {
    return inspectNit(document).normalized;
}

export function validateLicense(document) {
    return inspectLicense(document).valid;
}

// El portal solicita el número de control sin ceros iniciales.
export function normalizeLicenseControl(value) {
    if (typeof value !== 'string') return null;
    const digits = value.trim();
    if (!/^[0-9]+$/.test(digits)) return null;
    return digits.replace(/^0+(?=[0-9])/, '');
}
