// El formato del NRC en DTE admite entre 2 y 8 dígitos.
export function compactNrc(document) {
    if (typeof document !== 'string') return null;
    const value = document.trim();
    if (/^[0-9]{2,8}$/.test(value)) return value;
    if (/^[0-9]{1,7}-[0-9]$/.test(value)) return value.replace('-', '');
    return null;
}

export function normalizeNrc(document) {
    const digits = compactNrc(document);
    return digits === null ? null : digits.slice(0, -1) + '-' + digits.slice(-1);
}

// Solo comprueba el formato. La inscripción y vigencia requieren consultar Hacienda.
export function validateNrcFormat(document) {
    return compactNrc(document) !== null;
}

export function inspectNrc(document) {
    const normalized = normalizeNrc(document);
    return {
        valid: normalized !== null,
        kind: normalized === null ? null : 'nrc',
        normalized,
        reason: normalized === null ? 'INVALID_FORMAT' : null,
        expectedCheckDigit: null
    };
}
