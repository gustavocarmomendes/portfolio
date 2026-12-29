import { t } from './profile'

export const stages = [
  {
    name: t('Recebimento', 'Receipt'),
    text: t('A API recebeu a nota fiscal de exemplo.', 'The API received the sample invoice.'),
    log: 'POST /api/invoices',
  },
  {
    name: t('Validação', 'Validation'),
    text: t(
      'Os campos obrigatórios e o formato da chave estão corretos.',
      'The required fields and key format are valid.',
    ),
    log: 'validate(schema) → OK',
  },
  {
    name: t('Regras de negócio', 'Business rules'),
    text: t(
      'A chave da nota ainda não foi registrada.',
      'This invoice key has not been registered yet.',
    ),
    log: 'exists(invoice.key) → false',
  },
  {
    name: t('Integração', 'Integration'),
    text: t(
      'O serviço externo confirmou os dados da nota.',
      'The external service confirmed the invoice data.',
    ),
    log: 'GET /erp/check → 200 OK',
  },
  {
    name: t('Persistência', 'Persistence'),
    text: t(
      'A transação foi confirmada. A nota está salva.',
      'The transaction was committed. The invoice was saved.',
    ),
    log: 'INSERT INTO invoices … → COMMIT',
  },
  {
    name: t('Resposta', 'Response'),
    text: t('Nota lançada com sucesso.', 'Invoice created successfully.'),
    log: '201 Created',
  },
]
export const scenarios = [
  {
    title: t('Lançamento normal', 'New invoice'),
    status: 201,
    failAt: -1,
    log: '201 Created',
    text: stages[5].text,
  },
  {
    title: t('Nota duplicada', 'Duplicate invoice'),
    status: 409,
    failAt: 2,
    log: 'exists(key) → true · 409 Conflict',
    text: t(
      'A chave já existe. A regra de integridade impediu um segundo lançamento.',
      'The key already exists. The integrity rule prevented a duplicate entry.',
    ),
  },
  {
    title: t('Falha na integração', 'Integration failure'),
    status: 502,
    failAt: 3,
    log: 'ERP → invalid response · 502 Bad Gateway',
    text: t(
      'O ERP devolveu uma resposta inválida. A nota não foi gravada.',
      'The ERP returned an invalid response. The invoice was not saved.',
    ),
  },
  {
    title: t('Serviço indisponível', 'Service unavailable'),
    status: 503,
    failAt: 3,
    log: 'ERP → offline · 503 Service Unavailable',
    text: t(
      'O serviço está fora do ar. A nota não foi gravada e pode ser reenviada.',
      'The service is offline. The invoice was not saved and can be retried.',
    ),
  },
]
export function trace(scenario: number) {
  const { failAt } = scenarios[scenario]
  return stages.map((_, i) => i).filter((i) => failAt < 0 || i <= failAt || i === stages.length - 1)
}
