"""Frame-friendly 'lite' versions: planar-dissolve + collapse-decimate each root to a triangle budget,
join meshes per root+material (fewer draw calls), flat colours (textures dropped), re-export.
usage: python lite.py OUTDIR file1.glb file2.glb ..."""
import bpy, bmesh, sys, os, math
sys.path.insert(0, os.path.dirname(__file__)); import kl

BUDGET = {"bus": 1800, "train": 2200, "lrt": 2200, "station": 5000, "viaduct": 3500, "tod": 3000, "g3": 4500, "bridge": 3000, "city_map": 9000,
          "sedan": 500, "bike": 700, "rider": 700, "ped": 450, "tree": 700, "palm": 700, "flora": 3500, "shophouse": 1800, "shoplot": 2500, "flat": 2500,
          "residential": 3500, "hub": 4000, "interchange": 2500}

def budget_for(fname, n_roots):
    for k, v in BUDGET.items():
        if k in fname: return v
    return 2500

def lite(path, outdir):
    kl.reset()
    bpy.ops.import_scene.gltf(filepath=path)
    fname = os.path.basename(path)[:-4]
    roots = [o for o in bpy.context.scene.objects if o.parent is None]
    total = budget_for(fname, len(roots))
    pack = any(k in fname for k in ("pack", "pair", "flora", "residential", "street_life", "rain", "towers", "tod", "pedestrians", "shophouse_row", "cars", "furniture", "tree", "shared"))
    def root_tris(r): return sum(len(o.data.polygons) for o in [r] + list(r.children_recursive) if o.type == "MESH")
    allt = sum(root_tris(r) for r in roots) or 1
    before = after = 0
    out_roots = []
    for r in roots:
        meshes = [o for o in [r] + list(r.children_recursive) if o.type == "MESH"]
        by_mat = {}
        for o in meshes:
            bpy.context.view_layer.objects.active = o
            for s in list(o.material_slots):
                m = s.material
                if m and m.use_nodes:   # flat colour only
                    for l in list(m.node_tree.links):
                        if l.to_socket.name == "Base Color" and l.from_node.type == "TEX_IMAGE": m.node_tree.links.remove(l)
            o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = o.matrix_world.Identity(4)
            by_mat.setdefault(o.material_slots[0].material if o.material_slots else None, []).append(o)
        per_root = max((total if pack else total * (sum(len(o.data.polygons) for ol in by_mat.values() for o in ol)) / allt), 30)
        tris = sum(len(o.data.polygons) for ol in by_mat.values() for o in ol)
        before += tris
        rname = r.name
        newroot = bpy.data.objects.new(rname + '_', None); bpy.context.scene.collection.objects.link(newroot)
        for m, ol in by_mat.items():
            ol = [o for o in ol if o.name in bpy.data.objects]
            for o in bpy.context.scene.objects: o.select_set(False)
            for o in ol: o.select_set(True)
            bpy.context.view_layer.objects.active = ol[0]
            for o in ol:
                if o.data.users > 1: o.data = o.data.copy()
            if len(ol) > 1: bpy.ops.object.join()
            ob = bpy.context.view_layer.objects.active; ob.name = f"{rname}__{m.name if m else 'none'}"; ob.parent = newroot
            bpy.ops.object.mode_set(mode="OBJECT") if False else None
            if ob.data.users > 1: ob.data = ob.data.copy()
            bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free()
            mod = ob.modifiers.new("d", "DECIMATE"); mod.decimate_type = "DISSOLVE"; mod.angle_limit = math.radians(4)
            bpy.ops.object.modifier_apply(modifier=mod.name)
        # collapse to budget across the root
        cur = sum(len(o.data.polygons) for o in newroot.children)
        ratio = min(1.0, per_root / max(1, cur))
        if ratio < 0.98:
            for o in newroot.children:
                bpy.context.view_layer.objects.active = o
                mod = o.modifiers.new("c", "DECIMATE"); mod.decimate_type = "COLLAPSE"; mod.ratio = ratio; mod.use_collapse_triangulate = True
                bpy.ops.object.modifier_apply(modifier=mod.name)
        after += sum(len(o.data.polygons) for o in newroot.children); newroot.name = rname; out_roots.append(newroot)
    # no tiny leftover: remove empty meshes
    os.makedirs(outdir, exist_ok=True); dst = os.path.join(outdir, os.path.basename(path))
    for o in bpy.context.scene.objects: o.select_set(False)
    for r in out_roots:
        r.select_set(True)
        for c in r.children_recursive: c.select_set(True)
    bpy.ops.export_scene.gltf(filepath=dst, export_format="GLB", use_selection=True, export_yup=True, export_apply=True, export_cameras=False, export_lights=False)
    print(f"LITE {fname}: {before} -> {after} tris, {os.path.getsize(path)//1024} -> {os.path.getsize(dst)//1024} KB")

if __name__ == "__main__":
    for p in sys.argv[2:]: lite(p, sys.argv[1])
