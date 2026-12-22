"""Draws public/map/burgas.svg, the self-hosted map on the apartment page.

    pip install pyarrow shapely
    python scripts/generate-map.py

Reads OpenStreetMap data from the public Overture Maps release (no key needed) and draws it in the site's
colours. Names and the pin are HTML on top of it (src/components/site/city-map.tsx), so BOUNDS must match
MAP_BOUNDS in src/lib/map.ts. Data licence: ODbL; the page credits OpenStreetMap under the map.
"""
import json
import math
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pyarrow.compute as pc
import pyarrow.fs as fs
import pyarrow.parquet as pq
import shapely
from shapely.geometry import box
from shapely.ops import unary_union

RELEASE = "2026-12-16.0"
WEST, SOUTH, EAST, NORTH = BOUNDS = (27.4625, 42.4893, 27.489, 42.4992)

KX = 111_320 * math.cos(math.radians((SOUTH + NORTH) / 2))  # metres per degree
KY = 111_320
W, H = round((EAST - WEST) * KX), round((NORTH - SOUTH) * KY)
FRAME = box(-20, -20, W + 20, H + 20)
s3 = fs.S3FileSystem(anonymous=True, region="us-west-2")


def load(theme, kind):
    """Features inside BOUNDS as (geometry in metres, properties)."""
    root = f"overturemaps-us-west-2/release/{RELEASE}/theme={theme}/type={kind}/"
    paths = [f.path for f in s3.get_file_info(fs.FileSelector(root)) if f.path.endswith(".parquet")]

    def groups(path):
        meta = pq.ParquetFile(s3.open_input_file(path)).metadata
        col = {meta.schema.column(i).path: i for i in range(meta.num_columns)}
        found = []
        for g in range(meta.num_row_groups):
            x0, x1, y0, y1 = (meta.row_group(g).column(col[f"bbox.{k}"]).statistics for k in ("xmin", "xmax", "ymin", "ymax"))
            if x0.min <= EAST and x1.max >= WEST and y0.min <= NORTH and y1.max >= SOUTH:
                found.append(g)
        return path, found

    with ThreadPoolExecutor(32) as pool:
        hits = [h for h in pool.map(groups, paths) if h[1]]
    out = []
    for path, found in hits:
        file = pq.ParquetFile(s3.open_input_file(path))
        columns = [c for c in ("geometry", "bbox", "names", "subtype", "class") if c in file.schema_arrow.names]
        table = file.read_row_groups(found, columns=columns)
        b = table["bbox"]
        keep = pc.and_(
            pc.and_(pc.less_equal(pc.struct_field(b, "xmin"), EAST), pc.greater_equal(pc.struct_field(b, "xmax"), WEST)),
            pc.and_(pc.less_equal(pc.struct_field(b, "ymin"), NORTH), pc.greater_equal(pc.struct_field(b, "ymax"), SOUTH)),
        )
        for row in table.filter(keep).to_pylist():
            g = shapely.make_valid(shapely.from_wkb(row["geometry"]))
            g = shapely.transform(g, lambda p: (p - (WEST, NORTH)) * (KX, -KY)).intersection(FRAME)
            if not g.is_empty:
                out.append((g, {"name": (row.get("names") or {}).get("primary"), "subtype": row.get("subtype"), "class": row.get("class")}))
    return out


def path(geometries, tolerance):
    """One SVG path, in whole metres with relative moves to keep the file small."""
    d = []

    def line(coords, close):
        pts = []
        for x, y in coords:
            p = (round(x), round(y))
            if not pts or p != pts[-1]:
                pts.append(p)
        if len(pts) < (4 if close else 2):
            return
        x, y = pts[0]
        seg = f"M{x} {y}l"
        body = []
        for nx, ny in pts[1:-1] if close else pts[1:]:
            body.append(f"{nx - x} {ny - y}")
            x, y = nx, ny
        d.append(seg + " ".join(body).replace(" -", "-") + ("z" if close else ""))

    def walk(g):
        if g.geom_type == "Polygon":
            for ring in (g.exterior, *g.interiors):
                line(ring.coords, True)
        elif g.geom_type == "LineString":
            line(g.coords, False)
        elif hasattr(g, "geoms"):
            for part in g.geoms:
                walk(part)

    for g in geometries:
        walk(g.simplify(tolerance))
    return "".join(d)


def main():
    water, land, use = load("base", "water"), load("base", "land"), load("base", "land_use")
    buildings, roads, infra = load("buildings", "building"), load("transportation", "segment"), load("base", "infrastructure")
    area = lambda g: g.geom_type in ("Polygon", "MultiPolygon", "GeometryCollection")
    of = lambda items, *classes: [g for g, p in items if p["class"] in classes]

    sea = unary_union([g for g in of(water, "ocean", "bay", "sea") if area(g)])
    beach = unary_union(of(land, "beach", "sand"))
    parks = unary_union(of(use, "park", "garden") + of(land, "wood", "forest")).buffer(0)
    pier = [g for g, p in infra if p["class"] == "pier"]
    rail = [g for g, p in roads if p["subtype"] == "rail"]
    main_roads = of(roads, "trunk", "primary", "secondary", "tertiary")
    streets = of(roads, "residential", "unclassified", "unknown", "living_street")
    walks = of(roads, "pedestrian")
    paths = [g for g in of(roads, "footway", "path", "cycleway") if g.length > 25 and g.intersects(parks)]
    squares = of(use, "pedestrian", "plaza")
    # The two main walking streets. Part of Aleksandrovska has no name on its line, only on the area around it.
    main_walk = unary_union([g for g, p in use if p["name"] == "Александровска"]).buffer(3)
    walking = [g for g, p in roads if p["class"] == "pedestrian" and (
        p["name"] in ("Александровска", "Алеко Богориди") or (not p["name"] and g.length > 30 and g.intersection(main_walk).length > g.length * 0.8))]

    piers = "".join(f'<path d="{path([g], 0.5)}"/>' for g in pier if not area(g))
    pier_areas = path([g for g in pier if area(g)], 0.5)
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<!-- Map data © OpenStreetMap contributors (ODbL), via Overture Maps {RELEASE}. Drawn by scripts/generate-map.py -->
<defs><pattern id="x" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M3 3l8 8M11 3l-8 8" stroke="#3456a8" stroke-opacity=".42" stroke-width="1.8" stroke-linecap="round"/></pattern></defs>
<path fill="#f4f4f1" d="M0 0h{W}v{H}H0z"/>
<path fill="#eef2fb" d="{path([parks], 1.5)}"/><path fill="url(#x)" d="{path([parks], 1.5)}"/>
<path fill="#1f3c88" d="{path([sea], 1)}"/>
<path fill="#dfe0d9" d="{path([beach], 1)}"/>
<path fill="#b7c6ea" d="{path([g for g, _ in buildings if g.area > 30], 1)}"/>
<path fill="#fff" d="{path(squares, 1)}"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path stroke="#fff" stroke-width="3" d="{path(paths, 1.5)}"/>
<path stroke="#fff" stroke-width="7" d="{path(streets, 1)}"/>
<path stroke="#c8cac1" stroke-width="15" d="{path(main_roads, 1)}"/><path stroke="#fff" stroke-width="12" d="{path(main_roads, 1)}"/>
<path stroke="#fff" stroke-width="13" d="{path(walks, 1)}"/>
<path stroke="#8a8e82" stroke-width="1.5" d="{path(rail, 1)}"/>
<path stroke="#fff" stroke-width="20" d="{path(walking, 1)}"/><path stroke="#1f3c88" stroke-width="15" d="{path(walking, 1)}"/>
<path stroke="#fff" stroke-width="2.6" stroke-dasharray="11 10" d="{path(walking, 1)}"/>
<g stroke="#f4f4f1" stroke-width="8">{piers}</g></g>
<path fill="#f4f4f1" d="{pier_areas}"/>
</svg>
"""
    target = Path(__file__).resolve().parent.parent / "public/map/burgas.svg"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(svg, encoding="utf-8")
    print(json.dumps({"size": [W, H], "bytes": len(svg.encode())}))


if __name__ == "__main__":
    main()
