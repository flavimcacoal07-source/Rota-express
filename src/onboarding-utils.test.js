import test from 'node:test';
import assert from 'node:assert/strict';
import { getManagerSetupStatus } from './onboarding-utils.js';

test('mostra os três primeiros passos quando a base está vazia', () => {
  const status = getManagerSetupStatus({});
  assert.equal(status.show, true);
  assert.equal(status.completed, 0);
  assert.equal(status.total, 3);
  assert.deepEqual(status.steps.map(step => step.complete), [false, false, false]);
  assert.equal(status.steps[2].available, false);
});

test('habilita o primeiro registro de viagem após motorista e caminhão', () => {
  const status = getManagerSetupStatus({ drivers: 1, trucks: 2, trips: 0 });
  assert.equal(status.steps[0].complete, true);
  assert.equal(status.steps[1].complete, true);
  assert.equal(status.steps[2].available, true);
  assert.equal(status.steps[2].complete, false);
  assert.equal(status.completed, 2);
});

test('oculta a orientação quando os três cadastros iniciais existem', () => {
  const status = getManagerSetupStatus({ drivers: 3, trucks: 4, trips: 1 });
  assert.equal(status.show, false);
  assert.equal(status.completed, 3);
});

test('trata valores nulos, negativos e inválidos como zero', () => {
  const status = getManagerSetupStatus({ drivers: null, trucks: -2, trips: 'inválido' });
  assert.equal(status.completed, 0);
  assert.equal(status.steps[2].available, false);
});

test('não habilita viagem sem os dois pré-requisitos', () => {
  const status = getManagerSetupStatus({ drivers: 1, trucks: 0, trips: 0 });
  assert.equal(status.steps[2].available, false);
  assert.match(status.steps[2].description, /Cadastre primeiro/);
});
