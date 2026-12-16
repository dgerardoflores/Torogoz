import torogoz = require('torogoz');
const names: string[] = torogoz.Torogoz.getDepartments().map(d => d.name);
const type: torogoz.DocumentType = torogoz.TypeDocuments.NIT;
void [names, type];
const nrcValid: boolean = torogoz.Torogoz.validateNrcFormat('177368-2');
void nrcValid;
