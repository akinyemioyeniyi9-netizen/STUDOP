"""Validate the generated SBOM against upstream CycloneDX 1.6.2 and reconcile its graph."""
import copy
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen
from collections import defaultdict
from jsonschema import Draft7Validator
from referencing import Registry, Resource

EVIDENCE = Path("evidence-ci")
PIN = "e833d732337dd33aceb45ff1991f896796f1e5e7"
SCHEMAS = {
    "bom-1.6.schema.json": "b6c096a999d6ee9e408a9c3ae6c6227d6981c9ba",
    "spdx.schema.json": "3406c45c026bdf2ba000d8e42d008a807587b226",
    "jsf-0.82.schema.json": "f46bfb1e52731ad1280123ff3e2bd29bd18d4bc2",
}

def load_validator():
    schemas = {}
    for name, expected in SCHEMAS.items():
        url = f"https://raw.githubusercontent.com/CycloneDX/specification/{PIN}/schema/{name}"
        with urlopen(url, timeout=30) as response:
            raw = response.read(2_000_001)
        if len(raw) > 2_000_000:
            raise ValueError("Unexpected schema size")
        git_hash = hashlib.sha1(f"blob {len(raw)}\0".encode() + raw).hexdigest()
        if git_hash != expected:
            raise ValueError(f"Upstream schema integrity mismatch: {name}")
        schemas[name] = json.loads(raw)
    registry = Registry()
    for schema in schemas.values():
        resource = Resource.from_contents(schema)
        registry = registry.with_resource(schema["$id"], resource)
        if schema["$id"].startswith("http://"):
            registry = registry.with_resource(schema["$id"].replace("http://","https://",1), resource)
    bom = schemas["bom-1.6.schema.json"]
    Draft7Validator.check_schema(bom)
    return Draft7Validator(bom, registry=registry)

def reconcile(bom, roots):
    expected = {}
    edges = defaultdict(set)
    stack = [(root["name"], root, None) for root in roots]
    while stack:
        name, node, parent = stack.pop()
        ref = f'{name}@{node["version"]}'
        expected[ref] = (name, node["version"])
        edges[ref]
        if parent:
            edges[parent].add(ref)
        for field in ("dependencies", "devDependencies", "optionalDependencies"):
            stack.extend((key, child, ref) for key, child in node.get(field, {}).items())
    actual = {c["bom-ref"]: (c["name"], c["version"]) for c in bom["components"]}
    if len(actual) != len(bom["components"]) or actual != expected:
        raise ValueError("Component inventory mismatch or duplicate references")
    actual_edges = {}
    for entry in bom["dependencies"]:
        ref, children = entry["ref"], entry["dependsOn"]
        if ref in actual_edges or len(set(children)) != len(children):
            raise ValueError("Duplicate dependency reference")
        if ref not in actual or any(child not in actual for child in children):
            raise ValueError("Dangling dependency reference")
        actual_edges[ref] = set(children)
    if actual_edges != dict(edges):
        raise ValueError("Dependency graph mismatch")
    return len(actual), sum(map(len, actual_edges.values()))

def main():
    raw = (EVIDENCE / "sbom.cdx.json").read_bytes()
    bom = json.loads(raw)
    roots = json.loads((EVIDENCE / "dependencies.json").read_bytes())
    validator = load_validator()
    validator.validate(bom)
    components, edges = reconcile(bom, roots)
    # Negative controls: prove the official validator and graph check reject defects.
    invalid = copy.deepcopy(bom)
    invalid["bomFormat"] = "INVALID"
    if validator.is_valid(invalid):
        raise RuntimeError("Schema validator accepted invalid BOM format")
    invalid = copy.deepcopy(bom)
    invalid["components"].pop()
    try:
        reconcile(invalid, roots)
    except ValueError:
        pass
    else:
        raise RuntimeError("Graph validator accepted missing component")
    invalid = copy.deepcopy(bom)
    invalid["dependencies"][0]["dependsOn"].append("missing@0.0.0")
    try:
        reconcile(invalid, roots)
    except ValueError:
        pass
    else:
        raise RuntimeError("Graph validator accepted dangling edge")
    report = {"schema":"CycloneDX 1.6.2", "schemaCommit":PIN, "schemaGitBlobs":SCHEMAS,
              "schemaValidation":"PASS", "graphReconciliation":"PASS",
              "components":components, "edges":edges, "negativeControlsPassed":3,
              "sbomSha256":hashlib.sha256(raw).hexdigest(),
              "scope":"pnpm reported workspace dependency graph; not a platform-independent or final browser-bundle inventory"}
    (EVIDENCE / "sbom-validation.json").write_text(json.dumps(report, indent=2)+"\n")
    print(json.dumps(report))

if __name__ == "__main__":
    main()
