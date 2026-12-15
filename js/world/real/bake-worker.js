// Bakes the light inside the browser when the room was rearranged and no ready-made file fits.
import { BakeRunner } from './baker.js';

let runner = null;
self.onmessage = ({ data }) => {
  if (data.init) { runner = new BakeRunner(data.init.place, data.init.sizes, data.init.seed); self.postMessage({ ready: true }); return; }
  const out = runner.run(data.job); self.postMessage({ i: data.i, out }, [out.buffer]);
};
