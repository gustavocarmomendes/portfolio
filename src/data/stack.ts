import { type Localized, t } from './profile.ts'
export type Technology = { name: string; use: Localized }
type Layer = { title: Localized; tools: Technology[] }
const tool = (name: string, pt: string, en: string): Technology => ({ name, use: t(pt, en) })

export const layers: Layer[] = [
  {
    title: t('Back-end', 'Back end'),
    tools: [
      tool(
        'C#',
        'Aprendi a programar em Java. Hoje uso C# na Multiloja para definir, por exemplo, quando um produto pode seguir para aprovação.',
        'I started with Java. Today at Multiloja, I use C# to define rules such as when a product is ready for approval.',
      ),
      tool(
        '.NET Framework',
        'Na manutenção de aplicações corporativas, trabalho com serviços e bibliotecas que dão suporte a sistemas legados.',
        'I work with services and libraries that support legacy enterprise applications.',
      ),
      tool(
        'ASP.NET MVC',
        'Separo o tratamento da requisição, a lógica da aplicação e a apresentação dos dados em telas de cadastro e consulta.',
        'I separate request handling, application logic and presentation in data entry and search screens.',
      ),
      tool(
        'Python',
        'Uso Python para automatizar tarefas repetitivas. Um exemplo é conferir se uma planilha tem campos vazios antes de importar os dados.',
        'I use Python to automate repetitive tasks, such as checking a spreadsheet for missing values before importing the data.',
      ),
      tool(
        'FastAPI',
        'Modelos de entrada e saída definem os dados que um serviço em Python aceita e devolve. Uma requisição incompleta pode ser rejeitada logo na entrada.',
        'Input and output models define what a Python service accepts and returns. Incomplete requests can be rejected immediately.',
      ),
      tool(
        'Java',
        'Aprendi a programar em Java. No meu controle de tempo, usei LocalTime e Duration para calcular a duração das tarefas. Hoje aprofundo meus estudos na UNIPDS.',
        'I learned to code in Java. In my time tracker I used LocalTime and Duration to calculate time spent on tasks. I’m now studying Java at UNIPDS.',
      ),
      tool(
        'Node.js',
        'Com operações assíncronas, uma API pode aguardar a resposta de um serviço externo enquanto atende outras requisições.',
        'Asynchronous operations allow an API to handle new requests while waiting for an external service.',
      ),
    ],
  },
  {
    title: t('Front-end', 'Front end'),
    tools: [
      tool(
        'React',
        'Meu gosto por criar telas continua aqui. No Lab, uso o estado do React para mostrar cada etapa de uma requisição.',
        'I still love designing interfaces. In the Lab, I use React state to show each step of a request.',
      ),
      tool(
        'Next.js',
        'Neste portfólio, combino HTML pré-renderizado com componentes interativos carregados no navegador.',
        'In this portfolio I combine pre-rendered HTML with interactive components loaded in the browser.',
      ),
      tool(
        'TypeScript',
        'Descrevo os formatos de dados compartilhados entre interfaces e serviços e verifico esses contratos durante o desenvolvimento.',
        'I describe data shared by interfaces and services and check those contracts during development.',
      ),
      tool(
        'JavaScript',
        'Ligo as ações do usuário às chamadas de API e ao retorno visual de erros e confirmações.',
        'I connect user actions with API calls and visual feedback for errors and confirmations.',
      ),
      tool(
        'Tailwind CSS',
        'Componho layouts responsivos com utilitários de espaçamento, tipografia e estados de interação.',
        'I build responsive layouts with utilities for spacing, typography and interaction states.',
      ),
      tool(
        'Windows Forms',
        'Trabalho com aplicações desktop em C#, especialmente telas de cadastro, tabelas e validações de campos.',
        'I work on C# desktop applications, particularly data entry, tabular views and field validation.',
      ),
    ],
  },
  {
    title: t('Banco de dados', 'Databases'),
    tools: [
      tool(
        'PostgreSQL',
        'O que acontece se alguém clicar duas vezes em Salvar? Uma restrição de unicidade pode impedir um registro duplicado.',
        'What if someone clicks Save twice? A unique constraint can prevent a duplicate record.',
      ),
      tool(
        'SQL',
        'Consulto registros relacionados para rastrear divergências entre o que uma tela exibe e o que foi gravado.',
        'I query related records to trace differences between what a screen shows and what was saved.',
      ),
      tool(
        'MySQL',
        'Nos projetos em Java, uso JDBC para salvar e consultar dados no MySQL, como o histórico de tarefas do meu cronômetro.',
        'In my Java projects, I use JDBC to store and retrieve data in MySQL, including the task history in my time tracker.',
      ),
      tool(
        'MongoDB',
        'Documentos permitem reunir dados relacionados mesmo quando cada registro traz um conjunto diferente de atributos.',
        'Documents can group related data even when records contain different attributes.',
      ),
    ],
  },
  {
    title: t('Integrações e infraestrutura', 'Integrations and infrastructure'),
    tools: [
      tool(
        'APIs REST',
        'Ao integrar um sistema ao ERP, também penso em quem está esperando. Se a comunicação falhar, é seguro tentar de novo?',
        'When I connect an application to an ERP, I think about the person waiting. If the request fails, is it safe to retry?',
      ),
      tool(
        'RabbitMQ',
        'Uma fila separa o envio de uma mensagem do trabalho de quem a recebe. Uma venda, por exemplo, pode disparar uma atualização assíncrona.',
        'A queue separates the sender from the work performed by the consumer. A sale can trigger an asynchronous update, for example.',
      ),
      tool(
        'Azure',
        'Uma API e o serviço que processa seus dados em segundo plano podem usar recursos de nuvem separados.',
        'An API and its background processing service can run on separate cloud resources.',
      ),
      tool(
        'Serviços Windows',
        'Automatizo o processamento de dados em segundo plano, sem depender de uma tela aberta.',
        'I automate background data processing without requiring an open desktop window.',
      ),
      tool(
        'Git',
        'Organizo alterações em commits e consulto o histórico ao investigar o comportamento de uma versão.',
        'I group changes in commits and review history to investigate version-specific behavior.',
      ),
      tool(
        'Azure DevOps',
        'Acompanho as demandas de desenvolvimento e as alterações de código relacionadas a cada entrega.',
        'I track development tasks and the code changes associated with each release.',
      ),
    ],
  },
]
