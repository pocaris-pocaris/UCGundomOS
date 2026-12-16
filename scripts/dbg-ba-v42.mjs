import vm from 'node:vm';
import { loadBundle } from './eval-bundle.mjs';
const [, , htmlPath] = process.argv;
const { sandbox: S } = loadBundle(htmlPath);
const inCtx = (expr) => vm.runInContext(expr, S);
console.log(inCtx(`JSON.stringify({
  baKeys: Object.keys(ba).length,
  h3Keys: typeof H3 !== 'undefined' ? Object.keys(H3).length : -1,
  sameObj: typeof H3 !== 'undefined' ? ba === H3 : null,
  kenneth: ba['kenneth'] ?? null, gigi: ba['gigi'] ?? null, kamuna: ba['kamuna'] ?? null,
  hayato: ba['hayato'] ?? null, gyunei: ba['gyunei'] ?? null, iria: ba['iria'] ?? null, mark: ba['mark'] ?? null,
})`));
process.exit(0);
