export function getManagerSetupStatus(counts = {}) {
  const count = value => {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
  };

  const drivers = count(counts.drivers);
  const trucks = count(counts.trucks);
  const trips = count(counts.trips);

  const steps = [
    {
      number: '01',
      key: 'drivers',
      page: 'drivers',
      title: 'Cadastrar o primeiro motorista',
      description: 'Inclua os dados operacionais e a comissão prevista.',
      action: 'Cadastrar motorista',
      complete: drivers > 0,
      available: true,
    },
    {
      number: '02',
      key: 'trucks',
      page: 'trucks',
      title: 'Cadastrar o primeiro caminhão',
      description: 'Cadastre o veículo que será associado às viagens.',
      action: 'Cadastrar caminhão',
      complete: trucks > 0,
      available: true,
    },
    {
      number: '03',
      key: 'trips',
      page: 'trips',
      title: 'Registrar a primeira viagem',
      description: drivers > 0 && trucks > 0
        ? 'Com motorista e caminhão cadastrados, registre a rota e o frete.'
        : 'Cadastre primeiro um motorista e um caminhão para habilitar este passo.',
      action: 'Registrar viagem',
      complete: trips > 0,
      available: drivers > 0 && trucks > 0,
    },
  ];

  const completed = steps.filter(step => step.complete).length;
  return {
    steps,
    completed,
    total: steps.length,
    show: completed < steps.length,
  };
}
