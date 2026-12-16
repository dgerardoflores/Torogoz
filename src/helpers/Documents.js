import TypeDocuments from '../interfaces/typeDocuments.js';
import { inspectDui } from './DUI.js';
import { inspectNit } from './NIT.js';
import { inspectNrc } from './NRC.js';
import { inspectLicense } from './License.js';

const inspectors = {
    [TypeDocuments.DUI]: inspectDui,
    [TypeDocuments.NIT]: inspectNit,
    [TypeDocuments.NRC]: inspectNrc,
    [TypeDocuments.LICENCIA]: inspectLicense
};

export function inspectDocument(input) {
    if (!input || typeof input.typeDocument !== 'string' ||
        !Object.prototype.hasOwnProperty.call(inspectors, input.typeDocument)) {
        throw new Error('A valid document type was not sent');
    }
    if (input.document === undefined) throw new Error('You must send a document number');
    const result = inspectors[input.typeDocument](input.document);
    return {
        ...result,
        typeDocument: input.typeDocument,
        verification: input.typeDocument === TypeDocuments.NRC ? 'format' : 'checksum'
    };
}
