import { Torogoz, TypeDocuments } from 'torogoz';

/** @type {import('torogoz').District | null} */
const district = Torogoz.getDistrict('06-23-14');

/** @type {boolean} */
const valid = Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document: '06140101010001' });

export { district, valid };
