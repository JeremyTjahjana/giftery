import { buildModel } from './geometry.mjs';
import { exportModel } from './export.mjs';
self.onmessage = async ({ data }) => {
  try {
    if (data.export) self.postMessage({ file: exportModel(data.model, data.colors, data.export) });
    else self.postMessage({ model: await buildModel(data.raster, data.settings) });
  }
  catch (error) { self.postMessage({ error: error.message || 'Model gagal dibuat.' }); }
};
