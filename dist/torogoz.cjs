var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// index.js
var index_exports = {};
__export(index_exports, {
  Torogoz: () => torogoz_default,
  TypeDocuments: () => typeDocuments_default
});
module.exports = __toCommonJS(index_exports);

// src/interfaces/typeDocuments.js
var TypeDocuments = Object.freeze({
  DUI: "DUI",
  NIT: "NIT",
  NRC: "NRC",
  LICENCIA: "LICENCIA"
});
var typeDocuments_default = TypeDocuments;

// src/helpers/DUI.js
function normalizeDui(document) {
  if (typeof document !== "string") return null;
  const value = document.trim();
  if (/^\d{8}-\d$/.test(value)) return value;
  if (/^\d{9}$/.test(value)) return value.slice(0, 8) + "-" + value.slice(8);
  return null;
}
function calculateDuiCheckDigit(base) {
  if (typeof base !== "string") return null;
  const digits = base.trim();
  if (!/^\d{8}$/.test(digits)) return null;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    sum += (9 - i) * Number(digits[i]);
  }
  return String((10 - sum % 10) % 10);
}
function validateDUI(document) {
  const normalized = normalizeDui(document);
  if (!normalized) return false;
  return calculateDuiCheckDigit(normalized.slice(0, 8)) === normalized[9];
}

// src/helpers/NIT.js
var MUNICIPALITY_LIMITS = {
  "01": 12,
  "02": 13,
  "03": 16,
  "04": 33,
  "05": 22,
  "06": 19,
  "07": 16,
  "08": 22,
  "09": 9,
  "10": 13,
  "11": 23,
  "12": 20,
  "13": 26,
  "14": 18
};
function isMunicipalityCode(code) {
  if (code[0] === "9") return true;
  const limit = MUNICIPALITY_LIMITS[code.slice(0, 2)];
  const municipality = Number(code.slice(2));
  return limit !== void 0 && municipality >= 1 && municipality <= limit;
}
function isDate(value) {
  const day = Number(value.slice(0, 2));
  const month = Number(value.slice(2, 4));
  const year = Number(value.slice(4));
  const today = /* @__PURE__ */ new Date();
  const century = year > today.getFullYear() % 100 ? 1900 : 2e3;
  const fullYear = century + year;
  const date = new Date(fullYear, month - 1, day);
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return date.getFullYear() === fullYear && date.getMonth() === month - 1 && date.getDate() === day && date <= startOfToday;
}
function formatNit(digits) {
  return digits.slice(0, 4) + "-" + digits.slice(4, 10) + "-" + digits.slice(10, 13) + "-" + digits.slice(13);
}
function nitDigits(value) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!/^(?:\d{4}-\d{6}-\d{3}-\d|\d{14})$/.test(text)) return null;
  return text.replace(/-/g, "");
}
function calculateNitCheckDigit(base) {
  if (typeof base !== "string") return null;
  const text = base.trim();
  if (!/^(?:\d{4}-\d{6}-\d{3}|\d{13})$/.test(text)) return null;
  const digits = text.replace(/-/g, "");
  const legacy = Number(digits.slice(10, 13)) <= 100;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    const weight = legacy ? digits.length + 1 - i : 3 + 6 * Math.floor((i + 5) / 6) - (i + 1);
    sum += Number(digits[i]) * weight;
  }
  const remainder = sum % 11;
  return String(legacy ? remainder % 10 : remainder > 1 ? 11 - remainder : 0);
}
function normalizeNit(document) {
  const dui = normalizeDui(document);
  if (dui) return dui;
  const digits = nitDigits(document);
  return digits ? formatNit(digits) : null;
}
function inspectNit(document) {
  const normalized = normalizeNit(document);
  const result = { valid: false, kind: null, normalized, reason: "INVALID_FORMAT", expectedCheckDigit: null };
  if (!normalized) return result;
  const dui = normalizeDui(normalized);
  if (dui) {
    result.kind = "dui";
    result.expectedCheckDigit = calculateDuiCheckDigit(dui.slice(0, 8));
    result.valid = result.expectedCheckDigit === dui[9];
    result.reason = result.valid ? null : "INVALID_CHECK_DIGIT";
    return result;
  }
  const digits = normalized.replace(/-/g, "");
  result.kind = "nit";
  if (!isMunicipalityCode(digits.slice(0, 4))) {
    result.reason = "INVALID_MUNICIPALITY";
    return result;
  }
  if (!isDate(digits.slice(4, 10))) {
    result.reason = "INVALID_DATE";
    return result;
  }
  result.expectedCheckDigit = calculateNitCheckDigit(digits.slice(0, 13));
  result.valid = result.expectedCheckDigit === digits[13];
  result.reason = result.valid ? null : "INVALID_CHECK_DIGIT";
  return result;
}
function validateNIT(document) {
  return inspectNit(document).valid;
}

// src/helpers/NRC.js
function compactNrc(document) {
  if (typeof document !== "string") return null;
  const value = document.trim();
  if (/^[0-9]{2,8}$/.test(value)) return value;
  if (/^[0-9]{1,7}-[0-9]$/.test(value)) return value.replace("-", "");
  return null;
}
function normalizeNrc(document) {
  const digits = compactNrc(document);
  return digits === null ? null : digits.slice(0, -1) + "-" + digits.slice(-1);
}
function validateNrcFormat(document) {
  return compactNrc(document) !== null;
}

// src/helpers/License.js
function inspectLicense(document) {
  const result = inspectNit(document);
  return {
    valid: result.valid,
    kind: result.kind,
    normalized: result.normalized,
    reason: result.reason,
    expectedCheckDigit: result.expectedCheckDigit
  };
}
function normalizeLicense(document) {
  return inspectNit(document).normalized;
}
function validateLicense(document) {
  return inspectLicense(document).valid;
}
function normalizeLicenseControl(value) {
  if (typeof value !== "string") return null;
  const digits = value.trim();
  if (!/^[0-9]+$/.test(digits)) return null;
  return digits.replace(/^0+(?=[0-9])/, "");
}

// src/assets/json/territory.json
var territory_default = [
  {
    id: "01",
    name: "Ahuachap\xE1n",
    departmentalCapital: "Ahuachap\xE1n",
    ISO: "SV-AH",
    expansion: 1239.6,
    municipalities: [
      {
        id: "01-13",
        code: "13",
        name: "Ahuachap\xE1n Norte",
        departmentId: "01",
        districts: [
          {
            id: "01-13-03",
            code: "03",
            name: "Atiquizaya",
            municipalityId: "01-13",
            departmentId: "01",
            legacyId: "0103"
          },
          {
            id: "01-13-05",
            code: "05",
            name: "El Refugio",
            municipalityId: "01-13",
            departmentId: "01",
            legacyId: "0105"
          },
          {
            id: "01-13-09",
            code: "09",
            name: "San Lorenzo",
            municipalityId: "01-13",
            departmentId: "01",
            legacyId: "0109"
          },
          {
            id: "01-13-12",
            code: "12",
            name: "Tur\xEDn",
            municipalityId: "01-13",
            departmentId: "01",
            legacyId: "0112"
          }
        ]
      },
      {
        id: "01-14",
        code: "14",
        name: "Ahuachap\xE1n Centro",
        departmentId: "01",
        districts: [
          {
            id: "01-14-01",
            code: "01",
            name: "Ahuachap\xE1n",
            municipalityId: "01-14",
            departmentId: "01",
            legacyId: "0101"
          },
          {
            id: "01-14-02",
            code: "02",
            name: "Apaneca",
            municipalityId: "01-14",
            departmentId: "01",
            legacyId: "0102"
          },
          {
            id: "01-14-04",
            code: "04",
            name: "Concepci\xF3n de Ataco",
            municipalityId: "01-14",
            departmentId: "01",
            legacyId: "0104"
          },
          {
            id: "01-14-11",
            code: "11",
            name: "Tacuba",
            municipalityId: "01-14",
            departmentId: "01",
            legacyId: "0111"
          }
        ]
      },
      {
        id: "01-15",
        code: "15",
        name: "Ahuachap\xE1n Sur",
        departmentId: "01",
        districts: [
          {
            id: "01-15-06",
            code: "06",
            name: "Guaymango",
            municipalityId: "01-15",
            departmentId: "01",
            legacyId: "0106"
          },
          {
            id: "01-15-07",
            code: "07",
            name: "Jujutla",
            municipalityId: "01-15",
            departmentId: "01",
            legacyId: "0107"
          },
          {
            id: "01-15-08",
            code: "08",
            name: "San Francisco Men\xE9ndez",
            municipalityId: "01-15",
            departmentId: "01",
            legacyId: "0108"
          },
          {
            id: "01-15-10",
            code: "10",
            name: "San Pedro Puxtla",
            municipalityId: "01-15",
            departmentId: "01",
            legacyId: "0110"
          }
        ]
      }
    ]
  },
  {
    id: "02",
    name: "Santa Ana",
    departmentalCapital: "Santa Ana",
    ISO: "SV-SA",
    expansion: 2023.17,
    municipalities: [
      {
        id: "02-14",
        code: "14",
        name: "Santa Ana Norte",
        departmentId: "02",
        districts: [
          {
            id: "02-14-06",
            code: "06",
            name: "Masahuat",
            municipalityId: "02-14",
            departmentId: "02",
            legacyId: "0206"
          },
          {
            id: "02-14-07",
            code: "07",
            name: "Metap\xE1n",
            municipalityId: "02-14",
            departmentId: "02",
            legacyId: "0207"
          },
          {
            id: "02-14-11",
            code: "11",
            name: "Santa Rosa Guachipil\xEDn",
            municipalityId: "02-14",
            departmentId: "02",
            legacyId: "0211"
          },
          {
            id: "02-14-13",
            code: "13",
            name: "Texistepeque",
            municipalityId: "02-14",
            departmentId: "02",
            legacyId: "0213"
          }
        ]
      },
      {
        id: "02-15",
        code: "15",
        name: "Santa Ana Centro",
        departmentId: "02",
        districts: [
          {
            id: "02-15-10",
            code: "10",
            name: "Santa Ana",
            municipalityId: "02-15",
            departmentId: "02",
            legacyId: "0210"
          }
        ]
      },
      {
        id: "02-16",
        code: "16",
        name: "Santa Ana Este",
        departmentId: "02",
        districts: [
          {
            id: "02-16-02",
            code: "02",
            name: "Coatepeque",
            municipalityId: "02-16",
            departmentId: "02",
            legacyId: "0202"
          },
          {
            id: "02-16-04",
            code: "04",
            name: "El Congo",
            municipalityId: "02-16",
            departmentId: "02",
            legacyId: "0204"
          }
        ]
      },
      {
        id: "02-17",
        code: "17",
        name: "Santa Ana Oeste",
        departmentId: "02",
        districts: [
          {
            id: "02-17-01",
            code: "01",
            name: "Candelaria de la Frontera",
            municipalityId: "02-17",
            departmentId: "02",
            legacyId: "0201"
          },
          {
            id: "02-17-03",
            code: "03",
            name: "Chalchuapa",
            municipalityId: "02-17",
            departmentId: "02",
            legacyId: "0203"
          },
          {
            id: "02-17-05",
            code: "05",
            name: "El Porvenir",
            municipalityId: "02-17",
            departmentId: "02",
            legacyId: "0205"
          },
          {
            id: "02-17-08",
            code: "08",
            name: "San Antonio Pajonal",
            municipalityId: "02-17",
            departmentId: "02",
            legacyId: "0208"
          },
          {
            id: "02-17-09",
            code: "09",
            name: "San Sebasti\xE1n Salitrillo",
            municipalityId: "02-17",
            departmentId: "02",
            legacyId: "0209"
          },
          {
            id: "02-17-12",
            code: "12",
            name: "Santiago de la Frontera",
            municipalityId: "02-17",
            departmentId: "02",
            legacyId: "0212"
          }
        ]
      }
    ]
  },
  {
    id: "03",
    name: "Sonsonate",
    departmentalCapital: "Sonsonate",
    ISO: "SV-SO",
    expansion: 1225.77,
    municipalities: [
      {
        id: "03-17",
        code: "17",
        name: "Sonsonate Norte",
        departmentId: "03",
        districts: [
          {
            id: "03-17-07",
            code: "07",
            name: "Juay\xFAa",
            municipalityId: "03-17",
            departmentId: "03",
            legacyId: "0307"
          },
          {
            id: "03-17-08",
            code: "08",
            name: "Nahuizalco",
            municipalityId: "03-17",
            departmentId: "03",
            legacyId: "0308"
          },
          {
            id: "03-17-10",
            code: "10",
            name: "Salcoatit\xE1n",
            municipalityId: "03-17",
            departmentId: "03",
            legacyId: "0310"
          },
          {
            id: "03-17-13",
            code: "13",
            name: "Santa Catarina Masahuat",
            municipalityId: "03-17",
            departmentId: "03",
            legacyId: "0313"
          }
        ]
      },
      {
        id: "03-18",
        code: "18",
        name: "Sonsonate Centro",
        departmentId: "03",
        districts: [
          {
            id: "03-18-09",
            code: "09",
            name: "Nahulingo",
            municipalityId: "03-18",
            departmentId: "03",
            legacyId: "0309"
          },
          {
            id: "03-18-11",
            code: "11",
            name: "San Antonio del Monte",
            municipalityId: "03-18",
            departmentId: "03",
            legacyId: "0311"
          },
          {
            id: "03-18-14",
            code: "14",
            name: "Santo Domingo de Guzm\xE1n",
            municipalityId: "03-18",
            departmentId: "03",
            legacyId: "0314"
          },
          {
            id: "03-18-15",
            code: "15",
            name: "Sonsonate",
            municipalityId: "03-18",
            departmentId: "03",
            legacyId: "0315"
          },
          {
            id: "03-18-16",
            code: "16",
            name: "Sonzacate",
            municipalityId: "03-18",
            departmentId: "03",
            legacyId: "0316"
          }
        ]
      },
      {
        id: "03-19",
        code: "19",
        name: "Sonsonate Este",
        departmentId: "03",
        districts: [
          {
            id: "03-19-02",
            code: "02",
            name: "Armenia",
            municipalityId: "03-19",
            departmentId: "03",
            legacyId: "0302"
          },
          {
            id: "03-19-03",
            code: "03",
            name: "Caluco",
            municipalityId: "03-19",
            departmentId: "03",
            legacyId: "0303"
          },
          {
            id: "03-19-04",
            code: "04",
            name: "Cuisnahuat",
            municipalityId: "03-19",
            departmentId: "03",
            legacyId: "0304"
          },
          {
            id: "03-19-05",
            code: "05",
            name: "Santa Isabel Ishuat\xE1n",
            municipalityId: "03-19",
            departmentId: "03",
            legacyId: "0305"
          },
          {
            id: "03-19-06",
            code: "06",
            name: "Izalco",
            municipalityId: "03-19",
            departmentId: "03",
            legacyId: "0306"
          },
          {
            id: "03-19-12",
            code: "12",
            name: "San Juli\xE1n",
            municipalityId: "03-19",
            departmentId: "03",
            legacyId: "0312"
          }
        ]
      },
      {
        id: "03-20",
        code: "20",
        name: "Sonsonate Oeste",
        departmentId: "03",
        districts: [
          {
            id: "03-20-01",
            code: "01",
            name: "Acajutla",
            municipalityId: "03-20",
            departmentId: "03",
            legacyId: "0301"
          }
        ]
      }
    ]
  },
  {
    id: "04",
    name: "Chalatenango",
    departmentalCapital: "Chalatenango",
    ISO: "SV-CH",
    expansion: 2017,
    municipalities: [
      {
        id: "04-34",
        code: "34",
        name: "Chalatenango Norte",
        departmentId: "04",
        districts: [
          {
            id: "04-34-04",
            code: "04",
            name: "Cital\xE1",
            municipalityId: "04-34",
            departmentId: "04",
            legacyId: "0404"
          },
          {
            id: "04-34-12",
            code: "12",
            name: "La Palma",
            municipalityId: "04-34",
            departmentId: "04",
            legacyId: "0412"
          },
          {
            id: "04-34-25",
            code: "25",
            name: "San Ignacio",
            municipalityId: "04-34",
            departmentId: "04",
            legacyId: "0425"
          }
        ]
      },
      {
        id: "04-35",
        code: "35",
        name: "Chalatenango Centro",
        departmentId: "04",
        districts: [
          {
            id: "04-35-01",
            code: "01",
            name: "Agua Caliente",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0401"
          },
          {
            id: "04-35-08",
            code: "08",
            name: "Dulce Nombre de Mar\xEDa",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0408"
          },
          {
            id: "04-35-10",
            code: "10",
            name: "El Para\xEDso",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0410"
          },
          {
            id: "04-35-13",
            code: "13",
            name: "La Reina",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0413"
          },
          {
            id: "04-35-16",
            code: "16",
            name: "Nueva Concepci\xF3n",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0416"
          },
          {
            id: "04-35-22",
            code: "22",
            name: "San Fernando",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0422"
          },
          {
            id: "04-35-24",
            code: "24",
            name: "San Francisco Moraz\xE1n",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0424"
          },
          {
            id: "04-35-31",
            code: "31",
            name: "San Rafael",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0431"
          },
          {
            id: "04-35-32",
            code: "32",
            name: "Santa Rita",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0432"
          },
          {
            id: "04-35-33",
            code: "33",
            name: "Tejutla",
            municipalityId: "04-35",
            departmentId: "04",
            legacyId: "0433"
          }
        ]
      },
      {
        id: "04-36",
        code: "36",
        name: "Chalatenango Sur",
        departmentId: "04",
        districts: [
          {
            id: "04-36-02",
            code: "02",
            name: "Arcatao",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0402"
          },
          {
            id: "04-36-03",
            code: "03",
            name: "Azacualpa",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0403"
          },
          {
            id: "04-36-05",
            code: "05",
            name: "Comalapa",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0405"
          },
          {
            id: "04-36-06",
            code: "06",
            name: "Concepci\xF3n Quezaltepeque",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0406"
          },
          {
            id: "04-36-07",
            code: "07",
            name: "Chalatenango",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0407"
          },
          {
            id: "04-36-09",
            code: "09",
            name: "El Carrizal",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0409"
          },
          {
            id: "04-36-11",
            code: "11",
            name: "La Laguna",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0411"
          },
          {
            id: "04-36-14",
            code: "14",
            name: "Las Vueltas",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0414"
          },
          {
            id: "04-36-15",
            code: "15",
            name: "Nombre de Jes\xFAs",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0415"
          },
          {
            id: "04-36-17",
            code: "17",
            name: "Nueva Trinidad",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0417"
          },
          {
            id: "04-36-18",
            code: "18",
            name: "Ojos de Agua",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0418"
          },
          {
            id: "04-36-19",
            code: "19",
            name: "Potonico",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0419"
          },
          {
            id: "04-36-20",
            code: "20",
            name: "San Antonio de La Cruz",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0420"
          },
          {
            id: "04-36-21",
            code: "21",
            name: "San Antonio Los Ranchos",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0421"
          },
          {
            id: "04-36-23",
            code: "23",
            name: "San Francisco Lempa",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0423"
          },
          {
            id: "04-36-26",
            code: "26",
            name: "San Isidro Labrador",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0426"
          },
          {
            id: "04-36-27",
            code: "27",
            name: "San Jos\xE9 Cancasque",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0427"
          },
          {
            id: "04-36-28",
            code: "28",
            name: "San Jos\xE9 Las Flores",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0428"
          },
          {
            id: "04-36-29",
            code: "29",
            name: "San Luis del Carmen",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0429"
          },
          {
            id: "04-36-30",
            code: "30",
            name: "San Miguel de Mercedes",
            municipalityId: "04-36",
            departmentId: "04",
            legacyId: "0430"
          }
        ]
      }
    ]
  },
  {
    id: "05",
    name: "La Libertad",
    departmentalCapital: "Santa Tecla",
    ISO: "SV-LI",
    expansion: 1652.88,
    municipalities: [
      {
        id: "05-23",
        code: "23",
        name: "La Libertad Norte",
        departmentId: "05",
        districts: [
          {
            id: "05-23-12",
            code: "12",
            name: "Quezaltepeque",
            municipalityId: "05-23",
            departmentId: "05",
            legacyId: "0512"
          },
          {
            id: "05-23-16",
            code: "16",
            name: "San Mat\xEDas",
            municipalityId: "05-23",
            departmentId: "05",
            legacyId: "0516"
          },
          {
            id: "05-23-17",
            code: "17",
            name: "San Pablo Tacachico",
            municipalityId: "05-23",
            departmentId: "05",
            legacyId: "0517"
          }
        ]
      },
      {
        id: "05-24",
        code: "24",
        name: "La Libertad Centro",
        departmentId: "05",
        districts: [
          {
            id: "05-24-02",
            code: "02",
            name: "Ciudad Arce",
            municipalityId: "05-24",
            departmentId: "05",
            legacyId: "0502"
          },
          {
            id: "05-24-15",
            code: "15",
            name: "San Juan Opico",
            municipalityId: "05-24",
            departmentId: "05",
            legacyId: "0515"
          }
        ]
      },
      {
        id: "05-25",
        code: "25",
        name: "La Libertad Oeste",
        departmentId: "05",
        districts: [
          {
            id: "05-25-03",
            code: "03",
            name: "Col\xF3n",
            municipalityId: "05-25",
            departmentId: "05",
            legacyId: "0503"
          },
          {
            id: "05-25-07",
            code: "07",
            name: "Jayaque",
            municipalityId: "05-25",
            departmentId: "05",
            legacyId: "0507"
          },
          {
            id: "05-25-13",
            code: "13",
            name: "Sacacoyo",
            municipalityId: "05-25",
            departmentId: "05",
            legacyId: "0513"
          },
          {
            id: "05-25-19",
            code: "19",
            name: "Talnique",
            municipalityId: "05-25",
            departmentId: "05",
            legacyId: "0519"
          },
          {
            id: "05-25-21",
            code: "21",
            name: "Tepecoyo",
            municipalityId: "05-25",
            departmentId: "05",
            legacyId: "0521"
          }
        ]
      },
      {
        id: "05-26",
        code: "26",
        name: "La Libertad Este",
        departmentId: "05",
        districts: [
          {
            id: "05-26-01",
            code: "01",
            name: "Antiguo Cuscatl\xE1n",
            municipalityId: "05-26",
            departmentId: "05",
            legacyId: "0501"
          },
          {
            id: "05-26-06",
            code: "06",
            name: "Huiz\xFAcar",
            municipalityId: "05-26",
            departmentId: "05",
            legacyId: "0506"
          },
          {
            id: "05-26-10",
            code: "10",
            name: "Nuevo Cuscatl\xE1n",
            municipalityId: "05-26",
            departmentId: "05",
            legacyId: "0510"
          },
          {
            id: "05-26-14",
            code: "14",
            name: "San Jos\xE9 Villanueva",
            municipalityId: "05-26",
            departmentId: "05",
            legacyId: "0514"
          },
          {
            id: "05-26-22",
            code: "22",
            name: "Zaragoza",
            municipalityId: "05-26",
            departmentId: "05",
            legacyId: "0522"
          }
        ]
      },
      {
        id: "05-27",
        code: "27",
        name: "La Libertad Costa",
        departmentId: "05",
        districts: [
          {
            id: "05-27-05",
            code: "05",
            name: "Chiltiup\xE1n",
            municipalityId: "05-27",
            departmentId: "05",
            legacyId: "0505"
          },
          {
            id: "05-27-08",
            code: "08",
            name: "Jicalapa",
            municipalityId: "05-27",
            departmentId: "05",
            legacyId: "0508"
          },
          {
            id: "05-27-09",
            code: "09",
            name: "La Libertad",
            municipalityId: "05-27",
            departmentId: "05",
            legacyId: "0509"
          },
          {
            id: "05-27-18",
            code: "18",
            name: "Tamanique",
            municipalityId: "05-27",
            departmentId: "05",
            legacyId: "0518"
          },
          {
            id: "05-27-20",
            code: "20",
            name: "Teotepeque",
            municipalityId: "05-27",
            departmentId: "05",
            legacyId: "0520"
          }
        ]
      },
      {
        id: "05-28",
        code: "28",
        name: "La Libertad Sur",
        departmentId: "05",
        districts: [
          {
            id: "05-28-04",
            code: "04",
            name: "Comasagua",
            municipalityId: "05-28",
            departmentId: "05",
            legacyId: "0504"
          },
          {
            id: "05-28-11",
            code: "11",
            name: "Santa Tecla",
            municipalityId: "05-28",
            departmentId: "05",
            legacyId: "0511"
          }
        ]
      }
    ]
  },
  {
    id: "06",
    name: "San Salvador",
    departmentalCapital: "San Salvador",
    ISO: "SV-SS",
    expansion: 886.15,
    municipalities: [
      {
        id: "06-20",
        code: "20",
        name: "San Salvador Norte",
        departmentId: "06",
        districts: [
          {
            id: "06-20-01",
            code: "01",
            name: "Aguilares",
            municipalityId: "06-20",
            departmentId: "06",
            legacyId: "0601"
          },
          {
            id: "06-20-05",
            code: "05",
            name: "El Paisnal",
            municipalityId: "06-20",
            departmentId: "06",
            legacyId: "0605"
          },
          {
            id: "06-20-06",
            code: "06",
            name: "Guazapa",
            municipalityId: "06-20",
            departmentId: "06",
            legacyId: "0606"
          }
        ]
      },
      {
        id: "06-21",
        code: "21",
        name: "San Salvador Oeste",
        departmentId: "06",
        districts: [
          {
            id: "06-21-02",
            code: "02",
            name: "Apopa",
            municipalityId: "06-21",
            departmentId: "06",
            legacyId: "0602"
          },
          {
            id: "06-21-09",
            code: "09",
            name: "Nejapa",
            municipalityId: "06-21",
            departmentId: "06",
            legacyId: "0609"
          }
        ]
      },
      {
        id: "06-22",
        code: "22",
        name: "San Salvador Este",
        departmentId: "06",
        districts: [
          {
            id: "06-22-07",
            code: "07",
            name: "Ilopango",
            municipalityId: "06-22",
            departmentId: "06",
            legacyId: "0607"
          },
          {
            id: "06-22-13",
            code: "13",
            name: "San Mart\xEDn",
            municipalityId: "06-22",
            departmentId: "06",
            legacyId: "0613"
          },
          {
            id: "06-22-17",
            code: "17",
            name: "Soyapango",
            municipalityId: "06-22",
            departmentId: "06",
            legacyId: "0617"
          },
          {
            id: "06-22-18",
            code: "18",
            name: "Tonacatepeque",
            municipalityId: "06-22",
            departmentId: "06",
            legacyId: "0618"
          }
        ]
      },
      {
        id: "06-23",
        code: "23",
        name: "San Salvador Centro",
        departmentId: "06",
        districts: [
          {
            id: "06-23-03",
            code: "03",
            name: "Ayutuxtepeque",
            municipalityId: "06-23",
            departmentId: "06",
            legacyId: "0603"
          },
          {
            id: "06-23-04",
            code: "04",
            name: "Cuscatancingo",
            municipalityId: "06-23",
            departmentId: "06",
            legacyId: "0604"
          },
          {
            id: "06-23-08",
            code: "08",
            name: "Mejicanos",
            municipalityId: "06-23",
            departmentId: "06",
            legacyId: "0608"
          },
          {
            id: "06-23-14",
            code: "14",
            name: "San Salvador",
            municipalityId: "06-23",
            departmentId: "06",
            legacyId: "0614"
          },
          {
            id: "06-23-19",
            code: "19",
            name: "Ciudad Delgado",
            municipalityId: "06-23",
            departmentId: "06",
            legacyId: "0619"
          }
        ]
      },
      {
        id: "06-24",
        code: "24",
        name: "San Salvador Sur",
        departmentId: "06",
        districts: [
          {
            id: "06-24-10",
            code: "10",
            name: "Panchimalco",
            municipalityId: "06-24",
            departmentId: "06",
            legacyId: "0610"
          },
          {
            id: "06-24-11",
            code: "11",
            name: "Rosario de Mora",
            municipalityId: "06-24",
            departmentId: "06",
            legacyId: "0611"
          },
          {
            id: "06-24-12",
            code: "12",
            name: "San Marcos",
            municipalityId: "06-24",
            departmentId: "06",
            legacyId: "0612"
          },
          {
            id: "06-24-15",
            code: "15",
            name: "Santiago Texacuangos",
            municipalityId: "06-24",
            departmentId: "06",
            legacyId: "0615"
          },
          {
            id: "06-24-16",
            code: "16",
            name: "Santo Tom\xE1s",
            municipalityId: "06-24",
            departmentId: "06",
            legacyId: "0616"
          }
        ]
      }
    ]
  },
  {
    id: "07",
    name: "Cuscatl\xE1n",
    departmentalCapital: "Cojutepeque",
    ISO: "SV-CU",
    expansion: 756.19,
    municipalities: [
      {
        id: "07-17",
        code: "17",
        name: "Cuscatl\xE1n Norte",
        departmentId: "07",
        districts: [
          {
            id: "07-17-06",
            code: "06",
            name: "Oratorio de Concepci\xF3n",
            municipalityId: "07-17",
            departmentId: "07",
            legacyId: "0706"
          },
          {
            id: "07-17-07",
            code: "07",
            name: "San Bartolom\xE9 Perulap\xEDa",
            municipalityId: "07-17",
            departmentId: "07",
            legacyId: "0707"
          },
          {
            id: "07-17-09",
            code: "09",
            name: "San Jos\xE9 Guayabal",
            municipalityId: "07-17",
            departmentId: "07",
            legacyId: "0709"
          },
          {
            id: "07-17-10",
            code: "10",
            name: "San Pedro Perulap\xE1n",
            municipalityId: "07-17",
            departmentId: "07",
            legacyId: "0710"
          },
          {
            id: "07-17-15",
            code: "15",
            name: "Suchitoto",
            municipalityId: "07-17",
            departmentId: "07",
            legacyId: "0715"
          }
        ]
      },
      {
        id: "07-18",
        code: "18",
        name: "Cuscatl\xE1n Sur",
        departmentId: "07",
        districts: [
          {
            id: "07-18-01",
            code: "01",
            name: "Candelaria",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0701"
          },
          {
            id: "07-18-02",
            code: "02",
            name: "Cojutepeque",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0702"
          },
          {
            id: "07-18-03",
            code: "03",
            name: "El Carmen",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0703"
          },
          {
            id: "07-18-04",
            code: "04",
            name: "El Rosario",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0704"
          },
          {
            id: "07-18-05",
            code: "05",
            name: "Monte San Juan",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0705"
          },
          {
            id: "07-18-08",
            code: "08",
            name: "San Crist\xF3bal",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0708"
          },
          {
            id: "07-18-11",
            code: "11",
            name: "San Rafael Cedros",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0711"
          },
          {
            id: "07-18-12",
            code: "12",
            name: "San Ram\xF3n",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0712"
          },
          {
            id: "07-18-13",
            code: "13",
            name: "Santa Cruz Analquito",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0713"
          },
          {
            id: "07-18-14",
            code: "14",
            name: "Santa Cruz Michapa",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0714"
          },
          {
            id: "07-18-16",
            code: "16",
            name: "Tenancingo",
            municipalityId: "07-18",
            departmentId: "07",
            legacyId: "0716"
          }
        ]
      }
    ]
  },
  {
    id: "08",
    name: "La Paz",
    departmentalCapital: "Zacatecoluca",
    ISO: "SV-PA",
    expansion: 1223.61,
    municipalities: [
      {
        id: "08-23",
        code: "23",
        name: "La Paz Oeste",
        departmentId: "08",
        districts: [
          {
            id: "08-23-01",
            code: "01",
            name: "Cuyultit\xE1n",
            municipalityId: "08-23",
            departmentId: "08",
            legacyId: "0801"
          },
          {
            id: "08-23-05",
            code: "05",
            name: "Olocuilta",
            municipalityId: "08-23",
            departmentId: "08",
            legacyId: "0805"
          },
          {
            id: "08-23-09",
            code: "09",
            name: "San Francisco Chinameca",
            municipalityId: "08-23",
            departmentId: "08",
            legacyId: "0809"
          },
          {
            id: "08-23-11",
            code: "11",
            name: "San Juan Talpa",
            municipalityId: "08-23",
            departmentId: "08",
            legacyId: "0811"
          },
          {
            id: "08-23-13",
            code: "13",
            name: "San Luis Talpa",
            municipalityId: "08-23",
            departmentId: "08",
            legacyId: "0813"
          },
          {
            id: "08-23-15",
            code: "15",
            name: "San Pedro Masahuat",
            municipalityId: "08-23",
            departmentId: "08",
            legacyId: "0815"
          },
          {
            id: "08-23-20",
            code: "20",
            name: "Tapalhuaca",
            municipalityId: "08-23",
            departmentId: "08",
            legacyId: "0820"
          }
        ]
      },
      {
        id: "08-24",
        code: "24",
        name: "La Paz Centro",
        departmentId: "08",
        districts: [
          {
            id: "08-24-02",
            code: "02",
            name: "El Rosario",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0802"
          },
          {
            id: "08-24-03",
            code: "03",
            name: "Jerusal\xE9n",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0803"
          },
          {
            id: "08-24-04",
            code: "04",
            name: "Mercedes La Ceiba",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0804"
          },
          {
            id: "08-24-06",
            code: "06",
            name: "Para\xEDso de Osorio",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0806"
          },
          {
            id: "08-24-07",
            code: "07",
            name: "San Antonio Masahuat",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0807"
          },
          {
            id: "08-24-08",
            code: "08",
            name: "San Emigdio",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0808"
          },
          {
            id: "08-24-12",
            code: "12",
            name: "San Juan Tepezontes",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0812"
          },
          {
            id: "08-24-14",
            code: "14",
            name: "San Miguel Tepezontes",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0814"
          },
          {
            id: "08-24-16",
            code: "16",
            name: "San Pedro Nonualco",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0816"
          },
          {
            id: "08-24-18",
            code: "18",
            name: "Santa Mar\xEDa Ostuma",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0818"
          },
          {
            id: "08-24-19",
            code: "19",
            name: "Santiago Nonualco",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0819"
          },
          {
            id: "08-24-22",
            code: "22",
            name: "San Luis La Herradura",
            municipalityId: "08-24",
            departmentId: "08",
            legacyId: "0822"
          }
        ]
      },
      {
        id: "08-25",
        code: "25",
        name: "La Paz Este",
        departmentId: "08",
        districts: [
          {
            id: "08-25-10",
            code: "10",
            name: "San Juan Nonualco",
            municipalityId: "08-25",
            departmentId: "08",
            legacyId: "0810"
          },
          {
            id: "08-25-17",
            code: "17",
            name: "San Rafael Obrajuelo",
            municipalityId: "08-25",
            departmentId: "08",
            legacyId: "0817"
          },
          {
            id: "08-25-21",
            code: "21",
            name: "Zacatecoluca",
            municipalityId: "08-25",
            departmentId: "08",
            legacyId: "0821"
          }
        ]
      }
    ]
  },
  {
    id: "09",
    name: "Caba\xF1as",
    departmentalCapital: "Sensuntepeque",
    ISO: "SV-CA",
    expansion: 1103.51,
    municipalities: [
      {
        id: "09-10",
        code: "10",
        name: "Caba\xF1as Este",
        departmentId: "09",
        districts: [
          {
            id: "09-10-02",
            code: "02",
            name: "Guacotecti",
            municipalityId: "09-10",
            departmentId: "09",
            legacyId: "0902"
          },
          {
            id: "09-10-05",
            code: "05",
            name: "San Isidro",
            municipalityId: "09-10",
            departmentId: "09",
            legacyId: "0905"
          },
          {
            id: "09-10-06",
            code: "06",
            name: "Sensuntepeque",
            municipalityId: "09-10",
            departmentId: "09",
            legacyId: "0906"
          },
          {
            id: "09-10-08",
            code: "08",
            name: "Victoria",
            municipalityId: "09-10",
            departmentId: "09",
            legacyId: "0908"
          },
          {
            id: "09-10-09",
            code: "09",
            name: "Dolores",
            municipalityId: "09-10",
            departmentId: "09",
            legacyId: "0909"
          }
        ]
      },
      {
        id: "09-11",
        code: "11",
        name: "Caba\xF1as Oeste",
        departmentId: "09",
        districts: [
          {
            id: "09-11-01",
            code: "01",
            name: "Cinquera",
            municipalityId: "09-11",
            departmentId: "09",
            legacyId: "0901"
          },
          {
            id: "09-11-03",
            code: "03",
            name: "Ilobasco",
            municipalityId: "09-11",
            departmentId: "09",
            legacyId: "0903"
          },
          {
            id: "09-11-04",
            code: "04",
            name: "Jutiapa",
            municipalityId: "09-11",
            departmentId: "09",
            legacyId: "0904"
          },
          {
            id: "09-11-07",
            code: "07",
            name: "Tejutepeque",
            municipalityId: "09-11",
            departmentId: "09",
            legacyId: "0907"
          }
        ]
      }
    ]
  },
  {
    id: "10",
    name: "San Vicente",
    departmentalCapital: "San Vicente",
    ISO: "SV-SV",
    expansion: 1184.02,
    municipalities: [
      {
        id: "10-14",
        code: "14",
        name: "San Vicente Norte",
        departmentId: "10",
        districts: [
          {
            id: "10-14-01",
            code: "01",
            name: "Apastepeque",
            municipalityId: "10-14",
            departmentId: "10",
            legacyId: "1001"
          },
          {
            id: "10-14-04",
            code: "04",
            name: "Santa Clara",
            municipalityId: "10-14",
            departmentId: "10",
            legacyId: "1004"
          },
          {
            id: "10-14-05",
            code: "05",
            name: "Santo Domingo",
            municipalityId: "10-14",
            departmentId: "10",
            legacyId: "1005"
          },
          {
            id: "10-14-06",
            code: "06",
            name: "San Esteban Catarina",
            municipalityId: "10-14",
            departmentId: "10",
            legacyId: "1006"
          },
          {
            id: "10-14-07",
            code: "07",
            name: "San Ildefonso",
            municipalityId: "10-14",
            departmentId: "10",
            legacyId: "1007"
          },
          {
            id: "10-14-08",
            code: "08",
            name: "San Lorenzo",
            municipalityId: "10-14",
            departmentId: "10",
            legacyId: "1008"
          },
          {
            id: "10-14-09",
            code: "09",
            name: "San Sebasti\xE1n",
            municipalityId: "10-14",
            departmentId: "10",
            legacyId: "1009"
          }
        ]
      },
      {
        id: "10-15",
        code: "15",
        name: "San Vicente Sur",
        departmentId: "10",
        districts: [
          {
            id: "10-15-02",
            code: "02",
            name: "Guadalupe",
            municipalityId: "10-15",
            departmentId: "10",
            legacyId: "1002"
          },
          {
            id: "10-15-03",
            code: "03",
            name: "San Cayetano Istepeque",
            municipalityId: "10-15",
            departmentId: "10",
            legacyId: "1003"
          },
          {
            id: "10-15-10",
            code: "10",
            name: "San Vicente",
            municipalityId: "10-15",
            departmentId: "10",
            legacyId: "1010"
          },
          {
            id: "10-15-11",
            code: "11",
            name: "Tecoluca",
            municipalityId: "10-15",
            departmentId: "10",
            legacyId: "1011"
          },
          {
            id: "10-15-12",
            code: "12",
            name: "Tepetit\xE1n",
            municipalityId: "10-15",
            departmentId: "10",
            legacyId: "1012"
          },
          {
            id: "10-15-13",
            code: "13",
            name: "Verapaz",
            municipalityId: "10-15",
            departmentId: "10",
            legacyId: "1013"
          }
        ]
      }
    ]
  },
  {
    id: "11",
    name: "Usulut\xE1n",
    departmentalCapital: "Usulut\xE1n",
    ISO: "SV-US",
    expansion: 2130.44,
    municipalities: [
      {
        id: "11-24",
        code: "24",
        name: "Usulut\xE1n Norte",
        departmentId: "11",
        districts: [
          {
            id: "11-24-01",
            code: "01",
            name: "Alegr\xEDa",
            municipalityId: "11-24",
            departmentId: "11",
            legacyId: "1101"
          },
          {
            id: "11-24-02",
            code: "02",
            name: "Berl\xEDn",
            municipalityId: "11-24",
            departmentId: "11",
            legacyId: "1102"
          },
          {
            id: "11-24-05",
            code: "05",
            name: "El Triunfo",
            municipalityId: "11-24",
            departmentId: "11",
            legacyId: "1105"
          },
          {
            id: "11-24-07",
            code: "07",
            name: "Estanzuelas",
            municipalityId: "11-24",
            departmentId: "11",
            legacyId: "1107"
          },
          {
            id: "11-24-09",
            code: "09",
            name: "Jucuapa",
            municipalityId: "11-24",
            departmentId: "11",
            legacyId: "1109"
          },
          {
            id: "11-24-11",
            code: "11",
            name: "Mercedes Uma\xF1a",
            municipalityId: "11-24",
            departmentId: "11",
            legacyId: "1111"
          },
          {
            id: "11-24-12",
            code: "12",
            name: "Nueva Granada",
            municipalityId: "11-24",
            departmentId: "11",
            legacyId: "1112"
          },
          {
            id: "11-24-16",
            code: "16",
            name: "San Buenaventura",
            municipalityId: "11-24",
            departmentId: "11",
            legacyId: "1116"
          },
          {
            id: "11-24-21",
            code: "21",
            name: "Santiago de Mar\xEDa",
            municipalityId: "11-24",
            departmentId: "11",
            legacyId: "1121"
          }
        ]
      },
      {
        id: "11-25",
        code: "25",
        name: "Usulut\xE1n Este",
        departmentId: "11",
        districts: [
          {
            id: "11-25-03",
            code: "03",
            name: "California",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1103"
          },
          {
            id: "11-25-04",
            code: "04",
            name: "Concepci\xF3n Batres",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1104"
          },
          {
            id: "11-25-06",
            code: "06",
            name: "Ereguayqu\xEDn",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1106"
          },
          {
            id: "11-25-10",
            code: "10",
            name: "Jucuar\xE1n",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1110"
          },
          {
            id: "11-25-13",
            code: "13",
            name: "Ozatl\xE1n",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1113"
          },
          {
            id: "11-25-17",
            code: "17",
            name: "San Dionisio",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1117"
          },
          {
            id: "11-25-18",
            code: "18",
            name: "Santa Elena",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1118"
          },
          {
            id: "11-25-20",
            code: "20",
            name: "Santa Mar\xEDa",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1120"
          },
          {
            id: "11-25-22",
            code: "22",
            name: "Tecap\xE1n",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1122"
          },
          {
            id: "11-25-23",
            code: "23",
            name: "Usulut\xE1n",
            municipalityId: "11-25",
            departmentId: "11",
            legacyId: "1123"
          }
        ]
      },
      {
        id: "11-26",
        code: "26",
        name: "Usulut\xE1n Oeste",
        departmentId: "11",
        districts: [
          {
            id: "11-26-08",
            code: "08",
            name: "Jiquilisco",
            municipalityId: "11-26",
            departmentId: "11",
            legacyId: "1108"
          },
          {
            id: "11-26-14",
            code: "14",
            name: "Puerto El Triunfo",
            municipalityId: "11-26",
            departmentId: "11",
            legacyId: "1114"
          },
          {
            id: "11-26-15",
            code: "15",
            name: "San Agust\xEDn",
            municipalityId: "11-26",
            departmentId: "11",
            legacyId: "1115"
          },
          {
            id: "11-26-19",
            code: "19",
            name: "San Francisco Javier",
            municipalityId: "11-26",
            departmentId: "11",
            legacyId: "1119"
          }
        ]
      }
    ]
  },
  {
    id: "12",
    name: "San Miguel",
    departmentalCapital: "San Miguel",
    ISO: "SV-SM",
    expansion: 2077.1,
    municipalities: [
      {
        id: "12-21",
        code: "21",
        name: "San Miguel Norte",
        departmentId: "12",
        districts: [
          {
            id: "12-21-01",
            code: "01",
            name: "Carolina",
            municipalityId: "12-21",
            departmentId: "12",
            legacyId: "1201"
          },
          {
            id: "12-21-02",
            code: "02",
            name: "Ciudad Barrios",
            municipalityId: "12-21",
            departmentId: "12",
            legacyId: "1202"
          },
          {
            id: "12-21-04",
            code: "04",
            name: "Chapeltique",
            municipalityId: "12-21",
            departmentId: "12",
            legacyId: "1204"
          },
          {
            id: "12-21-11",
            code: "11",
            name: "Nuevo Ed\xE9n de San Juan",
            municipalityId: "12-21",
            departmentId: "12",
            legacyId: "1211"
          },
          {
            id: "12-21-13",
            code: "13",
            name: "San Antonio del Mosco",
            municipalityId: "12-21",
            departmentId: "12",
            legacyId: "1213"
          },
          {
            id: "12-21-14",
            code: "14",
            name: "San Gerardo",
            municipalityId: "12-21",
            departmentId: "12",
            legacyId: "1214"
          },
          {
            id: "12-21-16",
            code: "16",
            name: "San Luis de la Reina",
            municipalityId: "12-21",
            departmentId: "12",
            legacyId: "1216"
          },
          {
            id: "12-21-19",
            code: "19",
            name: "Sesori",
            municipalityId: "12-21",
            departmentId: "12",
            legacyId: "1219"
          }
        ]
      },
      {
        id: "12-22",
        code: "22",
        name: "San Miguel Centro",
        departmentId: "12",
        districts: [
          {
            id: "12-22-03",
            code: "03",
            name: "Comacar\xE1n",
            municipalityId: "12-22",
            departmentId: "12",
            legacyId: "1203"
          },
          {
            id: "12-22-06",
            code: "06",
            name: "Chirilagua",
            municipalityId: "12-22",
            departmentId: "12",
            legacyId: "1206"
          },
          {
            id: "12-22-09",
            code: "09",
            name: "Moncagua",
            municipalityId: "12-22",
            departmentId: "12",
            legacyId: "1209"
          },
          {
            id: "12-22-12",
            code: "12",
            name: "Quelepa",
            municipalityId: "12-22",
            departmentId: "12",
            legacyId: "1212"
          },
          {
            id: "12-22-17",
            code: "17",
            name: "San Miguel",
            municipalityId: "12-22",
            departmentId: "12",
            legacyId: "1217"
          },
          {
            id: "12-22-20",
            code: "20",
            name: "Uluazapa",
            municipalityId: "12-22",
            departmentId: "12",
            legacyId: "1220"
          }
        ]
      },
      {
        id: "12-23",
        code: "23",
        name: "San Miguel Oeste",
        departmentId: "12",
        districts: [
          {
            id: "12-23-05",
            code: "05",
            name: "Chinameca",
            municipalityId: "12-23",
            departmentId: "12",
            legacyId: "1205"
          },
          {
            id: "12-23-07",
            code: "07",
            name: "El Tr\xE1nsito",
            municipalityId: "12-23",
            departmentId: "12",
            legacyId: "1207"
          },
          {
            id: "12-23-08",
            code: "08",
            name: "Lolotique",
            municipalityId: "12-23",
            departmentId: "12",
            legacyId: "1208"
          },
          {
            id: "12-23-10",
            code: "10",
            name: "Nueva Guadalupe",
            municipalityId: "12-23",
            departmentId: "12",
            legacyId: "1210"
          },
          {
            id: "12-23-15",
            code: "15",
            name: "San Jorge",
            municipalityId: "12-23",
            departmentId: "12",
            legacyId: "1215"
          },
          {
            id: "12-23-18",
            code: "18",
            name: "San Rafael Oriente",
            municipalityId: "12-23",
            departmentId: "12",
            legacyId: "1218"
          }
        ]
      }
    ]
  },
  {
    id: "13",
    name: "Moraz\xE1n",
    departmentalCapital: "San Francisco Gotera",
    ISO: "SV-MO",
    expansion: 1447.43,
    municipalities: [
      {
        id: "13-27",
        code: "27",
        name: "Moraz\xE1n Norte",
        departmentId: "13",
        districts: [
          {
            id: "13-27-01",
            code: "01",
            name: "Arambala",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1301"
          },
          {
            id: "13-27-02",
            code: "02",
            name: "Cacaopera",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1302"
          },
          {
            id: "13-27-03",
            code: "03",
            name: "Corinto",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1303"
          },
          {
            id: "13-27-07",
            code: "07",
            name: "El Rosario",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1307"
          },
          {
            id: "13-27-10",
            code: "10",
            name: "Joateca",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1310"
          },
          {
            id: "13-27-11",
            code: "11",
            name: "Jocoaitique",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1311"
          },
          {
            id: "13-27-14",
            code: "14",
            name: "Meanguera",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1314"
          },
          {
            id: "13-27-16",
            code: "16",
            name: "Perqu\xEDn",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1316"
          },
          {
            id: "13-27-18",
            code: "18",
            name: "San Fernando",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1318"
          },
          {
            id: "13-27-20",
            code: "20",
            name: "San Isidro",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1320"
          },
          {
            id: "13-27-24",
            code: "24",
            name: "Torola",
            municipalityId: "13-27",
            departmentId: "13",
            legacyId: "1324"
          }
        ]
      },
      {
        id: "13-28",
        code: "28",
        name: "Moraz\xE1n Sur",
        departmentId: "13",
        districts: [
          {
            id: "13-28-04",
            code: "04",
            name: "Chilanga",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1304"
          },
          {
            id: "13-28-05",
            code: "05",
            name: "Delicias de Concepci\xF3n",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1305"
          },
          {
            id: "13-28-06",
            code: "06",
            name: "El Divisadero",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1306"
          },
          {
            id: "13-28-08",
            code: "08",
            name: "Gualococti",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1308"
          },
          {
            id: "13-28-09",
            code: "09",
            name: "Guatajiagua",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1309"
          },
          {
            id: "13-28-12",
            code: "12",
            name: "Jocoro",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1312"
          },
          {
            id: "13-28-13",
            code: "13",
            name: "Lolotiquillo",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1313"
          },
          {
            id: "13-28-15",
            code: "15",
            name: "Osicala",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1315"
          },
          {
            id: "13-28-17",
            code: "17",
            name: "San Carlos",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1317"
          },
          {
            id: "13-28-19",
            code: "19",
            name: "San Francisco Gotera",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1319"
          },
          {
            id: "13-28-21",
            code: "21",
            name: "San Sim\xF3n",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1321"
          },
          {
            id: "13-28-22",
            code: "22",
            name: "Sensembra",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1322"
          },
          {
            id: "13-28-23",
            code: "23",
            name: "Sociedad",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1323"
          },
          {
            id: "13-28-25",
            code: "25",
            name: "Yamabal",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1325"
          },
          {
            id: "13-28-26",
            code: "26",
            name: "Yoloaiqu\xEDn",
            municipalityId: "13-28",
            departmentId: "13",
            legacyId: "1326"
          }
        ]
      }
    ]
  },
  {
    id: "14",
    name: "La Uni\xF3n",
    departmentalCapital: "La Uni\xF3n",
    ISO: "SV-UN",
    expansion: 2074.34,
    municipalities: [
      {
        id: "14-19",
        code: "19",
        name: "La Uni\xF3n Norte",
        departmentId: "14",
        districts: [
          {
            id: "14-19-01",
            code: "01",
            name: "Anamor\xF3s",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1401"
          },
          {
            id: "14-19-02",
            code: "02",
            name: "Bol\xEDvar",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1402"
          },
          {
            id: "14-19-03",
            code: "03",
            name: "Concepci\xF3n de Oriente",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1403"
          },
          {
            id: "14-19-06",
            code: "06",
            name: "El Sauce",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1406"
          },
          {
            id: "14-19-09",
            code: "09",
            name: "Lislique",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1409"
          },
          {
            id: "14-19-11",
            code: "11",
            name: "Nueva Esparta",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1411"
          },
          {
            id: "14-19-12",
            code: "12",
            name: "Pasaquina",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1412"
          },
          {
            id: "14-19-13",
            code: "13",
            name: "Polor\xF3s",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1413"
          },
          {
            id: "14-19-15",
            code: "15",
            name: "San Jos\xE9 La Fuente",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1415"
          },
          {
            id: "14-19-16",
            code: "16",
            name: "Santa Rosa de Lima",
            municipalityId: "14-19",
            departmentId: "14",
            legacyId: "1416"
          }
        ]
      },
      {
        id: "14-20",
        code: "20",
        name: "La Uni\xF3n Sur",
        departmentId: "14",
        districts: [
          {
            id: "14-20-04",
            code: "04",
            name: "Conchagua",
            municipalityId: "14-20",
            departmentId: "14",
            legacyId: "1404"
          },
          {
            id: "14-20-05",
            code: "05",
            name: "El Carmen",
            municipalityId: "14-20",
            departmentId: "14",
            legacyId: "1405"
          },
          {
            id: "14-20-07",
            code: "07",
            name: "Intipuc\xE1",
            municipalityId: "14-20",
            departmentId: "14",
            legacyId: "1407"
          },
          {
            id: "14-20-08",
            code: "08",
            name: "La Uni\xF3n",
            municipalityId: "14-20",
            departmentId: "14",
            legacyId: "1408"
          },
          {
            id: "14-20-10",
            code: "10",
            name: "Meanguera del Golfo",
            municipalityId: "14-20",
            departmentId: "14",
            legacyId: "1410"
          },
          {
            id: "14-20-14",
            code: "14",
            name: "San Alejo",
            municipalityId: "14-20",
            departmentId: "14",
            legacyId: "1414"
          },
          {
            id: "14-20-17",
            code: "17",
            name: "Yayantique",
            municipalityId: "14-20",
            departmentId: "14",
            legacyId: "1417"
          },
          {
            id: "14-20-18",
            code: "18",
            name: "Yucuaiqu\xEDn",
            municipalityId: "14-20",
            departmentId: "14",
            legacyId: "1418"
          }
        ]
      }
    ]
  }
];

// src/assets/json/elsalvador.json
var elsalvador_default = [
  {
    id: "01",
    name: "Ahuachap\xE1n",
    departmentalCapital: "Ahuachap\xE1n",
    ISO: "SV-AH",
    expansion: 1239.6,
    cities: [
      {
        id: "0101",
        name: "Ahuachap\xE1n",
        cantons: 29,
        postalCode: "02101"
      },
      {
        id: "0102",
        name: "Apaneca",
        cantons: 7,
        postalCode: "02102"
      },
      {
        id: "0103",
        name: "Atiquizaya",
        cantons: 14,
        postalCode: "02103"
      },
      {
        id: "0104",
        name: "Concepci\xF3n de Ataco",
        cantons: 11,
        postalCode: "02106"
      },
      {
        id: "0105",
        name: "El Refugio",
        cantons: 3,
        postalCode: "02107"
      },
      {
        id: "0106",
        name: "Guaymango",
        cantons: 14,
        postalCode: "02108"
      },
      {
        id: "0107",
        name: "Jujutla",
        cantons: 12,
        postalCode: "02109"
      },
      {
        id: "0108",
        name: "San Francisco Men\xE9ndez",
        cantons: 9,
        postalCode: "02113"
      },
      {
        id: "0109",
        name: "San Lorenzo",
        cantons: 6,
        postalCode: "02115"
      },
      {
        id: "0110",
        name: "San Pedro Puxtla",
        cantons: 6,
        postalCode: "02116"
      },
      {
        id: "0111",
        name: "Tacuba",
        cantons: 14,
        postalCode: "02117"
      },
      {
        id: "0112",
        name: "Tur\xEDn",
        cantons: 2,
        postalCode: "02118"
      }
    ]
  },
  {
    id: "02",
    name: "Santa Ana",
    departmentalCapital: "Santa Ana",
    ISO: "SV-SA",
    expansion: 2023.17,
    cities: [
      {
        id: "0201",
        name: "Candelaria de la Frontera",
        cantons: 11,
        postalCode: "02203"
      },
      {
        id: "0202",
        name: "Coatepeque",
        cantons: 16,
        postalCode: "02204"
      },
      {
        id: "0203",
        name: "Chalchuapa",
        cantons: 20,
        postalCode: "02205"
      },
      {
        id: "0204",
        name: "El Congo",
        cantons: 8,
        postalCode: "02207"
      },
      {
        id: "0205",
        name: "El Porvenir",
        cantons: 4,
        postalCode: "02208"
      },
      {
        id: "0206",
        name: "Masahuat",
        cantons: 5,
        postalCode: "02210"
      },
      {
        id: "0207",
        name: "Metap\xE1n",
        cantons: 29,
        postalCode: "02211"
      },
      {
        id: "0208",
        name: "San Antonio Pajonal",
        cantons: 4,
        postalCode: "02212"
      },
      {
        id: "0209",
        name: "San Sebasti\xE1n Salitrillo",
        cantons: 4,
        postalCode: "02215"
      },
      {
        id: "0210",
        name: "Santa Ana",
        cantons: 35,
        postalCode: "02201"
      },
      {
        id: "0211",
        name: "Santa Rosa Guachipil\xEDn",
        cantons: 6,
        postalCode: "02216"
      },
      {
        id: "0212",
        name: "Santiago de la Frontera",
        cantons: 6,
        postalCode: "02217"
      },
      {
        id: "0213",
        name: "Texistepeque",
        cantons: 6,
        postalCode: "02218"
      }
    ]
  },
  {
    id: "03",
    name: "Sonsonate",
    departmentalCapital: "Sonsonate",
    ISO: "SV-SO",
    expansion: 1225.77,
    cities: [
      {
        id: "0301",
        name: "Acajutla",
        cantons: 9,
        postalCode: "02302"
      },
      {
        id: "0302",
        name: "Armenia",
        cantons: 9,
        postalCode: "02303"
      },
      {
        id: "0303",
        name: "Caluco",
        cantons: 8,
        postalCode: "02304"
      },
      {
        id: "0304",
        name: "Cuisnahuat",
        cantons: 5,
        postalCode: "02305"
      },
      {
        id: "0305",
        name: "Santa Isabel Ishuat\xE1n",
        cantons: 8,
        postalCode: "02318"
      },
      {
        id: "0306",
        name: "Izalco",
        cantons: 25,
        postalCode: "02306"
      },
      {
        id: "0307",
        name: "Juay\xFAa",
        cantons: 10,
        postalCode: "02307"
      },
      {
        id: "0308",
        name: "Nahuizalco",
        cantons: 15,
        postalCode: "02311"
      },
      {
        id: "0309",
        name: "Nahulingo",
        cantons: 4,
        postalCode: "02312"
      },
      {
        id: "0310",
        name: "Salcoatit\xE1n",
        cantons: 2,
        postalCode: "02313"
      },
      {
        id: "0311",
        name: "San Antonio del Monte",
        cantons: 6,
        postalCode: "02314"
      },
      {
        id: "0312",
        name: "San Juli\xE1n",
        cantons: 9,
        postalCode: "02316"
      },
      {
        id: "0313",
        name: "Santa Catarina Masahuat",
        cantons: 4,
        postalCode: "02317"
      },
      {
        id: "0314",
        name: "Santo Domingo de Guzm\xE1n",
        cantons: 4,
        postalCode: "02319"
      },
      {
        id: "0315",
        name: "Sonsonate",
        cantons: 12,
        postalCode: "02301"
      },
      {
        id: "0316",
        name: "Sonzacate",
        cantons: 2,
        postalCode: "02320"
      }
    ]
  },
  {
    id: "04",
    name: "Chalatenango",
    departmentalCapital: "Chalatenango",
    ISO: "SV-CH",
    expansion: 2017,
    cities: [
      {
        id: "0401",
        name: "Agua Caliente",
        cantons: 7,
        postalCode: "01302"
      },
      {
        id: "0402",
        name: "Arcatao",
        cantons: 8,
        postalCode: "01303"
      },
      {
        id: "0403",
        name: "Azacualpa",
        cantons: 2,
        postalCode: "01304"
      },
      {
        id: "0404",
        name: "Cital\xE1",
        cantons: 8,
        postalCode: "01306"
      },
      {
        id: "0405",
        name: "Comalapa",
        cantons: 4,
        postalCode: "01307"
      },
      {
        id: "0406",
        name: "Concepci\xF3n Quezaltepeque",
        cantons: 5,
        postalCode: "01308"
      },
      {
        id: "0407",
        name: "Chalatenango",
        cantons: 6,
        postalCode: "01301"
      },
      {
        id: "0408",
        name: "Dulce Nombre de Mar\xEDa",
        cantons: 9,
        postalCode: "01309"
      },
      {
        id: "0409",
        name: "El Carrizal",
        cantons: 4,
        postalCode: "01311"
      },
      {
        id: "0410",
        name: "El Para\xEDso",
        cantons: 3,
        postalCode: "01312"
      },
      {
        id: "0411",
        name: "La Laguna",
        cantons: 4,
        postalCode: "01313"
      },
      {
        id: "0412",
        name: "La Palma",
        cantons: 7,
        postalCode: "01314"
      },
      {
        id: "0413",
        name: "La Reina",
        cantons: 7,
        postalCode: "01315"
      },
      {
        id: "0414",
        name: "Las Vueltas",
        cantons: 6,
        postalCode: "01317"
      },
      {
        id: "0415",
        name: "Nombre de Jes\xFAs",
        cantons: 6,
        postalCode: "01318"
      },
      {
        id: "0416",
        name: "Nueva Concepci\xF3n",
        cantons: 10,
        postalCode: "01319"
      },
      {
        id: "0417",
        name: "Nueva Trinidad",
        cantons: 7,
        postalCode: "01320"
      },
      {
        id: "0418",
        name: "Ojos de Agua",
        cantons: 7,
        postalCode: "01321"
      },
      {
        id: "0419",
        name: "Potonico",
        cantons: 4,
        postalCode: "01322"
      },
      {
        id: "0420",
        name: "San Antonio de la Cruz",
        cantons: 4,
        postalCode: "01324"
      },
      {
        id: "0421",
        name: "San Antonio Los Ranchos",
        cantons: 1,
        postalCode: "01325"
      },
      {
        id: "0422",
        name: "San Fernando",
        cantons: 5,
        postalCode: "01326"
      },
      {
        id: "0423",
        name: "San Francisco Lempa",
        cantons: "?",
        postalCode: "01327"
      },
      {
        id: "0424",
        name: "San Francisco Moraz\xE1n",
        cantons: 2,
        postalCode: "01328"
      },
      {
        id: "0425",
        name: "San Ignacio",
        cantons: 7,
        postalCode: "01329"
      },
      {
        id: "0426",
        name: "San Isidro Labrador",
        cantons: 5,
        postalCode: "01330"
      },
      {
        id: "0427",
        name: "San Jos\xE9 Cancasque (Cancasque)",
        cantons: 4,
        postalCode: "01305"
      },
      {
        id: "0428",
        name: "San Jos\xE9 Las Flores / Las Flores",
        cantons: 6,
        postalCode: "01316"
      },
      {
        id: "0429",
        name: "San Luis del Carmen",
        cantons: 5,
        postalCode: "01331"
      },
      {
        id: "0430",
        name: "San Miguel de Mercedes",
        cantons: 5,
        postalCode: "01332"
      },
      {
        id: "0431",
        name: "San Rafael",
        cantons: 4,
        postalCode: "01333"
      },
      {
        id: "0432",
        name: "Santa Rita",
        cantons: 4,
        postalCode: "01334"
      },
      {
        id: "0433",
        name: "Tejutla",
        cantons: 15,
        postalCode: "01335"
      }
    ]
  },
  {
    id: "05",
    name: "La Libertad",
    departmentalCapital: "Santa Tecla",
    ISO: "SV-LI",
    expansion: 1652.88,
    cities: [
      {
        id: "0501",
        name: "Antiguo Cuscatl\xE1n",
        cantons: 6,
        postalCode: "01502"
      },
      {
        id: "0502",
        name: "Ciudad Arce",
        cantons: 15,
        postalCode: "01504"
      },
      {
        id: "0503",
        name: "Col\xF3n",
        cantons: 12,
        postalCode: "01512"
      },
      {
        id: "0504",
        name: "Comasagua",
        cantons: 9,
        postalCode: "01506"
      },
      {
        id: "0505",
        name: "Chiltiup\xE1n",
        cantons: 11,
        postalCode: "01507"
      },
      {
        id: "0506",
        name: "Huiz\xFAcar",
        cantons: 6,
        postalCode: "01508"
      },
      {
        id: "0507",
        name: "Jayaque",
        cantons: 4,
        postalCode: "01509"
      },
      {
        id: "0508",
        name: "Jicalapa",
        cantons: 3,
        postalCode: "01510"
      },
      {
        id: "0509",
        name: "La Libertad",
        cantons: 10,
        postalCode: "01511"
      },
      {
        id: "0510",
        name: "Nuevo Cuscatl\xE1n",
        cantons: 0,
        postalCode: "01513"
      },
      {
        id: "0511",
        name: "Santa Tecla",
        cantons: 10,
        postalCode: "01501"
      },
      {
        id: "0512",
        name: "Quezaltepeque",
        cantons: 13,
        postalCode: "01515"
      },
      {
        id: "0513",
        name: "Sacacoyo",
        cantons: 3,
        postalCode: "01516"
      },
      {
        id: "0514",
        name: "San Jos\xE9 Villanueva",
        cantons: 5,
        postalCode: "01517"
      },
      {
        id: "0515",
        name: "San Juan Opico",
        cantons: 27,
        postalCode: "01514"
      },
      {
        id: "0516",
        name: "San Mat\xEDas",
        cantons: 8,
        postalCode: "01518"
      },
      {
        id: "0517",
        name: "San Pablo Tacachico",
        cantons: 8,
        postalCode: "01519"
      },
      {
        id: "0518",
        name: "Tamanique",
        cantons: 11,
        postalCode: "01522"
      },
      {
        id: "0519",
        name: "Talnique",
        cantons: 7,
        postalCode: "01521"
      },
      {
        id: "0520",
        name: "Teotepeque",
        cantons: 10,
        postalCode: "01523"
      },
      {
        id: "0521",
        name: "Tepecoyo",
        cantons: 10,
        postalCode: "01524"
      },
      {
        id: "0522",
        name: "Zaragoza",
        cantons: 4,
        postalCode: "01525"
      }
    ]
  },
  {
    id: "06",
    name: "San Salvador",
    departmentalCapital: "San Salvador",
    ISO: "SV-SS",
    expansion: 886.15,
    cities: [
      {
        id: "0601",
        name: "Aguilares",
        cantons: 5,
        postalCode: "01122"
      },
      {
        id: "0602",
        name: "Apopa",
        cantons: 8,
        postalCode: "01123"
      },
      {
        id: "0603",
        name: "Ayutuxtepeque",
        cantons: 2,
        postalCode: "01121"
      },
      {
        id: "0604",
        name: "Cuscatancingo",
        cantons: 1,
        postalCode: "01119"
      },
      {
        id: "0605",
        name: "El Paisnal",
        cantons: 12,
        postalCode: "01124"
      },
      {
        id: "0606",
        name: "Guazapa",
        cantons: 8,
        postalCode: "01125"
      },
      {
        id: "0607",
        name: "Ilopango",
        cantons: 4,
        postalCode: "01117"
      },
      {
        id: "0608",
        name: "Mejicanos",
        cantons: 0,
        postalCode: "01120"
      },
      {
        id: "0609",
        name: "Nejapa",
        cantons: 8,
        postalCode: "01126"
      },
      {
        id: "0610",
        name: "Panchimalco",
        cantons: 14,
        postalCode: "01127"
      },
      {
        id: "0611",
        name: "Rosario de Mora",
        cantons: 7,
        postalCode: "01128"
      },
      {
        id: "0612",
        name: "San Marcos",
        cantons: 4,
        postalCode: "01115"
      },
      {
        id: "0613",
        name: "San Mart\xEDn",
        cantons: 6,
        postalCode: "01129"
      },
      {
        id: "0614",
        name: "San Salvador",
        cantons: 7,
        postalCode: "01101"
      },
      {
        id: "0615",
        name: "Santiago Texacuangos",
        cantons: 5,
        postalCode: "01130"
      },
      {
        id: "0616",
        name: "Santo Tom\xE1s",
        cantons: 9,
        postalCode: "01131"
      },
      {
        id: "0617",
        name: "Soyapango",
        cantons: 8,
        postalCode: "01116"
      },
      {
        id: "0618",
        name: "Tonacatepeque",
        cantons: 8,
        postalCode: "01132"
      },
      {
        id: "0619",
        name: "Ciudad Delgado",
        cantons: 8,
        postalCode: "01118"
      }
    ]
  },
  {
    id: "07",
    name: "Cuscatl\xE1n",
    departmentalCapital: "Cojutepeque",
    ISO: "SV-CU",
    expansion: 756.19,
    cities: [
      {
        id: "0701",
        name: "Candelaria",
        cantons: 8,
        postalCode: "01402"
      },
      {
        id: "0702",
        name: "Cojutepeque",
        cantons: 7,
        postalCode: "01401"
      },
      {
        id: "0703",
        name: "El Carmen",
        cantons: 7,
        postalCode: "01403"
      },
      {
        id: "0704",
        name: "El Rosario",
        cantons: 4,
        postalCode: "01404"
      },
      {
        id: "0705",
        name: "Monte San Juan",
        cantons: 10,
        postalCode: "01405"
      },
      {
        id: "0706",
        name: "Oratorio de Concepci\xF3n",
        cantons: 2,
        postalCode: "01406"
      },
      {
        id: "0707",
        name: "San Bartolom\xE9 Perulap\xEDa",
        cantons: 2,
        postalCode: "01407"
      },
      {
        id: "0708",
        name: "San Crist\xF3bal",
        cantons: 6,
        postalCode: "01408"
      },
      {
        id: "0709",
        name: "San Jos\xE9 Guayabal",
        cantons: 9,
        postalCode: "01409"
      },
      {
        id: "0710",
        name: "San Pedro Perulap\xE1n",
        cantons: 17,
        postalCode: "01410"
      },
      {
        id: "0711",
        name: "San Rafael Cedros",
        cantons: 6,
        postalCode: "01411"
      },
      {
        id: "0712",
        name: "San Ram\xF3n",
        cantons: 4,
        postalCode: "01412"
      },
      {
        id: "0713",
        name: "Santa Cruz Analquito",
        cantons: 1,
        postalCode: "01413"
      },
      {
        id: "0714",
        name: "Santa Cruz Michapa",
        cantons: 6,
        postalCode: "01414"
      },
      {
        id: "0715",
        name: "Suchitoto",
        cantons: 26,
        postalCode: "01415"
      },
      {
        id: "0716",
        name: "Tenancingo",
        cantons: 10,
        postalCode: "01416"
      }
    ]
  },
  {
    id: "08",
    name: "La Paz",
    departmentalCapital: "Zacatecoluca",
    ISO: "SV-PA",
    expansion: 1223.61,
    cities: [
      {
        id: "0801",
        name: "Cuyultit\xE1n",
        cantons: 2,
        postalCode: "01603"
      },
      {
        id: "0802",
        name: "El Rosario",
        cantons: 4,
        postalCode: "01604"
      },
      {
        id: "0803",
        name: "Jerusal\xE9n",
        cantons: 5,
        postalCode: "01605"
      },
      {
        id: "0804",
        name: "Mercedes La Ceiba",
        cantons: 2,
        postalCode: "01607"
      },
      {
        id: "0805",
        name: "Olocuilta",
        cantons: 12,
        postalCode: "01608"
      },
      {
        id: "0806",
        name: "Para\xEDso de Osorio",
        cantons: 2,
        postalCode: "01609"
      },
      {
        id: "0807",
        name: "San Antonio Masahuat",
        cantons: 5,
        postalCode: "01610"
      },
      {
        id: "0808",
        name: "San Emigdio",
        cantons: 2,
        postalCode: "01611"
      },
      {
        id: "0809",
        name: "San Francisco Chinameca",
        cantons: 5,
        postalCode: "01612"
      },
      {
        id: "0810",
        name: "San Juan Nonualco",
        cantons: 12,
        postalCode: "01613"
      },
      {
        id: "0811",
        name: "San Juan Talpa",
        cantons: 4,
        postalCode: "01614"
      },
      {
        id: "0812",
        name: "San Juan Tepezontes",
        cantons: 3,
        postalCode: "01615"
      },
      {
        id: "0813",
        name: "San Luis Talpa",
        cantons: 10,
        postalCode: "01616"
      },
      {
        id: "0814",
        name: "San Miguel Tepezontes",
        cantons: 2,
        postalCode: "01617"
      },
      {
        id: "0815",
        name: "San Pedro Masahuat",
        cantons: 15,
        postalCode: "01618"
      },
      {
        id: "0816",
        name: "San Pedro Nonualco",
        cantons: 7,
        postalCode: "01619"
      },
      {
        id: "0817",
        name: "San Rafael Obrajuelo",
        cantons: 6,
        postalCode: "01620"
      },
      {
        id: "0818",
        name: "Santa Mar\xEDa Ostuma",
        cantons: 7,
        postalCode: "01621"
      },
      {
        id: "0819",
        name: "Santiago Nonualco",
        cantons: 22,
        postalCode: "01622"
      },
      {
        id: "0820",
        name: "Tapalhuaca",
        cantons: 3,
        postalCode: "01623"
      },
      {
        id: "0821",
        name: "Zacatecoluca",
        cantons: 39,
        postalCode: "01624"
      },
      {
        id: "0822",
        name: "San Luis La Herradura",
        cantons: 10,
        postalCode: "01606"
      }
    ]
  },
  {
    id: "09",
    name: "Caba\xF1as",
    departmentalCapital: "Sensuntepeque",
    ISO: "SV-CA",
    expansion: 1103.51,
    cities: [
      {
        id: "0901",
        name: "Cinquera",
        cantons: 8,
        postalCode: "01202"
      },
      {
        id: "0902",
        name: "Guacotecti",
        cantons: 3,
        postalCode: "01203"
      },
      {
        id: "0903",
        name: "Ilobasco",
        cantons: 18,
        postalCode: "01204"
      },
      {
        id: "0904",
        name: "Jutiapa",
        cantons: 7,
        postalCode: "01206"
      },
      {
        id: "0905",
        name: "San Isidro",
        cantons: 7,
        postalCode: "01207"
      },
      {
        id: "0906",
        name: "Sensuntepeque",
        cantons: 22,
        postalCode: "01201"
      },
      {
        id: "0907",
        name: "Tejutepeque",
        cantons: 6,
        postalCode: "01208"
      },
      {
        id: "0908",
        name: "Victoria",
        cantons: 10,
        postalCode: "01210"
      },
      {
        id: "0909",
        name: "Dolores",
        cantons: 6,
        postalCode: "01209"
      }
    ]
  },
  {
    id: "10",
    name: "San Vicente",
    departmentalCapital: "San Vicente",
    ISO: "SV-SV",
    expansion: 1184.02,
    cities: [
      {
        id: "1001",
        name: "Apastepeque",
        cantons: 10,
        postalCode: "01702"
      },
      {
        id: "1002",
        name: "Guadalupe",
        cantons: 4,
        postalCode: "01703"
      },
      {
        id: "1003",
        name: "San Cayetano Istepeque",
        cantons: 3,
        postalCode: "01704"
      },
      {
        id: "1004",
        name: "Santa Clara",
        cantons: 6,
        postalCode: "01709"
      },
      {
        id: "1005",
        name: "Santo Domingo",
        cantons: 4,
        postalCode: "01710"
      },
      {
        id: "1006",
        name: "San Esteban Catarina",
        cantons: 7,
        postalCode: "01705"
      },
      {
        id: "1007",
        name: "San Ildefonso",
        cantons: 6,
        postalCode: "01706"
      },
      {
        id: "1008",
        name: "San Lorenzo",
        cantons: 4,
        postalCode: "01707"
      },
      {
        id: "1009",
        name: "San Sebasti\xE1n",
        cantons: 6,
        postalCode: "01708"
      },
      {
        id: "1010",
        name: "San Vicente",
        cantons: 26,
        postalCode: "01701"
      },
      {
        id: "1011",
        name: "Tecoluca",
        cantons: 24,
        postalCode: "01711"
      },
      {
        id: "1012",
        name: "Tepetit\xE1n",
        cantons: 3,
        postalCode: "01712"
      },
      {
        id: "1013",
        name: "Verapaz",
        cantons: 8,
        postalCode: "01713"
      }
    ]
  },
  {
    id: "11",
    name: "Usulut\xE1n",
    departmentalCapital: "Usulut\xE1n",
    ISO: "SV-US",
    expansion: 2130.44,
    cities: [
      {
        id: "1101",
        name: "Alegr\xEDa",
        cantons: 8,
        postalCode: "03404"
      },
      {
        id: "1102",
        name: "Berl\xEDn",
        cantons: 17,
        postalCode: "03403"
      },
      {
        id: "1103",
        name: "California",
        cantons: 1,
        postalCode: "03404"
      },
      {
        id: "1104",
        name: "Concepci\xF3n Batres",
        cantons: 9,
        postalCode: "03405"
      },
      {
        id: "1105",
        name: "El Triunfo",
        cantons: 5,
        postalCode: "03406"
      },
      {
        id: "1106",
        name: "Ereguayqu\xEDn",
        cantons: 5,
        postalCode: "03407"
      },
      {
        id: "1107",
        name: "Estanzuelas",
        cantons: 9,
        postalCode: "03408"
      },
      {
        id: "1108",
        name: "Jiquilisco",
        cantons: 39,
        postalCode: "03409"
      },
      {
        id: "1109",
        name: "Jucuapa",
        cantons: 9,
        postalCode: "03410"
      },
      {
        id: "1110",
        name: "Jucuar\xE1n",
        cantons: 9,
        postalCode: "03411"
      },
      {
        id: "1111",
        name: "Mercedes Uma\xF1a",
        cantons: 9,
        postalCode: "03412"
      },
      {
        id: "1112",
        name: "Nueva Granada",
        cantons: 11,
        postalCode: "03413"
      },
      {
        id: "1113",
        name: "Ozatl\xE1n",
        cantons: 6,
        postalCode: "03415"
      },
      {
        id: "1114",
        name: "Puerto El Triunfo",
        cantons: 5,
        postalCode: "03417"
      },
      {
        id: "1115",
        name: "San Agust\xEDn",
        cantons: 20,
        postalCode: "03418"
      },
      {
        id: "1116",
        name: "San Buenaventura",
        cantons: 6,
        postalCode: "03419"
      },
      {
        id: "1117",
        name: "San Dionisio",
        cantons: 3,
        postalCode: "03420"
      },
      {
        id: "1118",
        name: "Santa Elena",
        cantons: 10,
        postalCode: "03422"
      },
      {
        id: "1119",
        name: "San Francisco Javier",
        cantons: 9,
        postalCode: "03421"
      },
      {
        id: "1120",
        name: "Santa Mar\xEDa",
        cantons: 2,
        postalCode: "03423"
      },
      {
        id: "1121",
        name: "Santiago de Mar\xEDa",
        cantons: 7,
        postalCode: "03424"
      },
      {
        id: "1122",
        name: "Tecap\xE1n",
        cantons: 4,
        postalCode: "03426"
      },
      {
        id: "1123",
        name: "Usulut\xE1n",
        cantons: 8,
        postalCode: "03401"
      }
    ]
  },
  {
    id: "12",
    name: "San Miguel",
    departmentalCapital: "San Miguel",
    ISO: "SV-SM",
    expansion: 2077.1,
    cities: [
      {
        id: "1201",
        name: "Carolina",
        cantons: 5,
        postalCode: "03302"
      },
      {
        id: "1202",
        name: "Ciudad Barrios",
        cantons: 11,
        postalCode: "03303"
      },
      {
        id: "1203",
        name: "Comacar\xE1n",
        cantons: 5,
        postalCode: "03304"
      },
      {
        id: "1204",
        name: "Chapeltique",
        cantons: 6,
        postalCode: "03305"
      },
      {
        id: "1205",
        name: "Chinameca",
        cantons: 20,
        postalCode: "03306"
      },
      {
        id: "1206",
        name: "Chirilagua",
        cantons: 11,
        postalCode: "03307"
      },
      {
        id: "1207",
        name: "El Tr\xE1nsito",
        cantons: 6,
        postalCode: "03309"
      },
      {
        id: "1208",
        name: "Lolotique",
        cantons: 9,
        postalCode: "03311"
      },
      {
        id: "1209",
        name: "Moncagua",
        cantons: 10,
        postalCode: "03312"
      },
      {
        id: "1210",
        name: "Nueva Guadalupe",
        cantons: 3,
        postalCode: "03313"
      },
      {
        id: "1211",
        name: "Nuevo Ed\xE9n de San Juan",
        cantons: 7,
        postalCode: "03314"
      },
      {
        id: "1212",
        name: "Quelepa",
        cantons: 3,
        postalCode: "03315"
      },
      {
        id: "1213",
        name: "San Antonio del Mosco",
        cantons: 2,
        postalCode: "03316"
      },
      {
        id: "1214",
        name: "San Gerardo",
        cantons: 4,
        postalCode: "03318"
      },
      {
        id: "1215",
        name: "San Jorge",
        cantons: 5,
        postalCode: "03319"
      },
      {
        id: "1216",
        name: "San Luis de la Reina",
        cantons: 4,
        postalCode: "03320"
      },
      {
        id: "1217",
        name: "San Miguel",
        cantons: 32,
        postalCode: "03301"
      },
      {
        id: "1218",
        name: "San Rafael Oriente",
        cantons: 4,
        postalCode: "03322"
      },
      {
        id: "1219",
        name: "Sesori",
        cantons: 11,
        postalCode: "03323"
      },
      {
        id: "1220",
        name: "Uluazapa",
        cantons: 3,
        postalCode: "03324"
      }
    ]
  },
  {
    id: "13",
    name: "Moraz\xE1n",
    departmentalCapital: "San Francisco Gotera",
    ISO: "SV-MO",
    expansion: 1447.43,
    cities: [
      {
        id: "1301",
        name: "Arambala",
        cantons: 2,
        postalCode: "03202"
      },
      {
        id: "1302",
        name: "Cacaopera",
        cantons: 7,
        postalCode: "03203"
      },
      {
        id: "1303",
        name: "Corinto",
        cantons: 5,
        postalCode: "03204"
      },
      {
        id: "1304",
        name: "Chilanga",
        cantons: 6,
        postalCode: "03205"
      },
      {
        id: "1305",
        name: "Delicias de Concepci\xF3n",
        cantons: 2,
        postalCode: "03206"
      },
      {
        id: "1306",
        name: "El Divisadero",
        cantons: 7,
        postalCode: "03207"
      },
      {
        id: "1307",
        name: "El Rosario",
        cantons: 2,
        postalCode: "03208"
      },
      {
        id: "1308",
        name: "Gualococti",
        cantons: 2,
        postalCode: "03209"
      },
      {
        id: "1309",
        name: "Guatajiagua",
        cantons: 6,
        postalCode: "03210"
      },
      {
        id: "1310",
        name: "Joateca",
        cantons: 3,
        postalCode: "03211"
      },
      {
        id: "1311",
        name: "Jocoaitique",
        cantons: 2,
        postalCode: "03212"
      },
      {
        id: "1312",
        name: "Jocoro",
        cantons: 8,
        postalCode: "03213"
      },
      {
        id: "1313",
        name: "Lolotiquillo",
        cantons: 4,
        postalCode: "03214"
      },
      {
        id: "1314",
        name: "Meanguera",
        cantons: 4,
        postalCode: "03215"
      },
      {
        id: "1315",
        name: "Osicala",
        cantons: 5,
        postalCode: "03216"
      },
      {
        id: "1316",
        name: "Perqu\xEDn",
        cantons: 3,
        postalCode: "03217"
      },
      {
        id: "1317",
        name: "San Carlos",
        cantons: 4,
        postalCode: "03218"
      },
      {
        id: "1318",
        name: "San Fernando",
        cantons: 2,
        postalCode: "03219"
      },
      {
        id: "1319",
        name: "San Francisco Gotera",
        cantons: 6,
        postalCode: "03201"
      },
      {
        id: "1320",
        name: "San Isidro",
        cantons: 2,
        postalCode: "03220"
      },
      {
        id: "1321",
        name: "San Sim\xF3n",
        cantons: 6,
        postalCode: "03221"
      },
      {
        id: "1322",
        name: "Sensembra",
        cantons: 2,
        postalCode: "03222"
      },
      {
        id: "1323",
        name: "Sociedad",
        cantons: 8,
        postalCode: "03223"
      },
      {
        id: "1324",
        name: "Torola",
        cantons: 4,
        postalCode: "03224"
      },
      {
        id: "1325",
        name: "Yamabal",
        cantons: 4,
        postalCode: "03225"
      },
      {
        id: "1326",
        name: "Yoloaiqu\xEDn",
        cantons: 2,
        postalCode: "03226"
      }
    ]
  },
  {
    id: "14",
    name: "La Uni\xF3n",
    departmentalCapital: "La Uni\xF3n",
    ISO: "SV-UN",
    expansion: 2074.34,
    cities: [
      {
        id: "1401",
        name: "Anamor\xF3s",
        cantons: 8,
        postalCode: "03104"
      },
      {
        id: "1402",
        name: "Bol\xEDvar",
        cantons: 9,
        postalCode: "03104"
      },
      {
        id: "1403",
        name: "Concepci\xF3n de Oriente",
        cantons: 4,
        postalCode: "03104"
      },
      {
        id: "1404",
        name: "Conchagua",
        cantons: 16,
        postalCode: "03104"
      },
      {
        id: "1405",
        name: "El Carmen",
        cantons: 11,
        postalCode: "03104"
      },
      {
        id: "1406",
        name: "El Sauce",
        cantons: 5,
        postalCode: "03104"
      },
      {
        id: "1407",
        name: "Intipuc\xE1",
        cantons: 2,
        postalCode: "03104"
      },
      {
        id: "1408",
        name: "La Uni\xF3n",
        cantons: 13,
        postalCode: "03104"
      },
      {
        id: "1409",
        name: "Lilisque",
        cantons: 6,
        postalCode: "03104"
      },
      {
        id: "1410",
        name: "Meanguera del Golfo",
        cantons: 3,
        postalCode: "03104"
      },
      {
        id: "1411",
        name: "Nueva Esparta",
        cantons: 6,
        postalCode: "03104"
      },
      {
        id: "1412",
        name: "Pasaquina",
        cantons: 9,
        postalCode: "03104"
      },
      {
        id: "1413",
        name: "Polor\xF3s",
        cantons: 7,
        postalCode: "03104"
      },
      {
        id: "1414",
        name: "San Alejo",
        cantons: 19,
        postalCode: "03104"
      },
      {
        id: "1415",
        name: "San Jos\xE9",
        cantons: 4,
        postalCode: "03104"
      },
      {
        id: "1416",
        name: "Santa Rosa de Lima",
        cantons: 8,
        postalCode: "03104"
      },
      {
        id: "1417",
        name: "Yayantique",
        cantons: 4,
        postalCode: "03104"
      },
      {
        id: "1418",
        name: "Yucuaiqu\xEDn",
        cantons: 9,
        postalCode: "03104"
      }
    ]
  }
];

// src/helpers/Location.js
function indexById(items) {
  const index = /* @__PURE__ */ Object.create(null);
  for (const item of items) index[item.id] = item;
  return index;
}
var departmentIndex = indexById(territory_default);
var municipalityIndex = /* @__PURE__ */ Object.create(null);
var districtIndex = /* @__PURE__ */ Object.create(null);
territory_default.forEach((department) => {
  department.municipalities.forEach((municipality) => {
    municipalityIndex[municipality.id] = municipality;
    municipality.districts.forEach((district) => {
      districtIndex[district.id] = district;
    });
  });
});
var legacyIndex = indexById(elsalvador_default);
function copy(value) {
  return JSON.parse(JSON.stringify(value));
}
function requireEntry(index, id, kind) {
  const entry = index[id];
  if (!entry || entry.id !== id) throw new Error("The " + kind + " code sent is invalid");
  return entry;
}
function getDepartments() {
  return territory_default.map(
    ({ id, name, departmentalCapital, ISO, expansion }) => ({ id, name, departmentalCapital, ISO, expansion })
  );
}
function getCurrentMunicipalities(departmentId) {
  return copy(requireEntry(departmentIndex, departmentId, "department").municipalities);
}
function getDistricts(municipalityId) {
  return copy(requireEntry(municipalityIndex, municipalityId, "municipality").districts);
}
function getDistrict(districtId) {
  const district = districtIndex[districtId];
  return district && district.id === districtId ? copy(district) : null;
}
function getLegacyMunicipalities(departmentId) {
  return copy(requireEntry(legacyIndex, departmentId, "department").cities);
}
function getMunicipalities(departmentId) {
  return getLegacyMunicipalities(departmentId);
}

// src/core/torogoz.js
var validators = {
  [typeDocuments_default.DUI]: validateDUI,
  [typeDocuments_default.NIT]: validateNIT,
  [typeDocuments_default.NRC]: validateNrcFormat,
  [typeDocuments_default.LICENCIA]: validateLicense
};
var Torogoz = class {
  static validateDocument(data) {
    if (!data) throw new Error("You must send a document type and number");
    const { typeDocument, document } = data;
    if (typeof typeDocument !== "string" || !Object.prototype.hasOwnProperty.call(validators, typeDocument)) {
      throw new Error("A valid document type was not sent");
    }
    if (document === void 0) throw new Error("You must send a document number");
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
    return getDepartments();
  }
  /** @deprecated Use getCurrentMunicipalities para la división vigente. */
  static getMunicipalities(departmentId) {
    return getMunicipalities(departmentId);
  }
  static getCurrentMunicipalities(departmentId) {
    return getCurrentMunicipalities(departmentId);
  }
  static getDistricts(municipalityId) {
    return getDistricts(municipalityId);
  }
  static getDistrict(districtId) {
    return getDistrict(districtId);
  }
  /** @deprecated Use getMunicipalities para el catálogo histórico. */
  static getLegacyMunicipalities(departmentId) {
    return getLegacyMunicipalities(departmentId);
  }
};
var torogoz_default = Torogoz;
