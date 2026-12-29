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
    'Quando criança, eu criava artes no Photoshop, editava vídeos e aprendia a fazer cenas em 3D no Cinema 4D.',
    'As a kid, I made graphics in Photoshop, edited videos and taught myself to build 3D scenes in Cinema 4D.',
  ),
  t(
    'Se eu pudesse mostrar este site àquele garoto, começaria pela tecla Enter. Ele ia querer saber como fiz as molas se mexerem.',
    'If I could show that kid this site, I’d start with the Enter key. He’d want to know how I made the springs move.',
  ),
  t(
    'Hoje, o que eu mais gosto de programar é o que acontece depois do clique.',
    'These days, my favorite part to build is what happens after the click.',
  ),
]

const permanentOffer = t(
  'No fim de novembro, fui o primeiro estagiário da Multiloja a ser efetivado em menos de quatro meses.',
  'In late November, I became the first Multiloja intern to earn a permanent position in under four months.',
)

export const milestones = [
  {
    date: t('Começo', 'Start'),
    title: t('Quero ser programador', 'I want to be a developer'),
    text: t(
      'Esse sonho começou quando meu primo Bruno me mostrou o que um desenvolvedor fazia. Trabalhei como auxiliar de manutenção para pagar os estudos e aprendi a programar em Java.',
      'It started when my cousin Bruno showed me what a developer did. I worked as a maintenance assistant to pay for school and learned to write my first programs in Java.',
    ),
  },
  {
    date: t('2024', '2024'),
    title: t('Será que vou ficar', 'Will they keep me on'),
    punctuation: '?',
    text: t(
      'Em agosto, comecei o estágio na Multiloja. Era o ano da minha formatura no Senac Paraná. Mesmo recebendo outras propostas, eu achava que não iam me efetivar ali.',
      'I joined Multiloja as an intern in August, the year I graduated from Senac Paraná. Even with other offers coming in, I didn’t think I’d get to stay.',
    ),
  },
  {
    date: t('Nov 2024', 'Nov 2024'),
    title: t('Sou programador', 'I’m a developer'),
    text: t(
      'Era a frase que eu sonhava dizer. ' +
        permanentOffer.pt +
        ' Em janeiro de 2025, comecei como desenvolvedor júnior.',
      'I could finally say it. ' +
        permanentOffer.en +
        ' In January 2025, I started as a junior developer.',
    ),
  },
  {
    date: t('Hoje', 'Today'),
    title: t('Minha vez de ajudar', 'My turn to help'),
    text: t(
      'Continuo aprendendo na pós em Java Applied Engineering na UNIPDS. Quando oriento um estagiário, lembro de como uma conversa com o Bruno mudou a minha vida.',
      'I’m studying Java Applied Engineering at UNIPDS. When I mentor an intern, I think of how one conversation with Bruno changed my life.',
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
