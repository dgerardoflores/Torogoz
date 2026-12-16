// Calendar based on the private-sector Labor Code and special holiday decrees.
export const HOLIDAY_SOURCES = /* @__PURE__ */ Object.freeze({
    laborCode: 'https://www.asamblea.gob.sv/sites/default/files/documents/decretos/A740402C-BD65-41DF-894A-0B72A3106F35.pdf',
    mother: 'https://www.asamblea.gob.sv/leyes-y-decretos/view/2754',
    father: 'https://www.asamblea.gob.sv/leyes-y-decretos/view/1290',
    exceptional2022: 'https://www.diariooficial.gob.sv/seleccion/30911#page=15',
    consultedAt: '2026-12-16'
});

const fixed = [
    ['01-01', 'Año Nuevo', 'laborCode'],
    ['05-01', 'Día del Trabajo', 'laborCode'],
    ['05-10', 'Día de la Madre', 'mother'],
    ['06-17', 'Día del Padre', 'father'],
    ['08-06', 'Día de la Transfiguración del Señor', 'laborCode'],
    ['09-15', 'Día de la Independencia', 'laborCode'],
    ['11-02', 'Día de los Difuntos', 'laborCode'],
    ['12-25', 'Navidad', 'laborCode']
];

function pad(n) { return n < 10 ? '0' + n : String(n); }

// Gregorian Easter, Meeus/Jones/Butcher algorithm.
function easterSunday(year) {
    const a = year % 19, b = Math.floor(year / 100), c = year % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return Date.UTC(year, Math.floor(n / 31) - 1, n % 31 + 1);
}

function isoDate(time) {
    const d = new Date(time);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
}

function validDate(date) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const year = Number(date.slice(0, 4));
    if (year < 1583 || year > 4099) return false;
    const time = Date.UTC(year, Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10)));
    return isoDate(time) === date;
}

function record(date, name, type, locality, source) {
    return { date, name, type, scope: locality ? 'local' : 'national', locality: locality || null, source };
}

function checkOptions(options) {
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw new TypeError('Opciones inválidas');
    if (options.locality !== undefined && (typeof options.locality !== 'string' || !options.locality.trim()))
        throw new TypeError('Localidad inválida');
    if (options.additionalHolidays !== undefined) {
        if (!Array.isArray(options.additionalHolidays)) throw new TypeError('additionalHolidays debe ser una lista');
        for (const h of options.additionalHolidays) {
            if (!h || !validDate(h.date) || typeof h.name !== 'string' || !h.name.trim() ||
                typeof h.source !== 'string' || !h.source.trim() ||
                (h.type !== 'local' && h.type !== 'exceptional') ||
                (h.locality !== undefined && (typeof h.locality !== 'string' || !h.locality.trim())) ||
                (h.type === 'local' && !h.locality)) throw new TypeError('Asueto adicional inválido');
        }
    }
}

/** National private-sector holidays; local dates require an explicit locality. */
export function getHolidays(year, options = {}) {
    if (typeof year !== 'number' || !isFinite(year) || Math.floor(year) !== year || year < 1583 || year > 4099) throw new RangeError('Año fuera de rango (1583–4099)');
    checkOptions(options);
    const result = fixed.map(([day, name, source]) =>
        record(year + '-' + day, name, 'national', null, HOLIDAY_SOURCES[source]));
    const sunday = easterSunday(year);
    for (const [offset, name] of [[-3, 'Jueves Santo'], [-2, 'Viernes Santo'], [-1, 'Sábado Santo']]) {
        result.push(record(isoDate(sunday + offset * 86400000), name, 'national', null, HOLIDAY_SOURCES.laborCode));
    }
    // D.L. 613 granted paid leave to private-sector employees on these dates only.
    for (const date of ['2022-12-26', '2023-01-02']) {
        if (date.slice(0, 4) === String(year)) result.push(record(date,
            'Licencia extraordinaria de fin de año', 'exceptional', null, HOLIDAY_SOURCES.exceptional2022));
    }
    if (options.locality === 'san-salvador') {
        for (const day of ['03', '05']) result.push(record(year + '-08-' + day,
            'Fiestas de San Salvador', 'local', 'san-salvador', HOLIDAY_SOURCES.laborCode));
    }
    for (const h of options.additionalHolidays || []) {
        if (Number(h.date.slice(0, 4)) === year && (!h.locality || h.locality === options.locality))
            result.push(record(h.date, h.name, h.type, h.locality, h.source));
    }
    return result.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
}

export function isHoliday(date, options = {}) {
    if (!validDate(date)) return false;
    return getHolidays(Number(date.slice(0, 4)), options).some(h => h.date === date);
}
