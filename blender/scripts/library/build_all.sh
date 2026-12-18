#!/usr/bin/env bash
# Rebuild every library GLB, then meshopt-compress copies. Needs: pip install bpy; npm i @gltf-transform/cli
# usage: build_all.sh OUTDIR   (plain GLBs land in OUTDIR, compressed in OUTDIR/meshopt)
set -e
cd "$(dirname "$0")"; OUT=${1:-../../../assets/models/library}; mkdir -p "$OUT/meshopt"
for s in transit vehicles streets nature hawker weather buildings; do python3 $s.py "$OUT" | grep '^OK'; done
for f in "$OUT"/*.glb; do npx gltf-transform meshopt "$f" "$OUT/meshopt/$(basename "$f")" --level high >/dev/null; done
ls -la "$OUT" "$OUT/meshopt"
