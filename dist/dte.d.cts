export interface DteEntry {
    codigo: string;
    valor: string;
    departamento?: string;
    seccion?: number;
}
export interface DteCatalog {
    id: string;
    name: string;
    entries: DteEntry[];
}
export interface DteCatalogIssue {
    path: string;
    code: 'UNSUPPORTED_DTE' | 'INVALID_CATALOG_CODE' | 'INCONSISTENT_TERRITORY' | 'INVALID_NULL' | 'INVALID_STRUCTURE';
    catalog: string;
}
export interface DteCatalogValidation {
    valid: boolean;
    issues: DteCatalogIssue[];
}
export const DTE_CATALOG_METADATA: Readonly<{
    consultedAt: string;
    source: string;
    transcription: string;
}>;
export function listDteCatalogs(): { id: string; name: string; count: number }[];
export function getDteCatalog(id: string): DteCatalog;
export function findDteEntries(id: string, code: string, scope?: { department?: string; section?: number }): DteEntry[];
/** Checks catalog codes present in supported DTEs. Does not validate the full schema. */
export function validateDteCatalogFields(document: unknown): DteCatalogValidation;
