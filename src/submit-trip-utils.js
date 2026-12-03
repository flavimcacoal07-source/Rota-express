export function buildSubmitTripRpcArgs(tripId) {
  const id = String(tripId ?? '').trim();
  if (!id) throw new TypeError('Informe a viagem que será enviada.');
  return { p_trip_id: id };
}
