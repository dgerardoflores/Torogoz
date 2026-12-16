#!/usr/bin/env python3
"""Importa la transcripción MIT del Excel y las rutas de los esquemas de referencia."""
import argparse
import json
from pathlib import Path
from urllib.request import urlopen

REV = "9a01e80d7497f0016ab812553906fc2aa607ab0a"
BASE = f"https://raw.githubusercontent.com/xaviigna/openfactura/{REV}/packages/dte/src"
SCHEMAS = ["fe-f-v2", "fe-ccf-v4", "fe-nr-v4", "fe-nc-v4", "fe-nd-v4",
           "fe-cr-v2", "fe-cl-v2", "fe-dcl-v2", "fe-fex-v3", "fe-fse-v2", "fe-cd-v2"]
FIELDS = {
    "ambiente": "001", "tipoDte": "002", "tipoModelo": "003", "tipoOperacion": "004",
    "tipoContingencia": "005", "departamento": "012", "municipio": "013", "distrito": "008",
    "tipoEstablecimiento": "009", "tipoServicio": "010", "tipoItem": "011",
    "uniMedida": "014", "codTributo": "015", "condicionOperacion": "016", "plazo": "018",
    "codActividad": "019", "codPais": "020", "codDocAsociado": "021",
    "tipoDoc": "022", "tipoGeneracion": "007", "tipoPersona": "029",
    "codIncoterms": "031", "codDomiciliado": "032", "tipoRegimen": "033",
    "regimen": "028", "recintoFiscal": "027", "codigoRetencionMH": "006"
}

def nullable_paths(schema, fields):
    """Collect nullable nodes along catalog paths from the pinned JSON schema."""
    result = set()

    def nullable(node):
        types = node.get("type", [])
        return types == "null" or isinstance(types, list) and "null" in types

    for field in fields:
        node, prefix = schema, []
        for segment in field["path"]:
            array = segment.endswith("[]")
            key = segment[:-2] if array else segment
            node = node["properties"][key]
            prefix.append(key)
            if nullable(node):
                result.add(".".join(prefix))
            if array:
                prefix[-1] += "[]"
                node = node["items"]
                if nullable(node):
                    result.add(".".join(prefix))
    return sorted(result)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", type=Path, help="Directorio local con JSON de referencia")
    args = parser.parse_args()

    def load(path, local):
        if args.source_dir:
            return json.loads((args.source_dir / local).read_text(encoding="utf-8"))
        with urlopen(BASE + "/" + path, timeout=30) as response:
            return json.load(response)

    cats = load("catalogs/data/catalogs.json", "catalogs.json")
    activity = load("catalogs/data/actividades.json", "actividades.json")
    cats[activity["id"]] = activity
    if set(cats) != {f"CAT-{i:03}" for i in range(1, 34)}:
        raise ValueError("Conjunto inesperado de catálogos")
    rules = {}
    for name in SCHEMAS:
        schema = load(f"schemas/{name}.json", f"schemas/{name}.json")
        code = schema["properties"]["identificacion"]["properties"]["tipoDte"]["const"]
        fields = []

        def walk(node, path):
            if not isinstance(node, dict):
                return
            for key, prop in node.get("properties", {}).items():
                child = path + [key]
                catalog = FIELDS.get(key)
                if key == "tipoDocumento" and path and path[0] in ("emisor", "receptor"):
                    catalog = "022"
                if key == "codigo" and "pagos[]" in path:
                    catalog = "017"
                if key == "codigo" and "tributos[]" in path:
                    catalog = "015"
                if key == "tributos" and prop.get("items", {}).get("type") == "string":
                    catalog = "015"
                    child = child[:-1] + [key + "[]"]
                if catalog:
                    types = prop.get("type", "")
                    types = types if isinstance(types, list) else [types]
                    if "array" in types and key != "tributos":
                        catalog = None
                    if catalog:
                        fields.append({"path": child, "catalog": "CAT-" + catalog,
                                       "number": "integer" in types or "number" in types})
                if isinstance(prop, dict):
                    walk(prop, path + [key])
            if isinstance(node.get("items"), dict):
                walk(node["items"], path[:-1] + [path[-1] + "[]"] if path else path)

        walk(schema, [])
        rules[code] = {"schema": name, "fields": fields, "nullablePaths": nullable_paths(schema, fields)}
    out = Path(__file__).resolve().parent.parent / "src/assets/dte"
    out.mkdir(parents=True, exist_ok=True)
    territory = json.loads((out.parent / "json/territory.json").read_text(encoding="utf-8"))
    territory_map = {"00-00": "00"}
    for department in territory:
        for municipality in department["municipalities"]:
            for district in municipality["districts"]:
                territory_map[department["id"] + "-" + district["code"]] = municipality["code"]
    for filename, value in [("catalogs.json", dict(sorted(cats.items()))), ("rules.json", dict(sorted(rules.items()))),
                            ("territory-map.json", dict(sorted(territory_map.items())))]:
        (out / filename).write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

if __name__ == "__main__":
    main()
