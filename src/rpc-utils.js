const reviewableStatuses = new Set(['aprovada', 'devolvida']);

export function buildTripReviewRpcArgs({ tripId, newStatus, reason = null } = {}) {
  const id = String(tripId ?? '').trim();
  if (!id) throw new TypeError('Informe a viagem que será conferida.');
  if (!reviewableStatuses.has(newStatus)) {
    throw new TypeError('A situação solicitada não é permitida para conferência.');
  }

  const normalizedReason = String(reason ?? '').trim();
  if (newStatus === 'devolvida' && !normalizedReason) {
    throw new TypeError('Informe o motivo da devolução.');
  }

  return {
    p_trip_id: id,
    p_new_status: newStatus,
    p_reason: newStatus === 'devolvida' ? normalizedReason : null,
  };
}

export function buildAdvanceSettlementRpcArgs({
  settlementId = null,
  advanceId,
  amountApplied,
  settledAt = null,
  tripId = null,
} = {}) {
  const advance = String(advanceId ?? '').trim();
  if (!advance) throw new TypeError('Selecione um adiantamento válido.');

  const amount = Number(amountApplied);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new TypeError('O valor aplicado deve ser maior que zero.');
  }

  const args = {
    p_advance_id: advance,
    p_amount_applied: amount,
    p_settled_at: settledAt || null,
    p_trip_id: tripId || null,
  };

  if (settlementId) args.p_settlement_id = String(settlementId);
  return args;
}
