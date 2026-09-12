// Geometry is shared by the module worker and the Node validation script.
import Module from './manifold.js';
import './imagetracer.js';

const hex = (c) => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const rgb = (s) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const distance = (a, b) => a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0);

function quantize(raster, settings) {
  const { width, height } = raster;
  const data = new Uint8ClampedArray(raster.data);
  // Remove only light background connected to the image boundary, retaining white logo details.
  if (settings.source === 'image' && settings.strip) {
    const seen = new Uint8Array(width * height), queue = [];
    const add = (i) => {
      if (i < 0 || i >= seen.length || seen[i]) return;
      seen[i] = 1;
      const p = i * 4;
      if (data[p + 3] < 128 || Math.min(data[p], data[p + 1], data[p + 2]) > 220) queue.push(i);
    };
    for (let x = 0; x < width; x++) { add(x); add((height - 1) * width + x); }
    for (let y = 0; y < height; y++) { add(y * width); add(y * width + width - 1); }
    for (let q = 0; q < queue.length; q++) {
      const i = queue[q]; data[i * 4 + 3] = 0;
      if (i % width) add(i - 1);
      if (i % width < width - 1) add(i + 1);
      add(i - width); add(i + width);
    }
  }
  const samples = [];
  for (let p = 0; p < data.length; p += 4) if (data[p + 3] > 128) samples.push([data[p], data[p + 1], data[p + 2]]);
  if (samples.length < 8) throw new Error('Artwork kosong. Coba matikan hapus latar atau pilih gambar lain.');
  let colors = raster.palette?.map(rgb);
  if (!colors) {
    const histogram = new Map();
    for (const color of samples) {
      const key = color.map(c => Math.round(c / 16)).join(',');
      const entry = histogram.get(key) || { color, count: 0 }; entry.count++; histogram.set(key, entry);
    }
    const candidates = [...histogram.values()].sort((a, b) => b.count - a.count);
    colors = [candidates[0].color];
    while (colors.length < settings.colorCount && colors.length < candidates.length) {
      const next = candidates.reduce((best, c) => {
        const score = Math.min(...colors.map(p => distance(c.color, p))) * Math.sqrt(c.count);
        return score > best.score ? { score, color: c.color } : best;
      }, { score: 0, color: colors[0] });
      if (next.score < 1) break;
      colors.push(next.color);
    }
    for (let iteration = 0; iteration < 6; iteration++) {
      const sums = colors.map(() => [0, 0, 0, 0]);
      for (const color of samples) {
        let winner = 0;
        colors.forEach((c, i) => { if (distance(color, c) < distance(color, colors[winner])) winner = i; });
        color.forEach((v, i) => sums[winner][i] += v); sums[winner][3]++;
      }
      colors = colors.map((c, i) => sums[i][3] ? sums[i].slice(0, 3).map(v => Math.round(v / sums[i][3])) : c);
    }
  }
  colors = [...new Map(colors.map(c => [hex(c), c])).values()];
  for (let p = 0; p < data.length; p += 4) {
    if (data[p + 3] <= 128) { data.set([0, 0, 0, 0], p); continue; }
    const color = [data[p], data[p + 1], data[p + 2]];
    let winner = 0;
    colors.forEach((c, i) => { if (distance(color, c) < distance(color, colors[winner])) winner = i; });
    data.set([...colors[winner], 255], p);
  }
  return { data, width, height, colors };
}

function contour(path) {
  const points = [];
  for (const s of path.segments) {
    points.push([s.x1, -s.y1]);
    if (s.type === 'Q') {
      for (let j = 1; j < 5; j++) {
        const t = j / 5, u = 1 - t;
        points.push([u*u*s.x1 + 2*u*t*s.x2 + t*t*s.x3, -(u*u*s.y1 + 2*u*t*s.y2 + t*t*s.y3)]);
      }
    }
  }
  return points;
}

function serialize(solid) {
  if (solid.status() !== 'NoError' || solid.isEmpty()) throw new Error('Geometri tidak valid. Kurangi detail artwork atau tambah bingkai.');
  const mesh = solid.getMesh(), positions = new Float32Array(mesh.numVert * 3);
  for (let i = 0; i < mesh.numVert; i++) positions.set(mesh.vertProperties.subarray(i * mesh.numProp, i * mesh.numProp + 3), i * 3);
  return { positions, indices: new Uint32Array(mesh.triVerts) };
}

export async function buildModel(raster, s) {
  const lib = await Module(); lib.setup();
  const { CrossSection: CS, Manifold: M } = lib;
  const q = quantize(raster, s);
  const pal = [{ r: 0, g: 0, b: 0, a: 0 }, ...q.colors.map(([r, g, b]) => ({ r, g, b, a: 255 }))];
  const traced = globalThis.ImageTracer.imagedataToTracedata(q, {
    pal, colorsampling: 0, colorquantcycles: 1, numberofcolors: pal.length,
    pathomit: 3, ltres: 0.7, qtres: 0.7, rightangleenhance: false,
  });
  if (traced.layers.reduce((n,layer)=>n+layer.length,0)>1800) throw new Error('Artwork terlalu rumit. Kurangi jumlah warna atau gunakan gambar dengan detail lebih sederhana.');
  let regions = [];
  for (let c = 1; c < traced.layers.length; c++) {
    const contours = [];
    for (const path of traced.layers[c]) {
      if (path.isholepath || path.segments.length < 3) continue;
      contours.push(contour(path));
      for (const child of path.holechildren) contours.push(contour(traced.layers[c][child]));
    }
    if (contours.length) {
      const shape = new CS(contours, 'EvenOdd').simplify(0.25);
      if (!shape.isEmpty()) regions.push({ shape, color: hex(q.colors[c - 1]), id: 'art-' + (c - 1) });
    }
  }
  if (!regions.length) throw new Error('Tidak ada bentuk yang bisa dibuat dari artwork ini.');
  // Independent tracing can overlap adjacent colors by a fraction of a pixel.
  // Partition those boundaries before extrusion so 3MF material volumes never overlap.
  let occupied = null;
  regions = regions.map(r => {const shape=occupied?r.shape.subtract(occupied):r.shape;occupied=occupied?occupied.add(shape):shape;return {...r,shape};}).filter(r=>!r.shape.isEmpty());
  const artwork = CS.union(regions.map(r => r.shape));
  const b = artwork.bounds(), w = b.max[0] - b.min[0], h = b.max[1] - b.min[1];
  const center = [-(b.max[0] + b.min[0]) / 2, -(b.max[1] + b.min[1]) / 2];
  const initialScale = (s.size - 2 * (s.border + 1.2)) / Math.max(w, h);
  regions = regions.map(r => ({ ...r, shape: r.shape.translate(center).scale(initialScale) }));
  let silhouette = CS.union(regions.map(r => r.shape));
  // Fill artwork counters only in the backing; the colored lettering retains its holes.
  silhouette = CS.union(silhouette.decompose().map(c => new CS(c.toPolygons()[0], 'EvenOdd')));
  let body;
  const dims = silhouette.bounds(), aw = dims.max[0] - dims.min[0], ah = dims.max[1] - dims.min[1];
  if (s.shape === 'border') {
    body = silhouette.offset(s.border, 'Round', 2, 32);
    // Join disconnected glyphs by short rounded bridges between their nearest boundary points.
    let pieces = body.decompose();
    if(pieces.length>180) throw new Error('Artwork memiliki terlalu banyak bagian kecil. Pilih bentuk Disk atau sederhanakan gambar.');
    while (pieces.length > 1) {
      let best = { d: Infinity, a: null, b: null, i: 1 };
      const first = pieces[0].toPolygons()[0];
      for (let i = 1; i < pieces.length; i++) for (const a of first) for (const b of pieces[i].toPolygons()[0]) {
        const d = distance(a, b); if (d < best.d) best = { d, a, b, i };
      }
      const bridge = CS.hull([CS.circle(1.05, 16).translate(best.a), CS.circle(1.05, 16).translate(best.b)]);
      body = body.add(bridge);
      const next = body.decompose();
      if (next.length >= pieces.length) throw new Error('Bagian artwork terlalu terpisah. Pilih bentuk Pill atau Disk.');
      pieces = next;
    }
  } else if (s.shape === 'disk') body = CS.circle(Math.hypot(aw, ah) / 2 + s.border, 96);
  else if (s.shape === 'square') body = CS.square([Math.max(aw, ah) + s.border * 2, Math.max(aw, ah) + s.border * 2], true).offset(3).offset(-1);
  else if (s.shape === 'pill') body = CS.square([Math.max(1, aw - ah), 1], true).offset(ah / 2 + s.border, 'Round', 2, 64);
  else if (s.shape === 'hexagon') body = CS.circle(Math.hypot(aw, ah) / 2 + s.border + 2, 6);
  else {
    const pts = [];
    for (let i = 0; i < 96; i++) {
      const t = i * 2 * Math.PI / 96;
      pts.push([16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t)]);
    }
    body = new CS(pts, 'EvenOdd').scale(Math.max(aw, ah) / 19 + s.border / 10);
  }
  // Fit the complete artwork inside presets, including the heart's notch and pill ends.
  if(s.shape !== 'border') {
    const required = silhouette.offset(s.border);
    for(let i=0;i<60 && required.subtract(body).area()>.01;i++) body=body.scale(1.06);
  }
  // Size means the actual housing's longest side (without optional hang tab).
  let outer = body.offset(1.2, 'Round', 2, 32);
  const ob = outer.bounds(), factor = s.size / Math.max(ob.max[0] - ob.min[0], ob.max[1] - ob.min[1]);
  body = body.scale(factor); outer = outer.scale(factor);
  regions = regions.map(r => ({ ...r, shape: r.shape.scale(factor) }));
  let capBody = body;
  let bounds = outer.bounds();
  // Find an interior point with the most room for the fixed-size MX plate opening.
  let seat = [0, 0], score = Infinity;
  const seatSquare = CS.square([17.4, 17.4], true);
  for (let y = bounds.min[1]; y <= bounds.max[1]; y += 2) for (let x = bounds.min[0]; x <= bounds.max[0]; x += 2) {
    const missing = seatSquare.translate([x, y]).subtract(body).area();
    const weighted = missing * 100 + Math.hypot(x, y);
    if (weighted < score) { score = weighted; seat = [x, y]; }
  }
  let fits = seatSquare.translate(seat).subtract(body).area() < 0.1;
  if (!fits) {
    // The small stem belongs to the outlined cap; the larger switch plate belongs to the housing.
    // Keeping those footprints separate avoids a rectangular block over the lettering.
    score = Infinity;
    const stemFootprint = CS.circle(3.3, 24);
    for (let y = bounds.min[1]; y <= bounds.max[1]; y += 1.8) for (let x = bounds.min[0]; x <= bounds.max[0]; x += 1.8) {
      const missing = stemFootprint.translate([x,y]).subtract(body).area();
      const weighted = missing*25 + Math.hypot(x,y)*2;
      if(weighted<score){score=weighted;seat=[x,y];}
    }
    seat = seat.map((v, i) => bounds.max[i] - bounds.min[i] >= 22
      ? Math.max(bounds.min[i] + 11, Math.min(bounds.max[i] - 11, v)) : (bounds.min[i] + bounds.max[i]) / 2);
    capBody = capBody.add(stemFootprint.translate(seat));
    body = body.add(CS.square([17.8, 17.8], true).offset(0.8, 'Round', 2, 24).translate(seat));
    outer = body.offset(1.2, 'Round', 2, 32);
    bounds = outer.bounds();
    const correction = s.size / Math.max(bounds.max[0]-bounds.min[0], bounds.max[1]-bounds.min[1]);
    body = body.scale(correction); capBody = capBody.scale(correction); outer = outer.scale(correction);
    regions = regions.map(r => ({...r, shape:r.shape.scale(correction)}));
    seat = seat.map(v => v*correction);
    fits = seatSquare.translate(seat).subtract(body).area() < 0.1;
  }
  const warnings = [];
  if (!fits) warnings.push('Ruang switch MX belum cukup. Perbesar ukuran atau pilih Disk / Round sq. sebelum uji cetak.');
  if (s.size > 75) warnings.push('Cap panjang perlu uji kestabilan saat ditekan di ujung.');
  let cap = capBody.extrude(2.6).translate([0, 0, 10.4]);
  if (fits) {
    const mount = M.cylinder(4.4, 3.1, 3.1, 32).translate([...seat, 6.1]);
    const cross = M.union([
      M.cube([4.3, 1.35, 4.2], true), M.cube([1.35, 4.3, 4.2], true),
    ]).translate([...seat, 8]);
    cap = cap.add(mount).subtract(cross);
  }
  const interior = outer.offset(-1.8);
  let housing = outer.extrude(8.4).subtract(interior.extrude(8).translate([0, 0, 1.8]));
  if (fits) {
    const plate = body.extrude(1.3).translate([0, 0, 7.1]);
    const socket = M.cube([14.2, 14.2, 5], true).translate([...seat, 8]);
    housing = housing.add(plate).subtract(socket);
  }
  if (s.hang) {
    const angle = s.hangAngle * Math.PI / 180, dir = [Math.cos(angle), Math.sin(angle)];
    let rim = [0, 0], max = -Infinity;
    for (const p of outer.toPolygons()[0]) { const dot = p[0]*dir[0]+p[1]*dir[1]; if (dot > max) { max = dot; rim = p; } }
    const at = [rim[0]+dir[0]*s.hole/2, rim[1]+dir[1]*s.hole/2];
    const tab = CS.hull([CS.circle(s.hole/2+2, 40).translate(at), CS.circle(2.3, 24).translate(rim)]);
    housing = housing.add(tab.extrude(3.6)).subtract(CS.circle(s.hole/2, 40).translate(at).extrude(5));
  }
  const parts = [{ ...serialize(cap), id: 'cap', color: '#f4e7ce', group: 'cap' }];
  const allCap = [cap];
  for (const r of regions) {
    const detail = r.shape.intersect(capBody).extrude(s.relief).translate([0, 0, 13]);
    if (detail.isEmpty()) continue;
    parts.push({ ...serialize(detail), id: r.id, color: r.color, group: 'cap' });
    allCap.push(detail);
  }
  parts.push({ ...serialize(housing), id: 'housing', color: '#263147', group: 'housing' });
  const hb = housing.boundingBox();
  return {
    parts, cap: serialize(M.union(allCap)), housing: serialize(housing),
    width: hb.max[0]-hb.min[0], depth: hb.max[1]-hb.min[1], bodyLongest: s.size,
    switchX: seat[0], switchY: seat[1], warnings,
  };
}
