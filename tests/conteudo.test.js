import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dados = JSON.parse(readFileSync(new URL('../data/conteudo.json', import.meta.url)));
const ordem = dados.grupos.flatMap((g) => g.itens.map((i) => i.id));

test('ids de itens são únicos e têm todos os campos', () => {
  assert.equal(new Set(ordem).size, ordem.length);
  for (const g of dados.grupos) for (const i of g.itens) {
    assert.ok(i.fr && i.ipa && i.pt && i.res && i.dica, i.id);
    assert.ok(i.res !== i.res.toLowerCase(), i.id);
  }
});

test('situações só usam itens existentes', () => {
  const todos = new Set(ordem);
  for (const s of dados.situacoes) for (const id of s.itens) assert.ok(todos.has(id), `${s.id}: ${id}`);
});

test('situações têm pelo menos uma fala sua e uma do outro', () => {
  for (const s of dados.situacoes) {
    assert.ok(s.falas.some((f) => f.quem === 'voce'));
    assert.ok(s.falas.some((f) => f.quem !== 'voce'));
  }
});

test('situação só usa itens dos grupos até o grupo em que é liberada', () => {
  const grupoDe = new Map(dados.grupos.flatMap((g, n) => g.itens.map((i) => [i.id, n])));
  const posicao = new Map(dados.grupos.map((g, n) => [g.id, n]));
  for (const s of dados.situacoes) {
    assert.ok(posicao.has(s.apos), s.id);
    for (const id of s.itens) assert.ok(grupoDe.get(id) <= posicao.get(s.apos), `${s.id}: ${id}`);
  }
});
