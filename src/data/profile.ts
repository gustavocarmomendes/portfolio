export type Locale = 'pt' | 'en'
export type Localized = Record<Locale, string>
export const t = (pt: string, en: string): Localized => ({ pt, en })
export const asset = (file: string) => (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/' + file
export const person = {
  name: 'Gustavo do Carmo Mendes',
  role: t('Desenvolvedor Back-End', 'Back-End Developer'),
  city: t('Curitiba, Paraná, Brasil', 'Curitiba, Paraná, Brazil'),
  github: 'gustavocarmomendes',
  linkedin: 'https://linkedin.com/in/gustavo-mendes-ads',
  email: '',
  extraLinks: [] as { label: string; url: string }[],
  resume: t('curriculo-gustavo-mendes.pdf', 'resume-gustavo-mendes.pdf'),
}
export const github = 'https://github.com/' + person.github
export const sections = [
  { id: 'inicio', label: t('Início', 'Home'), model: 'key' },
  { id: 'sobre', label: t('Sobre', 'About'), model: 'core' },
  { id: 'trajetoria', label: t('Trajetória', 'Career'), model: 'career' },
  { id: 'tecnologias', label: t('Tecnologias', 'Stack'), model: 'stack' },
  { id: 'projetos', label: t('Projetos', 'Projects'), model: 'projects' },
  { id: 'laboratorio', label: t('Lab', 'Lab'), model: 'lab' },
  { id: 'contato', label: t('Contato', 'Contact'), model: 'key' },
] as const
export type Model = (typeof sections)[number]['model']
export const intro = t(
  'Sou desenvolvedor júnior na Multiloja. Crio APIs, serviços e automações com C#, .NET e Python.',
  'I build APIs, services and automation tools with C#, .NET and Python as a junior developer at Multiloja.',
)
export const about = [
  t(
    'Desde criança, adoro tecnologia. Criava artes no Photoshop, editava vídeos e explorava o 3D no Cinema 4D.',
    'I grew up creating art in Photoshop, editing videos and exploring 3D in Cinema 4D.',
  ),
  t(
    'Hoje prefiro o back-end, mas também gosto de criar telas. O design me ensinou a pensar no que a pessoa precisa ver primeiro.',
    'I love back-end work and enjoy building interfaces too. Design taught me to think about what users need to see first.',
  ),
  t('Nas horas livres, jogo online e vejo animes.', 'Off the clock, I enjoy online games and anime.'),
]

const permanentOffer = t(
  'No fim de novembro, fui o primeiro estagiário da Multiloja a ser efetivado em menos de quatro meses.',
  'In late November, I became the first Multiloja intern to earn a permanent position in under four months.',
)

export const milestones = [
  {
    date: t('Começo', 'Start'),
    title: t('Meus primeiros passos em Java', 'My first steps in Java'),
    text: t(
      'Meu primo Bruno me apresentou à programação. Trabalhei como auxiliar de manutenção para pagar os estudos e aprendi a programar em Java.',
      'My cousin Bruno introduced me to programming. I worked as a maintenance assistant to pay for my studies and learned to code in Java.',
    ),
  },
  {
    date: t('2024', '2024'),
    title: t('Estágio e graduação', 'Internship and graduation'),
    text: t(
      'Em agosto, entrei na Multiloja como estagiário. Naquele ano, concluí Análise e Desenvolvimento de Sistemas no Senac Paraná.',
      'In August, I joined Multiloja as an intern. That same year, I earned my degree in Systems Analysis and Development at Senac Paraná.',
    ),
  },
  {
    date: t('Nov 2024', 'Nov 2024'),
    title: t('Efetivação na Multiloja', 'Joining the team full-time'),
    text: t(
      permanentOffer.pt + ' Em janeiro de 2025, comecei como desenvolvedor júnior.',
      permanentOffer.en + ' I started as a junior developer in January 2025.',
    ),
  },
  {
    date: t('Hoje', 'Today'),
    title: t('Meu dia a dia', 'My work today'),
    text: t(
      'Crio sistemas e melhoro aplicações legadas, da primeira ideia à entrega. Aprendo melhor programando. Hoje curso a pós em Java Applied Engineering na UNIPDS.',
      'I plan and build new software and improve legacy applications. I learn best by writing code. I’m studying Java Applied Engineering at UNIPDS as a postgraduate student.',
    ),
  },
]

export const summary = t(
  'Trabalho com C#, .NET e Python, com foco em APIs e serviços de back-end. Também crio interfaces. Minha experiência com design me ajuda a decidir quais informações o usuário precisa ver em cada etapa.',
  'I work with C#, .NET and Python, focusing on APIs and back-end services. I also build interfaces. My background in design helps me decide what information users need at each step.',
)

export const experience = {
  company: 'Multiloja',
  current: {
    title: t('Desenvolvedor Back-End Júnior', 'Junior Back-End Developer'),
    date: t('Jan 2025 - atual', 'Jan 2025 - present'),
    work: [
      t(
        'Analiso requisitos, proponho soluções e organizo as tarefas de cada projeto até a entrega.',
        'I analyze requirements, propose solutions and plan project tasks through delivery.',
      ),
      t(
        'Crio sistemas completos, com telas de cadastro, fluxos de aprovação e APIs de integração com o ERP.',
        'I build applications with data entry screens, approval workflows and APIs that integrate with the ERP.',
      ),
      t(
        'Desenvolvo robôs e serviços que automatizam rotinas de processamento de dados.',
        'I develop bots and services that automate data processing tasks.',
      ),
      t(
        'Adiciono funcionalidades a sistemas legados, investigo falhas em produção e oriento estagiários.',
        'I add features to legacy applications, investigate production issues and mentor interns.',
      ),
    ],
  },
  internship: {
    title: t('Estágio em Desenvolvimento de Sistemas', 'Software Development Intern'),
    date: t('Ago 2024 - nov 2024', 'Aug 2024 - Nov 2024'),
    achievement: permanentOffer,
  },
}

export const education = [
  {
    school: 'UNIPDS',
    course: t(
      'Pós-graduação em Java Applied Engineering',
      'Postgraduate program in Java Applied Engineering',
    ),
    status: t('Em andamento', 'In progress'),
  },
  {
    school: 'Senac Paraná',
    course: t('Análise e Desenvolvimento de Sistemas', 'Systems Analysis and Development'),
    status: t('Concluído em 2024', 'Completed in 2024'),
  },
]
