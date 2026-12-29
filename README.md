# Gustavo do Carmo Mendes

Sou desenvolvedor back-end em Curitiba. Na Multiloja, trabalho com C#, .NET e Python. Crio APIs, serviços, robôs e telas, além de manter sistemas legados. Comecei a programar em Java e hoje curso a pós-graduação em Java Applied Engineering na UNIPDS.

[LinkedIn](https://linkedin.com/in/gustavo-mendes-ads) · [GitHub](https://github.com/gustavocarmomendes) · [Currículo em português](public/curriculo-gustavo-mendes.pdf) · [Résumé in English](public/resume-gustavo-mendes.pdf)

## Sobre o portfólio

O percurso 3D começa na tecla Enter e passa pela minha história com design e programação, pelo estágio, pela graduação no Senac Paraná e pela efetivação na Multiloja. Depois da trajetória, você pode explorar as tecnologias, conhecer os projetos e testar como uma API responde a diferentes cenários. O modo **Currículo** reúne experiência, formação e projetos em uma página.

[Guia de publicação no GitHub Pages](docs/publicar-no-github.md)

![Tela de entrada com a tecla Enter e o mecanismo em 3D](public/portfolio.jpg)

## Executar localmente

Use Node.js 22.14 ou mais recente com npm. O fluxo de publicação usa Node.js 24.

```sh
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Se a porta estiver ocupada, use o endereço que o Next.js mostrar no terminal. No PowerShell, se a política local bloquear o arquivo `npm.ps1`, use `npm.cmd` nos mesmos comandos.

| Atalho | Destino |
| --- | --- |
| `/` | Experiência em português |
| `/?modo=curriculo` | Currículo direto |
| `/?lang=en` | Experiência em inglês |
| `/?modo=curriculo&lang=en` | Currículo e download do PDF em inglês |
| `/#trajetoria` | Dos primeiros passos em Java ao trabalho atual |
| `/#projetos` e `/#laboratorio` | Galeria e simulação |

A experiência abre com as animações ativas. A rolagem e o menu levam a câmera pelo mesmo percurso nos dois sentidos. Mesmo entre seções distantes, é possível ver as cenas intermediárias e mudar de destino durante o movimento.

**Assistir à história** percorre as sete seções em cerca de 1 min 44 s. Depois da trajetória, a apresentação passa pelas quatro áreas de tecnologias, pelos projetos pessoais e corporativos, demonstra as seis etapas da API no Lab e termina em Contato.

Rolar a página, tocar na cena ou escolher uma seção pausa a reprodução. Use **Continuar** no rodapé para retomar do ponto em que a página ficou. Se você apenas pausou, o tempo de leitura restante é preservado. O botão **×** encerra a apresentação.

Pressionar Enter ou clicar na tecla 3D abre a seção Sobre. Tab percorre os controles e Esc encerra a reprodução, fecha o menu ou sai dos detalhes de um projeto.

## Personalização

| Arquivo | O que editar |
| --- | --- |
| [profile.ts](src/data/profile.ts) | Apresentação, trajetória, experiência, formação, redes e arquivos de currículo |
| [stack.ts](src/data/stack.ts) | Tecnologias por responsabilidade e exemplos de uso |
| [projects.ts](src/data/projects.ts) | Projetos em destaque, ordem na galeria, textos, ícones, cores e fluxos corporativos |
| [lab.ts](src/data/lab.ts) | Etapas, mensagens, cenários e códigos HTTP simulados |
| [public/projects](public/projects) | Capturas de tela dos aplicativos |
| [PDF em português](public/curriculo-gustavo-mendes.pdf) e [PDF em inglês](public/resume-gustavo-mendes.pdf) | Versões para download nos dois modos |

O campo `person.email` vem vazio e o link aparece quando houver um endereço. Para adicionar outras redes, inclua objetos com `label` e `url` em `person.extraLinks`. Os textos da interface usam as chaves `pt` e `en`. A função `t` recebe primeiro a versão em português.

### Galeria

A lista tipada `featured` define os projetos em destaque. Mantenha pelo menos uma entrada. Para destacar outro projeto, adicione os textos em ambos os idiomas, o nome exato do repositório em `repo`, a lista de tecnologias, a cor e o nome do arquivo em `public/projects`. O campo opcional `demo` aceita um endereço HTTPS. A posição no arquivo determina a ordem na galeria. Os controles de seleção continuam disponíveis na lista à esquerda, inclusive para galerias grandes.

O navegador consulta a API pública do GitHub e combina os dados com a seleção local. A consulta traz até 100 repositórios por atualização e dispensa token. O site mostra a data de atualização, uma demonstração quando houver um endereço e a opção de consultar outros repositórios públicos. A galeria principal funciona mesmo sem a resposta da API. Não coloque chaves privadas no código do cliente.

As capturas e as descrições têm como fonte os repositórios de [controle de tempo](https://github.com/gustavocarmomendes/Time-Manager-Project), [caixa de peixaria](https://github.com/gustavocarmomendes/Fish-sale-Project) e [cadastro de atletas](https://github.com/gustavocarmomendes/Athlete-Registration-And-Visualization-Project). Os trabalhos corporativos ficam em `corporate` e usam ilustrações sem dados empresariais.

### Currículos em PDF

O botão de download usa o idioma da interface. Os arquivos prontos ficam em `public/` e a publicação dispensa Python. Para recriar os dois PDFs, edite os dados em [profile.ts](src/data/profile.ts), [stack.ts](src/data/stack.ts) e [projects.ts](src/data/projects.ts). Na raiz do projeto, com Python 3.9 ou superior e Node instalados, execute os comandos abaixo.

```sh
python -m pip install reportlab
python scripts/resume.py
```

O [gerador](scripts/resume.py) substitui os PDFs existentes e verifica os limites da página. Abra os dois para revisar a diagramação antes do build. Se preferir usar arquivos exportados de um editor de texto, salve-os com os nomes definidos em `person.resume.pt` e `person.resume.en`. O diretório local `documentos/` fica fora do Git.

## Estrutura técnica

- **Next.js App Router e React** geram HTML estático com TypeScript. O conteúdo e os controles são elementos HTML. As fontes Inter e IBM Plex Mono são servidas localmente.
- **Three.js e GLSL** entram por importação dinâmica. [stage.ts](src/graphics/stage.ts) sincroniza câmera, ponteiro, rolagem, projeção dos controles e qualidade. A renderização desacelera em repouso e para em abas ocultas. Quando o WebGL usa o processador, o site reduz a resolução do cenário, simplifica os feixes de luz e descarta os componentes da placa fora do campo de visão. O texto continua na resolução da tela.
- **Rolagem e narrativa** usam as distâncias das seções em [journey.css](src/app/journey.css). [route.ts](src/graphics/route.ts) mantém a mesma posição para câmera e legendas. [useJourney.ts](src/components/useJourney.ts) sincroniza o conteúdo, [usePlayback.ts](src/components/usePlayback.ts) controla o menu e a reprodução, e [tour.ts](src/graphics/tour.ts) define os tempos de deslocamento e leitura.
- **Câmera** percorre um circuito tridimensional contínuo. [path.ts](src/graphics/path.ts) define as posições da câmera, a direção do olhar, a inclinação e a lente. [environment.ts](src/graphics/environment.ts) monta a placa e [stream.ts](src/graphics/stream.ts) conecta os componentes com pulsos de luz. Os modelos da trajetória estão em [career.ts](src/graphics/career.ts).
- **Geometria e materiais** são gerados em [src/graphics](src/graphics). A tecla, as molas, o processador, os módulos, os caminhos de dados e as inscrições são definidos em código. A cena ativa usa um único canvas WebGL 2.
- **Sem WebGL** a página usa imagens WebP locais e mantém as ações em HTML. Depois de alterar os modelos, rode `npm run stills` com o servidor de desenvolvimento em execução. Para outra porta, use `npm run stills -- http://127.0.0.1:3012`.
- **Laboratório** simula a recepção, a validação, as regras de negócio, a integração, a persistência e o retorno da resposta. O reenvio após sucesso demonstra a duplicidade. Os dados são fictícios e nenhuma nota é enviada a um serviço real.

## Verificação e exportação

```sh
npm run lint
npm run typecheck
npm run build
npm test
npm run preview
```

O build gera `out/` e o preview atende em [127.0.0.1:4173](http://127.0.0.1:4173). Os testes iniciam e encerram o próprio servidor na porta 4174. Execute o build antes dos testes e repita-o após alterações. O Playwright usa o Chrome instalado. Para usar o Chromium do Playwright, instale-o com `npx playwright install chromium` e defina a variável `PW_CHANNEL` como `chromium`.

Os testes cobrem navegação, rolagem nos dois sentidos, pausa e retomada, modo Currículo, idioma, download, galeria, cenários do laboratório, movimento da câmera na primeira visita e visualização em diferentes larguras. A API é simulada nos testes para que a disponibilidade do GitHub não afete o resultado.

## Publicar no GitHub Pages

Siga o [passo a passo de publicação](docs/publicar-no-github.md) para revisar os arquivos, enviá-los ao repositório e configurar o Pages. O [fluxo](.github/workflows/pages.yml) é manual. Depois de cada envio, abra **Actions → Publicar portfólio no GitHub Pages → Run workflow**, selecione `main` e confirme.

O fluxo também preenche `SITE_URL` com o endereço público para o link canônico e a prévia ao compartilhar nas redes sociais. Em outra hospedagem, informe essa variável no build com a URL completa do portfólio.

Para reproduzir o caminho desse repositório no PowerShell, use os comandos abaixo na mesma sessão.

```powershell
$env:NEXT_PUBLIC_BASE_PATH = '/portfolio'
$env:SITE_URL = 'https://gustavocarmomendes.github.io/portfolio'
npm.cmd run build
npm.cmd test
npm.cmd run preview
```

Abra [127.0.0.1:4173/portfolio/](http://127.0.0.1:4173/portfolio/). As variáveis valem para essa sessão do PowerShell. Para voltar ao caminho local padrão, abra outro terminal e gere o build novamente.
