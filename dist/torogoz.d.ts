/** A department in El Salvador. IDs retain leading zeroes. */
export interface Department {
    id: string;
    name: string;
    departmentalCapital: string;
    ISO: string;
    expansion: number;
}

/** A district with its current territorial identifiers. */
export interface District {
    id: string;
    code: string;
    name: string;
    municipalityId: string;
    departmentId: string;
    legacyId: string;
}

export interface Municipality {
    id: string;
    code: string;
    name: string;
    departmentId: string;
    districts: District[];
}

/** Historical data returned by getLegacyMunicipalities. */
export interface LegacyMunicipality {
    id: string;
    name: string;
    cantons: number | string;
    postalCode: string;
}

export const TypeDocuments: {
    readonly DUI: 'DUI';
    readonly NIT: 'NIT';
    readonly NRC: 'NRC';
    readonly LICENCIA: 'LICENCIA';
};

export type DocumentType = typeof TypeDocuments[keyof typeof TypeDocuments];

export interface DocumentValidationInput {
    typeDocument: DocumentType;
    document: string;
}

export type NitValidationReason = 'INVALID_FORMAT' | 'INVALID_MUNICIPALITY' | 'INVALID_DATE' | 'INVALID_CHECK_DIGIT';

export interface NitInspection {
    valid: boolean;
    kind: 'dui' | 'nit' | null;
    normalized: string | null;
    reason: NitValidationReason | null;
    expectedCheckDigit: string | null;
}

/** Local checks of the DUI or legacy NIT used as a license number. */
export interface LicenseInspection {
    valid: boolean;
    kind: 'dui' | 'nit' | null;
    normalized: string | null;
    reason: NitValidationReason | null;
    expectedCheckDigit: string | null;
}

export type PhoneType = 'fixed' | 'mobile';
export type PhoneFormat = 'national' | 'international' | 'e164';
export type PhoneInspection =
    | { valid: true; type: PhoneType; national: string; e164: string; reason: null }
    | { valid: false; type: null; national: null; e164: null; reason: 'INVALID_FORMAT' | 'INVALID_PREFIX' };

export type HolidayType = 'national' | 'local' | 'exceptional';
export interface Holiday {
    date: string;
    name: string;
    type: HolidayType;
    scope: 'national' | 'local';
    locality: string | null;
    source: string;
}
export type AdditionalHoliday =
    | { date: string; name: string; type: 'local'; locality: string; source: string }
    | { date: string; name: string; type: 'exceptional'; locality?: string; source: string };
export interface HolidayOptions {
    locality?: string;
    additionalHolidays?: readonly AdditionalHoliday[];
}
export const HOLIDAY_SOURCES: Readonly<{
    laborCode: string; mother: string; father: string; exceptional2022: string; consultedAt: string;
}>;

export class Torogoz {
    static getHolidays(year: number, options?: HolidayOptions): Holiday[];
    static isHoliday(date: string, options?: HolidayOptions): boolean;
    static validatePhone(value: string): boolean;
    static formatPhone(value: string, format?: PhoneFormat): string | null;
    static inspectPhone(value: string): PhoneInspection;
    static getPhoneType(value: string): PhoneType | null;
    static validateDocument(input: DocumentValidationInput): boolean;
    static inspectDocument(input: DocumentValidationInput): InspectedDocument;
    static inspectDui(document: string): DuiInspection;
    static inspectNrc(document: string): NrcInspection;
    static formatDui(document: string): string | null;
    /** Formats a nine-digit DUI, without checking its checksum. */
    static normalizeDui(document: string): string | null;
    /** Calculates the check digit for exactly eight ASCII digits. */
    static calculateDuiCheckDigit(base: string): string | null;
    /** Formats a 9- or 14-digit identifier without validating it. */
    static normalizeNit(document: string): string | null;
    /** Calculates the checksum for a 13-digit NIT base. */
    static calculateNitCheckDigit(base: string): string | null;
    /** Reports local format, municipality, date and checksum checks. */
    static inspectNit(document: string): NitInspection;
    /** Formats an NRC with a hyphen, preserving leading zeroes. */
    static normalizeNrc(document: string): string | null;
    /** Returns the NRC as 2–8 digits for DTE, or null for invalid format. */
    static compactNrc(document: string): string | null;
    /** Checks format only. Does not verify registration or a check digit. */
    static validateNrcFormat(document: string): boolean;
    /** Checks the identifier locally; does not verify license issuance or validity. */
    static validateLicense(document: string): boolean;
    static inspectLicense(document: string): LicenseInspection;
    /** Formats the identifier without requiring a valid checksum. */
    static normalizeLicense(document: string): string | null;
    /** Removes leading zeroes from a numeric control number for the portal. */
    static normalizeLicenseControl(value: string): string | null;
    static getDepartments(): Department[];
    /** @deprecated Use getCurrentMunicipalities for the current division. */
    static getMunicipalities(departmentId: string): LegacyMunicipality[];
    static getCurrentMunicipalities(departmentId: string): Municipality[];
    static getDistricts(municipalityId: string): District[];
    static getDistrict(districtId: string): District | null;
    /** @deprecated Use getMunicipalities for the historical catalog. */
    static getLegacyMunicipalities(departmentId: string): LegacyMunicipality[];
}

export as namespace TorogozLib;

export const normalizeDui: typeof Torogoz.normalizeDui;
export const calculateDuiCheckDigit: typeof Torogoz.calculateDuiCheckDigit;
export function validateDui(document: string): boolean;
export const normalizeNit: typeof Torogoz.normalizeNit;
export const calculateNitCheckDigit: typeof Torogoz.calculateNitCheckDigit;
export const inspectNit: typeof Torogoz.inspectNit;
export function validateNit(document: string): boolean;
export const compactNrc: typeof Torogoz.compactNrc;
export const normalizeNrc: typeof Torogoz.normalizeNrc;
export const validateNrcFormat: typeof Torogoz.validateNrcFormat;
export const inspectLicense: typeof Torogoz.inspectLicense;
export const normalizeLicense: typeof Torogoz.normalizeLicense;
export const validateLicense: typeof Torogoz.validateLicense;
export const normalizeLicenseControl: typeof Torogoz.normalizeLicenseControl;
export const getDepartments: typeof Torogoz.getDepartments;
/** @deprecated Use getCurrentMunicipalities for the current division. */
export const getMunicipalities: typeof Torogoz.getMunicipalities;
export const getCurrentMunicipalities: typeof Torogoz.getCurrentMunicipalities;
export const getDistricts: typeof Torogoz.getDistricts;
export const getDistrict: typeof Torogoz.getDistrict;
/** @deprecated Use getMunicipalities for the historical catalog. */
export const getLegacyMunicipalities: typeof Torogoz.getLegacyMunicipalities;

export type DuiValidationReason = 'INVALID_FORMAT' | 'INVALID_CHECK_DIGIT';
export type DocumentInspection<K extends string, R extends string> =
    | { valid: true; kind: K; normalized: string; reason: null; expectedCheckDigit: string | null }
    | { valid: false; kind: K | null; normalized: string | null; reason: R; expectedCheckDigit: string | null };

export type DuiInspection = DocumentInspection<'dui', DuiValidationReason>;
export type NrcInspection = DocumentInspection<'nrc', 'INVALID_FORMAT'>;
export type InspectedDocument =
    | (DuiInspection & { typeDocument: 'DUI'; verification: 'checksum' })
    | (DocumentInspection<'dui' | 'nit', NitValidationReason> & { typeDocument: 'NIT'; verification: 'checksum' })
    | (NrcInspection & { typeDocument: 'NRC'; verification: 'format' })
    | (DocumentInspection<'dui' | 'nit', NitValidationReason> & { typeDocument: 'LICENCIA'; verification: 'checksum' });

export function inspectDui(document: string): DuiInspection;
export const formatDui: typeof normalizeDui;
export function inspectNrc(document: string): NrcInspection;
export function inspectDocument(input: DocumentValidationInput): InspectedDocument;
/** Deterministic test identifier; may coincide with a real DUI. */
export function createDuiFixture(base: string): string | null;
/** Deterministic test identifier; may coincide with a real NIT. */
export function createNitFixture(base: string): string | null;

export const validatePhone: typeof Torogoz.validatePhone;
export const formatPhone: typeof Torogoz.formatPhone;
export const inspectPhone: typeof Torogoz.inspectPhone;
export const getPhoneType: typeof Torogoz.getPhoneType;

export const getHolidays: typeof Torogoz.getHolidays;
export const isHoliday: typeof Torogoz.isHoliday;
