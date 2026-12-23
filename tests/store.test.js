import test from 'node:test';
import assert from 'node:assert/strict';
import { exportar, importar, load, normalizar, save } from '../src/store.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}

test('dados antigos sem perfil ganham os padrões', () => {
  const d = normalizar({ items: { a: { box: 1 } } });
  assert.equal(d.perfil.velocidade, 1);
  assert.deepEqual(d.dias, {});
  assert.equal(d.items.a.box, 1);
});

test('salvar e carregar devolve o mesmo progresso', () => {
  const s = fakeStorage();
  const d = normalizar({ items: { a: { box: 2 } } });
  save(d, s);
  assert.equal(load(s).items.a.box, 2);
});

test('exportar e importar fazem ida e volta', () => {
  const d = normalizar({ items: { a: { box: 2 } }, sit: { x: true } });
  assert.deepEqual(importar(exportar(d)), d);
});

test('importar recusa arquivo inválido', () => {
  assert.throws(() => importar('{"foo":1}'));
  assert.throws(() => importar('não é json'));
});

test('armazenamento corrompido volta ao padrão', () => {
  const s = fakeStorage();
  s.setItem('aprender-frances:v1', '{quebrado');
  assert.deepEqual(load(s).items, {});
});
