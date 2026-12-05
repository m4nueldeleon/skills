import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CASILLAS, leerChecklist, plantillaChecklist } from '../scripts/lib/checklist.mjs';

const SHA = 'a'.repeat(64);

test('cada casilla del veredicto está en REGLAS-EDITOR.md §5', () => {
  const reglas = fs.readFileSync(new URL('../references/REGLAS-EDITOR.md', import.meta.url), 'utf8');
  const seccion = reglas.slice(reglas.indexOf('## 5. Checklist'));
  for (const { id } of CASILLAS) assert.ok(seccion.includes(`\`${id}\``), `REGLAS-EDITOR.md no trae ${id}`);
  const enReglas = [...seccion.matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map((m) => m[1]);
  assert.deepEqual(enReglas.sort(), CASILLAS.map((c) => c.id).sort());
});

test('la plantilla sale con todo pendiente y con el sha256', () => {
  const lectura = leerChecklist(plantillaChecklist('v.mp4', SHA));
  assert.equal(lectura.sha256, SHA);
  assert.equal(lectura.marcadas.length, 0);
  assert.equal(lectura.pendientes.length, CASILLAS.length);
});

test('se cuentan las marcadas con x o X y se ignoran las desconocidas', () => {
  const texto = plantillaChecklist('v.mp4', SHA).replace('- [ ] `voz-intacta`', '- [x] `voz-intacta`').replace('- [ ] `duracion`', '- [X] `duracion`') + '\n- [x] `inventada`\n';
  const lectura = leerChecklist(texto);
  assert.deepEqual(lectura.marcadas.sort(), ['duracion', 'voz-intacta']);
  assert.deepEqual(lectura.desconocidas, ['inventada']);
  assert.equal(lectura.pendientes.length, CASILLAS.length - 2);
});
