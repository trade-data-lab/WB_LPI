#!/usr/bin/env python3
"""Snapshot public World Bank LPI datasets and their source metadata."""

import argparse
import hashlib
import io
import json
import time
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs" / "data"
ARCHIVE = ROOT / "data" / "source"
API = "https://data360api.worldbank.org/data360"
COUNTRIES = "https://api.worldbank.org/v2/country?format=json&per_page=400"
SURVEY_BULK = "https://databank.worldbank.org/data/download/LPI_CSV.zip"
DATASETS = {"WB_LPI": (7, {2007, 2010, 2012, 2014, 2016, 2018, 2023}),
            "WB_LPI_20": (21, {2023, 2024})}


def download(url):
    request = Request(url, headers={"User-Agent": "WB-LPI-research-dashboard/1.0"})
    for attempt in range(3):
        try:
            with urlopen(request, timeout=45) as response:
                return response.read()
        except (HTTPError, URLError, TimeoutError) as error:
            if attempt == 2 or (isinstance(error, HTTPError) and error.code < 429):
                raise
            time.sleep(2 ** (attempt + 1))


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_bytes(data)
    temporary.replace(path)


def json_bytes(data):
    return (json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n").encode()


def view_bytes(dataset, snapshot):
    """Keep the dimensions required by the dashboard's country-level explorer."""
    raw = json.loads(snapshot)
    columns = {field: index for index, field in enumerate(raw["fields"])}
    fields = ["INDICATOR", "REF_AREA", "TIME_PERIOD", "OBS_VALUE", "UNIT_MEASURE", "UNIT_MULT"]
    fields += ["METRIC"] if dataset == "WB_LPI_20" else ["COMP_BREAKDOWN_1", "COMP_BREAKDOWN_2"]
    indices = [columns[field] for field in fields]
    rows = []
    for row in raw["rows"]:
        if dataset == "WB_LPI" and row[columns["INDICATOR"]] == "LPI_OVR" and row[columns["COMP_BREAKDOWN_1"]] != "_T":
            continue  # The six components also appear as their own indicators.
        rows.append([row[index] for index in indices])
    return json_bytes({"sourceSha256": hashlib.sha256(snapshot).hexdigest(), "fields": fields, "rows": rows})


def fetch_dataset(dataset, expected_indicators, expected_years):
    endpoint = f"{API}/data?{urlencode({'DATABASE_ID': dataset})}"
    rows, seen = [], set()
    total = None
    while total is None or len(rows) < total:
        payload = json.loads(download(f"{endpoint}&skip={len(rows)}"))
        count, page = int(payload["count"]), payload["value"]
        if not page or (total is not None and total != count):
            raise ValueError(f"{dataset}: incomplete or changing pagination at row {len(rows)}")
        total = count
        for row in page:
            key = json.dumps(row, sort_keys=True, ensure_ascii=False)
            if key in seen or row["DATABASE_ID"] != dataset:
                raise ValueError(f"{dataset}: duplicate or unexpected row at offset {len(rows)}")
            seen.add(key)
        rows.extend(page)
    years = sorted({int(row["TIME_PERIOD"]) for row in rows if row.get("OBS_VALUE") is not None})
    indicators = sorted({row["INDICATOR"] for row in rows if row.get("OBS_VALUE") is not None})
    areas = {row["REF_AREA"] for row in rows if row.get("OBS_VALUE") is not None}
    if len(rows) != total or not expected_years.issubset(years) or len(indicators) < expected_indicators or len(areas) < 130:
        raise ValueError(f"{dataset}: unexpected coverage: {len(rows)} rows, {len(areas)} areas, {years}, {indicators}")
    rows.sort(key=lambda row: (row["INDICATOR"], row["TIME_PERIOD"], row["REF_AREA"], json.dumps(row, sort_keys=True)))
    keys = sorted({key for row in rows for key in row})
    snapshot = json_bytes({"fields": keys, "rows": [[row.get(key) for key in keys] for row in rows]})
    summary = {"rows": total, "areaCodes": len(areas), "years": years, "indicators": indicators,
               "sha256": hashlib.sha256(snapshot).hexdigest(), "source": endpoint}
    return snapshot, summary


def main():
    # Collect each primary dataset completely before updating its published snapshot.
    manifests, failures = {}, []
    for dataset, (expected_indicators, expected_years) in DATASETS.items():
        try:
            snapshot, summary = fetch_dataset(dataset, expected_indicators, expected_years)
            view = view_bytes(dataset, snapshot)
            save(SITE / f"{dataset}.json", snapshot)
            save(SITE / f"{dataset}-view.json", view)
            manifests[dataset] = summary
            print(f"{dataset}: {summary['rows']} rows, {summary['areaCodes']} area codes, {len(summary['indicators'])} indicators", flush=True)
        except (HTTPError, URLError, TimeoutError, ValueError, KeyError, TypeError) as error:
            failures.append(dataset)
            print(f"{dataset}: {error}", flush=True)
        try:
            indicator_url = f"{API}/indicators?{urlencode({'datasetId': dataset})}"
            metadata = json.loads(download(indicator_url))
            if not metadata:
                raise ValueError("empty metadata response")
            save(ARCHIVE / f"{dataset}_indicators.json", json_bytes(metadata))
        except (HTTPError, URLError, TimeoutError, ValueError) as error:
            print(f"{dataset} indicator metadata: {error}", flush=True)

    try:
        countries = json.loads(download(COUNTRIES))
        if len(countries[1]) < 210:
            raise ValueError("unexpected World Bank country list size")
        areas = {item["id"]: {"name": item["name"], "iso2": item["iso2Code"],
                              "aggregate": item["region"]["id"] == "NA", "region": item["region"]["value"],
                              "income": item["incomeLevel"]["value"]} for item in countries[1]}
        save(SITE / "world-bank-areas.json", json_bytes(areas))
    except (HTTPError, URLError, TimeoutError, ValueError, KeyError, TypeError, IndexError) as error:
        print(f"World Bank country classifications: {error}", flush=True)

    try:
        bulk = download(SURVEY_BULK)
        with zipfile.ZipFile(io.BytesIO(bulk)) as archive:
            if not any(name.lower().endswith(".csv") for name in archive.namelist()) or archive.testzip() is not None:
                raise ValueError("invalid survey archive")
        save(ARCHIVE / "LPI_CSV.zip", bulk)
        print(f"Historical DataBank CSV archive: {len(bulk)} bytes", flush=True)
    except (HTTPError, URLError, TimeoutError, ValueError, zipfile.BadZipFile) as error:
        print(f"Historical DataBank CSV archive: {error}", flush=True)

    manifest = SITE / "manifest.json"
    if manifests:
        previous = json.loads(manifest.read_text()) if manifest.exists() else {}
        timestamp = datetime.now(timezone.utc).isoformat(timespec="seconds")
        previous.update({key: {**summary, "retrievedAt": timestamp} for key, summary in manifests.items()})
        save(manifest, json_bytes(previous))
    if failures:
        raise SystemExit(f"Collection incomplete: {', '.join(failures)}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-views", action="store_true", help="Build explorer files from the saved snapshots without network access.")
    if parser.parse_args().build_views:
        for dataset in DATASETS:
            snapshot = (SITE / f"{dataset}.json").read_bytes()
            save(SITE / f"{dataset}-view.json", view_bytes(dataset, snapshot))
    else:
        main()
