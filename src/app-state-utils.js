const statuses = {
  checking: { state: 'checking', label: 'Verificando banco de dados…' },
  connected: { state: 'connected', label: 'Última consulta ao banco concluída' },
  error: { state: 'error', label: 'Falha na consulta ao banco' },
};

export function getConnectionStatus(value) {
  return statuses[value] ?? { state: 'unknown', label: 'Conexão não verificada' };
}
