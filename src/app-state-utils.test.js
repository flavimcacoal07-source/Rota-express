import test from 'node:test';
import assert from 'node:assert/strict';
import { getConnectionStatus } from './app-state-utils.js';

test('não declara conexão antes de uma consulta bem-sucedida', () => {
  assert.deepEqual(getConnectionStatus('unknown'), {
    state: 'unknown',
    label: 'Conexão não verificada',
  });
});

test('mostra que a consulta está em andamento', () => {
  assert.deepEqual(getConnectionStatus('checking'), {
    state: 'checking',
    label: 'Verificando banco de dados…',
  });
});

test('só usa estado concluído depois de consulta bem-sucedida', () => {
  assert.deepEqual(getConnectionStatus('connected'), {
    state: 'connected',
    label: 'Última consulta ao banco concluída',
  });
});

test('representa falha de consulta sem indicar conexão ativa', () => {
  assert.deepEqual(getConnectionStatus('error'), {
    state: 'error',
    label: 'Falha na consulta ao banco',
  });
});

test('estado desconhecido permanece conservador', () => {
  assert.equal(getConnectionStatus('unexpected').state, 'unknown');
});
