import {
    Torogoz, TypeDocuments,
    type Department, type Municipality, type District,
    type LegacyMunicipality, type DocumentType, type DocumentValidationInput
} from 'torogoz';

const departments: Department[] = Torogoz.getDepartments();
const municipalities: Municipality[] = Torogoz.getCurrentMunicipalities(departments[0].id);
const districts: District[] = Torogoz.getDistricts(municipalities[0].id);
const district: District | null = Torogoz.getDistrict(districts[0].id);
const legacy: LegacyMunicipality[] = Torogoz.getLegacyMunicipalities('06');
const type: DocumentType = TypeDocuments.DUI;
const input: DocumentValidationInput = { typeDocument: type, document: '00000000-0' };
const valid: boolean = Torogoz.validateDocument(input);

// @ts-expect-error Document types are limited to DUI and NIT.
Torogoz.validateDocument({ typeDocument: 'OTHER', document: '123' });
// @ts-expect-error IDs are strings to preserve leading zeroes.
Torogoz.getCurrentMunicipalities(6);
// @ts-expect-error A district lookup can return null.
const requiredDistrict: District = Torogoz.getDistrict('unknown');
void [district, legacy, valid, requiredDistrict];
const normalized: string | null = Torogoz.normalizeDui('000162975');
const checkDigit: string | null = Torogoz.calculateDuiCheckDigit('00016297');
// @ts-expect-error Numeric input would lose leading zeroes.
Torogoz.calculateDuiCheckDigit(16297);
void [normalized, checkDigit];
import type { NitInspection, NitValidationReason } from 'torogoz';
const inspection: NitInspection = Torogoz.inspectNit('06140507071048');
const reason: NitValidationReason | null = inspection.reason;
const nit: string | null = Torogoz.normalizeNit('06140507071048');
const nitDigit: string | null = Torogoz.calculateNitCheckDigit('0614050707104');
void [reason, nit, nitDigit];
const nrcType: DocumentType = TypeDocuments.NRC;
const nrcFormat: boolean = Torogoz.validateNrcFormat('177368-2');
const nrcCompact: string | null = Torogoz.compactNrc('177368-2');
const nrcNormalized: string | null = Torogoz.normalizeNrc('1773682');
// @ts-expect-error NRC must be a string.
Torogoz.validateNrcFormat(1773682);
void [nrcType, nrcFormat, nrcCompact, nrcNormalized];
import type { LicenseInspection } from 'torogoz';
const license: LicenseInspection = Torogoz.inspectLicense('000162975');
const licenseType: DocumentType = TypeDocuments.LICENCIA;
const licenseValid: boolean = Torogoz.validateLicense('000162975');
const control: string | null = Torogoz.normalizeLicenseControl('000123');
// @ts-expect-error Preserve leading zeroes with strings.
Torogoz.validateLicense(162975);
void [license, licenseType, licenseValid, control];
const historical: LegacyMunicipality[] = Torogoz.getMunicipalities('06');
void historical;
import { validateDui } from 'torogoz/dui';
import { inspectNit } from 'torogoz/nit';
import { getDistrict } from 'torogoz/territory';
const subpathValid: boolean = validateDui('000162975');
const subpathNit: NitInspection = inspectNit('000162975');
const subpathDistrict: District | null = getDistrict('06-23-14');
void [subpathValid, subpathNit, subpathDistrict];
import { inspectDocument, type InspectedDocument } from 'torogoz/documents';
import { inspectDui, createDuiFixture, formatDui } from 'torogoz/dui';
import { createNitFixture } from 'torogoz/nit';
import { inspectNrc } from 'torogoz/nrc';
const inspected: InspectedDocument = inspectDocument({ typeDocument: 'NRC', document: '177368-2' });
if (inspected.typeDocument === 'NRC') {
    const verification: 'format' = inspected.verification;
    void verification;
}
const duiInspection = inspectDui('00016297-6');
if (!duiInspection.valid) {
    const reason: 'INVALID_FORMAT' | 'INVALID_CHECK_DIGIT' = duiInspection.reason;
    void reason;
}
void [createDuiFixture('00016297'), createNitFixture('0614050707104'), formatDui('000162975'), inspectNrc('1773682')];
import { getDteCatalog, validateDteCatalogFields, type DteCatalogValidation } from 'torogoz/dte';
const dteResult: DteCatalogValidation = validateDteCatalogFields({ identificacion: { tipoDte: '01' } });
const dteName: string = getDteCatalog('CAT-002').name;
void [dteResult, dteName];

import { validatePhone, formatPhone, inspectPhone, type PhoneType } from 'torogoz/phone';
const phoneValid: boolean = validatePhone('78901234');
const phoneFormatted: string | null = Torogoz.formatPhone('78901234', 'e164');
const phone = inspectPhone('78901234');
if (phone.valid) {
    const phoneType: PhoneType = phone.type;
    const e164: string = phone.e164;
    void [phoneType, e164];
}
// @ts-expect-error Unsupported format
formatPhone('78901234', 'local');
// @ts-expect-error Phone numbers must be strings
validatePhone(78901234);
void [phoneValid, phoneFormatted];

import { getHolidays, isHoliday, type Holiday, type HolidayOptions } from 'torogoz/holidays';
const holidayOptions: HolidayOptions = { locality: 'san-salvador' };
const holidays: Holiday[] = getHolidays(2027, holidayOptions);
const holiday: boolean = Torogoz.isHoliday('2027-12-25') && isHoliday('2027-08-03', holidayOptions);
// @ts-expect-error A year must be numeric
getHolidays('2027');
void [holidays, holiday];
