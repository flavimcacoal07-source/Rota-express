const findById = (rows, id) => (Array.isArray(rows) ? rows : []).find(row => String(row?.id ?? '') === String(id ?? ''));
const sameId = (left, right) => left != null && right != null && String(left) === String(right);

export function validateTripAssignments({
  driverId,
  truckId,
  trailerId = null,
  drivers = [],
  trucks = [],
  trailers = [],
  currentTrip = null,
} = {}) {
  const driver = findById(drivers, driverId);
  if (!driver) return { ok: false, field: 'driver_id', message: 'Selecione um motorista cadastrado.' };
  if (currentTrip?.driver_id && !sameId(driverId, currentTrip.driver_id)) {
    return { ok: false, field: 'driver_id', message: 'O motorista de uma viagem existente não pode ser trocado.' };
  }
  if (driver.active !== true && !sameId(driverId, currentTrip?.driver_id)) {
    return { ok: false, field: 'driver_id', message: 'Motorista inativo não pode ser associado a uma nova viagem.' };
  }

  const truck = findById(trucks, truckId);
  if (!truck) return { ok: false, field: 'truck_id', message: 'Selecione um caminhão cadastrado.' };
  if (truck.active !== true && !sameId(truckId, currentTrip?.truck_id)) {
    return { ok: false, field: 'truck_id', message: 'Caminhão inativo não pode ser associado a uma nova viagem.' };
  }

  if (trailerId) {
    const trailer = findById(trailers, trailerId);
    if (!trailer) return { ok: false, field: 'trailer_id', message: 'Selecione uma carreta cadastrada.' };
    if (trailer.active !== true && !sameId(trailerId, currentTrip?.trailer_id)) {
      return { ok: false, field: 'trailer_id', message: 'Carreta inativa não pode ser associada a uma nova viagem.' };
    }
  }

  return { ok: true, field: null, message: '' };
}
