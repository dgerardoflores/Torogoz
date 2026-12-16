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

export class Torogoz {
    static validateDocument(input: DocumentValidationInput): boolean;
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
