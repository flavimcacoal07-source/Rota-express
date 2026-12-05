import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTripAssignments } from './trip-utils.js';

const drivers = [{ id: 'd1', active: true }, { id: 'd2', active: false }];
const trucks = [{ id: 't1', active: true }, { id: 't2', active: false }];
const trailers = [{ id: 'r1', active: true }, { id: 'r2', active: false }];
const valid = { driverId: 'd1', truckId: 't1', trailerId: 'r1', drivers, trucks, trailers };

test('aceita motorista, caminhão e carreta ativos', () => {
  assert.equal(validateTripAssignments(valid).ok, true);
});

test('bloqueia motorista inativo em nova viagem', () => {
  const result = validateTripAssignments({ ...valid, driverId: 'd2' });
  assert.equal(result.field, 'driver_id');
  assert.match(result.message, /Motorista inativo/);
});

test('bloqueia caminhão inativo em nova viagem', () => {
  const result = validateTripAssignments({ ...valid, truckId: 't2' });
  assert.equal(result.field, 'truck_id');
  assert.match(result.message, /Caminhão inativo/);
});

test('bloqueia carreta inativa em nova viagem', () => {
  const result = validateTripAssignments({ ...valid, trailerId: 'r2' });
  assert.equal(result.field, 'trailer_id');
  assert.match(result.message, /Carreta inativa/);
});

test('permite manter os vínculos inativos já existentes na edição', () => {
  const result = validateTripAssignments({
    ...valid,
    driverId: 'd2',
    truckId: 't2',
    trailerId: 'r2',
    currentTrip: { driver_id: 'd2', truck_id: 't2', trailer_id: 'r2' },
  });
  assert.equal(result.ok, true);
});

test('impede trocar o motorista de uma viagem existente', () => {
  const result = validateTripAssignments({ ...valid, currentTrip: { driver_id: 'd2', truck_id: 't1' } });
  assert.equal(result.field, 'driver_id');
  assert.match(result.message, /não pode ser trocado/);
});

test('permite substituir veículo inativo por veículo ativo', () => {
  const result = validateTripAssignments({ ...valid, currentTrip: { driver_id: 'd1', truck_id: 't2', trailer_id: 'r2' } });
  assert.equal(result.ok, true);
});

test('rejeita referências inexistentes e aceita carreta opcional vazia', () => {
  assert.equal(validateTripAssignments({ ...valid, driverId: 'missing' }).field, 'driver_id');
  assert.equal(validateTripAssignments({ ...valid, truckId: 'missing' }).field, 'truck_id');
  assert.equal(validateTripAssignments({ ...valid, trailerId: 'missing' }).field, 'trailer_id');
  assert.equal(validateTripAssignments({ ...valid, trailerId: null }).ok, true);
});
