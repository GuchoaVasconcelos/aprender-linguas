import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize, similarity, judge } from '../src/match.js';

test('normaliza acento, caixa e pontuação', () => {
  assert.equal(normalize("Qu'est-ce que vous voulez ?"), 'qu est ce que vous voulez');
  assert.equal(normalize('Où'), 'ou');
  assert.equal(normalize('Œuf'), 'oeuf');
});

test('texto igual sem acento é acerto', () => {
  assert.equal(judge(['merci'], 'Merci !').verdict, 'acerto');
  assert.equal(judge(['ou est la gare'], 'Où est la gare ?').verdict, 'acerto');
});

test('aceita a melhor alternativa do reconhecedor', () => {
  assert.equal(judge(['bon jour', 'bonjour'], 'bonjour').verdict, 'acerto');
});

test('parecido é quase, diferente é erro', () => {
  assert.equal(judge(['o revoar'], 'au revoir').verdict, 'quase');
  assert.equal(judge(['pomme'], 'au revoir').verdict, 'erro');
});

test('similaridade vazia', () => {
  assert.equal(similarity('', ''), 1);
  assert.equal(similarity('', 'a'), 0);
});
