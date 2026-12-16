import torogoz = require('torogoz');
const names: string[] = torogoz.Torogoz.getDepartments().map(d => d.name);
const type: torogoz.DocumentType = torogoz.TypeDocuments.NIT;
void [names, type];
const nrcValid: boolean = torogoz.Torogoz.validateNrcFormat('177368-2');
void nrcValid;
import dui = require('torogoz/dui');
const validDui: boolean = dui.validateDui('000162975');
void validDui;
import documents = require('torogoz/documents');
const inspected = documents.inspectDocument({ typeDocument: 'DUI', document: '000162975' });
void inspected;

import phone = require('torogoz/phone');
const phoneValid: boolean = phone.validatePhone('22223333');
void phoneValid;

import holidays = require('torogoz/holidays');
const isDayOff: boolean = holidays.isHoliday('2027-12-25');
void isDayOff;
