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
