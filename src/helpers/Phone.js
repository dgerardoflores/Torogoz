// SIGET, Plan de Numeración Nacional, sections 4.1.3–4.1.5.
function nationalNumber(value) {
    if (typeof value !== 'string') return null;
    let input = value.trim();
    const prefix = /^(?:\+503|00503)/.exec(input) ||
        (/^503/.test(input) && input.replace(/[^0-9]/g, '').length === 11 ? ['503'] : null);
    if (prefix) input = input.slice(prefix[0].length).replace(/^(?: +| *- *)/, '');
    // Accept common separators and balanced groups of digits only.
    if (!/^(?:\([0-9]+\)|[0-9]+)(?:(?: +| *- *)(?:\([0-9]+\)|[0-9]+))*$/.test(input)) return null;
    const digits = input.replace(/[ ()-]/g, '');
    return /^[0-9]{8}$/.test(digits) ? digits : null;
}

function phoneType(digits) {
    if (/^2[1-9][0-9]{6}$/.test(digits)) return 'fixed';
    if (/^[567][0-9]{7}$/.test(digits)) return 'mobile';
    return null;
}

export function inspectPhone(value) {
    const national = nationalNumber(value);
    const type = national && phoneType(national);
    if (!national || !type) {
        return { valid: false, type: null, national: null, e164: null,
            reason: national ? 'INVALID_PREFIX' : 'INVALID_FORMAT' };
    }
    return { valid: true, type, national, e164: '+503' + national, reason: null };
}

export function validatePhone(value) {
    return inspectPhone(value).valid;
}

export function getPhoneType(value) {
    return inspectPhone(value).type;
}

export function formatPhone(value, format = 'national') {
    const result = inspectPhone(value);
    if (!result.valid) return null;
    const first = result.national.slice(0, 4);
    const last = result.national.slice(4);
    if (format === 'national') return first + '-' + last;
    if (format === 'international') return '+503 ' + first + ' ' + last;
    if (format === 'e164') return result.e164;
    return null;
}
