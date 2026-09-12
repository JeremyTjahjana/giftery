Local browser dependencies for the Fidget Clicker editor only.

- manifold.js / manifold.wasm: manifold-3d 3.5.3 (Apache-2.0).
- imagetracer.js: imagetracerjs 1.2.6 (Unlicense).
- zip.js: fflate 0.8.3 (MIT).
- fonts/: bundled DejaVu and Ubuntu fonts, with their redistribution licenses.

These files are copied unchanged from installed npm packages. Keeping the official
ES module outside Next's client bundler avoids evaluating its Node-only branch.
The module worker is same-origin and never transmits artwork to a server.
When upgrading dependencies, refresh the corresponding files and license notices.

geometry.mjs, worker.mjs, and export.mjs are application code. Geometry uses
millimeters with Z up. Colors are separate, non-overlapping relief volumes;
STL export unions those volumes into one cap. A 3MF export retains colored parts.
The centered MX plate opening is nominally 14.0 × 14.0 mm. It opens into a
14.8 mm filleted blind pocket with a closed floor at Z 2.2 mm; it does not pass
through the housing base. The stem socket is a 4.3 × 1.35 mm cross, with 4 mm
of cap travel clearance and a centered guide around the switch.
These starting tolerances require physical print and switch-fit testing.

Run geometry/export regressions with `node --test tests/fidget-geometry.test.mjs`.
