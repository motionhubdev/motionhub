import assert from 'node:assert/strict';
import {build} from 'esbuild';

// Inspect the sizes produced by the actual component, not a copy of its scale formula.
const {outputFiles} = await build({entryPoints: ['../motions/@motionhub/signal-grid/react/parts/bars.tsx'], bundle: true, write: false, format: 'esm', nodePaths: ['node_modules'], define: {'process.env.NODE_ENV': '"production"'}});
const {Bars} = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
const rows = [0.01, 0.1, 1].map(value => ({label: String(value), value}));
function* styles(node) {
  if (Array.isArray(node)) { for (const child of node) yield* styles(child); }
  else if (node?.props) { if (node.props.style) yield node.props.style; yield* styles(node.props.children); }
}
for (const mode of ['rows', 'columns', 'race']) {
  const sizes = [...styles(Bars({rows: mode === 'race' ? rows.map(r => ({...r, from: r.value})) : rows, orient: mode, scale: 'log'}))]
    .filter(s => s.boxShadow && s.background).map(s => mode === 'columns' ? s.height : parseFloat(s.width.slice(5)));
  assert.equal(sizes.length, 3);
  assert.ok(0 < sizes[0] && sizes[0] < sizes[1] && sizes[1] < sizes[2], mode);
  assert.ok(Math.abs((sizes[2] - sizes[1]) - (sizes[1] - sizes[0])) < 0.02, `${mode}: decades must be equally spaced`);
}
for (const invalid of [0, -1, NaN, Infinity]) {
  for (const props of [{rows: [{value: invalid}]}, {rows: [{value: 1, from: invalid}]}, {rows, target: {value: invalid}}]) {
    assert.throws(() => Bars({...props, scale: 'log'}), /finite positive/);
  }
}
assert.throws(() => Bars({rows: [{values: [1, 10]}], scale: 'log'}), /one value per row/);
console.log('Signal Grid: log bar sizes and invalid inputs passed.');
