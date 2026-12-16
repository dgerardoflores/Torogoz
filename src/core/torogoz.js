import TypeDocuments from '../interfaces/typeDocuments.js';
import { validateDUI, normalizeDui, calculateDuiCheckDigit } from '../helpers/DUI.js';
import { validateNIT, normalizeNit, calculateNitCheckDigit, inspectNit } from '../helpers/NIT.js';
import { compactNrc, normalizeNrc, validateNrcFormat } from '../helpers/NRC.js';
import { inspectLicense, normalizeLicense, validateLicense, normalizeLicenseControl } from '../helpers/License.js';
import * as Location from '../helpers/Location.js';

const validators = {
    [TypeDocuments.DUI]: validateDUI,
    [TypeDocuments.NIT]: validateNIT,
    [TypeDocuments.NRC]: validateNrcFormat,
    [TypeDocuments.LICENCIA]: validateLicense
};

class Torogoz {
    static validateDocument(data) {
        if (!data) throw new Error('You must send a document type and number');
        const { typeDocument, document } = data;
        if (typeof typeDocument !== 'string' || !Object.prototype.hasOwnProperty.call(validators, typeDocument)) {
            throw new Error('A valid document type was not sent');
        }
        if (document === undefined) throw new Error('You must send a document number');
        return validators[typeDocument](document);
    }

    static normalizeDui(document) {
        return normalizeDui(document);
    }

    static calculateDuiCheckDigit(base) {
        return calculateDuiCheckDigit(base);
    }

    static normalizeNit(document) {
        return normalizeNit(document);
    }

    static calculateNitCheckDigit(base) {
        return calculateNitCheckDigit(base);
    }

    static inspectNit(document) {
        return inspectNit(document);
    }

    static normalizeNrc(document) {
        return normalizeNrc(document);
    }

    static compactNrc(document) {
        return compactNrc(document);
    }

    static validateNrcFormat(document) {
        return validateNrcFormat(document);
    }

    static inspectLicense(document) {
        return inspectLicense(document);
    }

    static normalizeLicense(document) {
        return normalizeLicense(document);
    }

    static validateLicense(document) {
        return validateLicense(document);
    }

    static normalizeLicenseControl(value) {
        return normalizeLicenseControl(value);
    }

    static getDepartments() {
        return Location.getDepartments();
    }

    /** @deprecated Use getCurrentMunicipalities para la división vigente. */
    static getMunicipalities(departmentId) {
        return Location.getMunicipalities(departmentId);
    }

    static getCurrentMunicipalities(departmentId) {
        return Location.getCurrentMunicipalities(departmentId);
    }

    static getDistricts(municipalityId) {
        return Location.getDistricts(municipalityId);
    }

    static getDistrict(districtId) {
        return Location.getDistrict(districtId);
    }

    /** @deprecated Use getMunicipalities para el catálogo histórico. */
    static getLegacyMunicipalities(departmentId) {
        return Location.getLegacyMunicipalities(departmentId);
    }
}

export default Torogoz;
