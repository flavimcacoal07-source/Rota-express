import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSubmitTripRpcArgs } from './submit-trip-utils.js';

test('monta os argumentos da RPC para envio de viagem', () => {
  assert.deepEqual(buildSubmitTripRpcArgs(' trip-123 '), { p_trip_id: 'trip-123' });
});

test('rejeita identificador ausente ou vazio', () => {
  for (const value of [undefined, null, '', '   ']) {
    assert.throws(() => buildSubmitTripRpcArgs(value), {
      name: 'TypeError',
      message: 'Informe a viagem que será enviada.',
    });
  }
});

test('normaliza identificadores numéricos sem alterar o contrato', () => {
  assert.deepEqual(buildSubmitTripRpcArgs(42), { p_trip_id: '42' });
});
