import { type Localized, t } from './profile.ts'

export type FeaturedProject = {
  repo: string
  title: Localized
  description: Localized
  problem: Localized
  solution: Localized
  decision: Localized
  stack: string[]
  image: string
  color: number
  icon?: 'time' | 'fish' | 'basketball'
  demo?: string
}

// The array also controls the order of the physical modules in the gallery.
export const featured: FeaturedProject[] = [
  {
    repo: 'Time-Manager-Project',
    title: t('Controle de tempo', 'Time manager'),
    description: t(
      'Aprendi a calcular intervalos em Java criando um cronômetro que guarda o histórico de cada projeto.',
      'I learned to calculate time intervals in Java by building a timer that keeps a history for each project.',
    ),
    problem: t(
      'Como saber quanto tempo uma tarefa levou sem anotar e subtrair horários à mão?',
      'How can you track time spent on a task without writing down times and subtracting them by hand?',
    ),
    solution: t(
      'A aplicação registra o início e o término da atividade, calcula a duração e permite consultar os registros no visualizador.',
      'The app records start and end times, calculates duration and lets you review saved records.',
    ),
    decision: t(
      'Usei LocalTime e Duration para os cálculos. A camada de acesso a dados usa JDBC para gravar o histórico no MySQL.',
      'I used LocalTime and Duration for calculations. The data access layer saves records to MySQL through JDBC.',
    ),
    stack: ['Java', 'Swing', 'Maven', 'JDBC', 'MySQL'],
    image: 'time.png',
    icon: 'time',
    color: 0xab80ff,
  },
  {
    repo: 'Fish-sale-Project',
    title: t('Caixa de peixaria', 'Fish market register'),
    description: t(
      'Em equipe, criamos um caixa que atualiza o total do dia a cada venda de peixe.',
      'My team and I built a cash register that updates the daily total after each sale.',
    ),
    problem: t(
      'Cada venda depende do produto, do preço e da quantidade. O caixa precisa refletir o total a cada lançamento.',
      'Each sale depends on the item, price and quantity. The register needs to reflect each new sale.',
    ),
    solution: t(
      'A tela permite selecionar o produto, informar a quantidade e conferir o total. Cada venda atualiza o caixa e fica disponível para consulta.',
      'Users choose a product, enter a quantity and review the total. Each sale updates the balance and is available for later review.',
    ),
    decision: t(
      'Usei JComboBox e JSpinner para a entrada de dados. Separei as consultas ao MySQL em uma classe de acesso a vendas.',
      'I used JComboBox and JSpinner for data entry and isolated MySQL queries in a sales data access class.',
    ),
    stack: ['Java', 'Swing', 'Maven', 'JDBC', 'MySQL'],
    image: 'sales.png',
    icon: 'fish',
    color: 0x61dcf9,
  },
  {
    repo: 'Athlete-Registration-And-Visualization-Project',
    title: t('Cadastro de atletas', 'Athlete registry'),
    description: t(
      'O Atleta.java no notebook da minha trajetória é uma lembrança deste cadastro de jogadores de basquete que fiz na faculdade.',
      'The Atleta.java file on the laptop in my story is a nod to this basketball player registry I built in college.',
    ),
    problem: t(
      'O exercício pedia uma forma de organizar dados de identificação, medidas e informações esportivas de cada atleta.',
      'The assignment called for a way to organize player identification, physical measurements and sports data.',
    ),
    solution: t(
      'Uma tela reúne os dados do atleta. Outra permite recuperar os registros salvos no banco local e visualizá-los em uma tabela.',
      'One screen collects athlete data. A separate screen retrieves the records from a local database and displays a table.',
    ),
    decision: t(
      'Separei a interface Swing, o controlador e a classe AtletaDAO. A comunicação com a tabela de atletas é feita com JDBC.',
      'I separated the Swing interface, the controller and the AtletaDAO class. JDBC connects the application to the athlete table.',
    ),
    stack: ['Java', 'Swing', 'JDBC', 'MySQL'],
    image: 'athletes.png',
    icon: 'basketball',
    color: 0xffaa76,
  },
]
export const corporate = [
  {
    title: t('Produtos e kits', 'Products and kits'),
    color: 0xbd9bff,
    description: t(
      'Criei telas e regras para cadastrar produtos, montar kits e encaminhá-los para aprovação.',
      'I built screens and rules for registering products, assembling kits and submitting them for approval.',
    ),
    flow: [t('Cadastro', 'Register'), t('Revisão', 'Review'), t('Aprovação', 'Approve')],
  },
  {
    title: t('Notas fiscais', 'Invoices'),
    color: 0x9ad8ff,
    description: t(
      'Implementei validações para conferir os dados de cada nota antes de salvar o lançamento.',
      'I implemented checks to validate invoice data before saving each entry.',
    ),
    flow: [t('Entrada', 'Receive'), t('Validação', 'Validate'), t('Registro', 'Save')],
  },
  {
    title: t('Integração com ERP', 'ERP integration'),
    color: 0xf49ed1,
    description: t(
      'Desenvolvo integrações para que aplicações internas e o ERP possam trocar dados.',
      'I develop integrations that let internal applications exchange data with the ERP.',
    ),
    flow: [t('Sistema', 'System'), t('Integração', 'Integration'), t('ERP', 'ERP')],
  },
  {
    title: t('Automações e serviços', 'Automation and services'),
    color: 0x80dfc7,
    description: t(
      'Crio robôs e serviços que processam dados em segundo plano, sem exigir que alguém mantenha uma tela aberta.',
      'I build bots and services that process data in the background without anyone having to keep a window open.',
    ),
    flow: [t('Dados', 'Input'), t('Serviço', 'Service'), t('Saída', 'Output')],
  },
]
