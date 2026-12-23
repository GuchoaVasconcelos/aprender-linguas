import test from 'node:test';
import assert from 'node:assert/strict';
import { answer, newProgress, dueItems, createSession, situationAvailable } from '../src/review.js';

test('erro volta no dia seguinte e conta o erro', () => {
  const p = answer(newProgress(), false, 10);
  assert.equal(p.errors, 1);
  assert.equal(p.box, 0);
  assert.equal(p.due, 10);
});

test('item errado reaparece na próxima sessão', () => {
  const state = { a: answer(newProgress(), false, 10) };
  assert.deepEqual(dueItems(state, 11), ['a']);
});

test('item dominado não é cobrado', () => {
  let p = answer(newProgress(), false, 1);
  for (let i = 0; i < 3; i++) p = answer(p, true, 2 + i);
  assert.equal(p.mastered, true);
  assert.deepEqual(dueItems({ a: p }, 100), []);
});

test('na sessão, acerto não repete e erro volta ao fim', () => {
  const state = { a: answer(newProgress(), false, 1), b: answer(newProgress(), false, 1) };
  const s = createSession(state, 2);
  const first = s.next();
  s.record(first, true);
  const second = s.next();
  s.record(second, false);
  assert.equal(s.next(), second);
  s.record(second, true);
  assert.equal(s.next(), null);
});

test('situação só com itens já vistos', () => {
  const state = { a: answer(newProgress(), true, 1) };
  assert.equal(situationAvailable({ itens: ['a'] }, state), true);
  assert.equal(situationAvailable({ itens: ['a', 'b'] }, state), false);
});
