import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdvanceSettlementRpcArgs,
  buildTripReviewRpcArgs,
} from './rpc-utils.js';

test('monta argumentos de aprovação sem motivo', () => {
  assert.deepEqual(
    buildTripReviewRpcArgs({ tripId: 'trip-1', newStatus: 'aprovada' }),
    { p_trip_id: 'trip-1', p_new_status: 'aprovada', p_reason: null },
  );
});

test('normaliza e exige motivo ao devolver viagem', () => {
  assert.deepEqual(
    buildTripReviewRpcArgs({ tripId: 'trip-2', newStatus: 'devolvida', reason: '  Corrigir frete  ' }),
    { p_trip_id: 'trip-2', p_new_status: 'devolvida', p_reason: 'Corrigir frete' },
  );
  assert.throws(
    () => buildTripReviewRpcArgs({ tripId: 'trip-2', newStatus: 'devolvida', reason: '  ' }),
    /motivo da devolução/,
  );
});

test('rejeita status que não pode ser conferido pelo gestor', () => {
  assert.throws(
    () => buildTripReviewRpcArgs({ tripId: 'trip-1', newStatus: 'pendente' }),
    /situação solicitada não é permitida/,
  );
});

test('rejeita viagem sem identificador', () => {
  assert.throws(
    () => buildTripReviewRpcArgs({ newStatus: 'aprovada' }),
    /Informe a viagem/,
  );
});

test('monta argumentos de criação de acerto e normaliza valores', () => {
  assert.deepEqual(
    buildAdvanceSettlementRpcArgs({
      advanceId: 'advance-1',
      amountApplied: '125.50',
      settledAt: '2026-12-02',
      tripId: '',
    }),
    {
      p_advance_id: 'advance-1',
      p_amount_applied: 125.5,
      p_settled_at: '2026-12-02',
      p_trip_id: null,
    },
  );
});

test('inclui identificador ao editar acerto', () => {
  assert.deepEqual(
    buildAdvanceSettlementRpcArgs({
      settlementId: 'settlement-1',
      advanceId: 'advance-2',
      amountApplied: 80,
      settledAt: '2026-12-02',
      tripId: 'trip-2',
    }),
    {
      p_advance_id: 'advance-2',
      p_amount_applied: 80,
      p_settled_at: '2026-12-02',
      p_trip_id: 'trip-2',
      p_settlement_id: 'settlement-1',
    },
  );
});

test('rejeita adiantamento ausente ou valor aplicado inválido', () => {
  assert.throws(
    () => buildAdvanceSettlementRpcArgs({ amountApplied: 10 }),
    /Selecione um adiantamento/,
  );
  assert.throws(
    () => buildAdvanceSettlementRpcArgs({ advanceId: 'advance-1', amountApplied: 0 }),
    /maior que zero/,
  );
});
