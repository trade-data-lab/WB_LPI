#!/usr/bin/env python3
"""Build the dashboard map from Natural Earth 1:50m map units and tiny points."""

import argparse
import json
from pathlib import Path
from urllib.request import urlopen


VERSION = "v5.1.2"
BASE_URL = f"https://raw.githubusercontent.com/nvkelso/natural-earth-vector/{VERSION}/geojson"
UNITS = "ne_50m_admin_0_map_units.geojson"
POINTS = "ne_50m_admin_0_tiny_countries.geojson"
SCALE = 100
OUTPUT = Path(__file__).resolve().parents[1] / "docs" / "data" / "world-map.json"


def source(filename, path):
    if path:
        return json.loads(path.read_bytes())["features"]
    with urlopen(f"{BASE_URL}/{filename}", timeout=40) as response:
        return json.load(response)["features"]


def economy_code(properties):
    if properties["ADM0_A3"] == "KOS":
        return "XKX"
    for key in ("ISO_A3", "ISO_A3_EH", "WB_A3", "ADM0_A3"):
        code = properties.get(key)
        if isinstance(code, str) and len(code) == 3 and code.isalpha():
            return code
    return properties["GU_A3"]


def encode_ring(ring):
    """Quantize to 0.01 degrees and store consecutive longitude/latitude differences."""
    result = []
    last_x, last_y = 0, 0
    for longitude, latitude in ring:
        x, y = round(longitude * SCALE), round(latitude * SCALE)
        if result and (x, y) == (last_x, last_y):
            continue
        result.extend((x - last_x, y - last_y))
        last_x, last_y = x, y
    return result if len(result) >= 8 else []


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--units", type=Path, help="Use a local copy of the pinned map units GeoJSON.")
    parser.add_argument("--points", type=Path, help="Use a local copy of the pinned tiny countries GeoJSON.")
    args = parser.parse_args()

    land = {}
    for feature in source(UNITS, args.units):
        code = economy_code(feature["properties"])
        if code == "ATA":
            continue
        geometry = feature["geometry"]
        polygons = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
        for shell, *holes in polygons:
            outer = encode_ring(shell)
            if outer:
                inner = [encoded for ring in holes if (encoded := encode_ring(ring))]
                land.setdefault(code, []).append([outer, *inner])

    markers = []
    for feature in source(POINTS, args.points):
        longitude, latitude = feature["geometry"]["coordinates"]
        markers.append([economy_code(feature["properties"]), round(longitude * SCALE), round(latitude * SCALE)])

    asset = {"source": "Natural Earth 1:50m", "version": VERSION, "coordinateScale": SCALE,
             "geometries": land, "points": markers}
    OUTPUT.write_text(json.dumps(asset, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{OUTPUT.name}: {len(land)} map units, {len(markers)} points, {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
