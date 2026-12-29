# Como publicar o portfólio no GitHub Pages

O projeto já está ligado a [gustavocarmomendes/portfolio](https://github.com/gustavocarmomendes/portfolio) pela branch `main`. O `git push` envia os arquivos para o repositório. Para colocar o site no ar, execute o fluxo de publicação manual no passo 4.

**Endereço esperado após a publicação**  
[gustavocarmomendes.github.io/portfolio/](https://gustavocarmomendes.github.io/portfolio/)

## 1. Confira a pasta e o destino

No Windows, abra a pasta `portfolio` no Explorador de Arquivos, digite `powershell` na barra de endereço e pressione Enter. Se já tem um terminal aberto em outro lugar, use `Set-Location -LiteralPath "$HOME\Documents\Projetos Dev\portfolio"`.

```powershell
git status -sb
git remote -v
node --version
```

Confira se a primeira linha começa com `## main` e se `origin` aponta para `https://github.com/gustavocarmomendes/portfolio.git`. Se o endereço for diferente, confirme a pasta antes de enviar os arquivos. Este projeto já tem histórico Git. Use o repositório existente.

Use Node.js 22.14 ou superior. O fluxo no GitHub usa a versão 24. Se acabou de clonar o projeto ou faltam dependências, execute `npm.cmd ci` antes do próximo passo.

## 2. Verifique o site no computador

Execute uma linha por vez. Se algum comando indicar erro, corrija a causa antes de continuar.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd test
```

Os testes usam o Chrome. Para usar o Chromium, consulte a seção [Verificação e exportação](../README.md#verificação-e-exportação). Para conferir o resultado visual, execute `npm.cmd run preview`, abra [a prévia local](http://127.0.0.1:4173/) e pressione **Ctrl+C** no terminal quando terminar.

## 3. Envie o código ao GitHub

Primeiro, selecione os arquivos da pasta e confira o que entrará no commit.

```powershell
git add -- .
git diff --cached --stat
git status --short
```

- Na primeira publicação, confira se a lista inclui `.github/workflows/pages.yml`, `package-lock.json`, `src/`, `public/` e os dois currículos em PDF.
- Os diretórios `node_modules/`, `.next/`, `out/`, `tmp/` e `documentos/` ficam fora do envio. Os arquivos de `public/` ficarão disponíveis para download.
- Se aparecer algum arquivo pessoal, use `git restore --staged -- "caminho/do/arquivo"`, substituindo o caminho pelo nome exibido. Isso mantém o arquivo no computador. Revise a lista novamente.

Quando a lista estiver correta, execute as linhas a seguir. Se o Git abrir a tela de login, entre com a conta que tem acesso de escrita ao repositório.

```powershell
git commit -m "Publica portfólio com trajetória, projetos e currículos"
git push -u origin main
```

Abra [os arquivos na branch main](https://github.com/gustavocarmomendes/portfolio/tree/main) e confirme se o novo commit aparece. Se o envio for recusado por alterações remotas, execute `git fetch origin` e `git log --oneline --left-right main...origin/main` para comparar o histórico antes de integrar as mudanças. Evite forçar o envio.

## 4. Ative o Pages e publique

Na primeira vez, confirme que o repositório tem acesso ao Pages e que sua conta pode alterar as configurações. No GitHub Free, o Pages está disponível em repositórios públicos. Se o repositório for privado, [confira os planos e as permissões](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) antes de mudar a visibilidade.

1. Abra [Settings → Pages](https://github.com/gustavocarmomendes/portfolio/settings/pages). Em **Build and deployment → Source**, selecione **GitHub Actions**. O [arquivo de publicação](../.github/workflows/pages.yml) já faz parte do projeto.
2. Acesse [Actions → Publicar portfólio no GitHub Pages](https://github.com/gustavocarmomendes/portfolio/actions/workflows/pages.yml).
3. Clique em **Run workflow**, escolha **main** e confirme em **Run workflow**. Para essa [execução manual](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow), o arquivo do fluxo precisa estar na branch padrão do repositório.
4. Abra a execução e espere **build** e **deploy** ficarem verdes. O fluxo instala as dependências, verifica o código, gera a pasta `out/` e a publica com o caminho `/portfolio` configurado pelo Pages.
5. Abra o link exibido em **deploy** ou use **Visit site** em **Settings → Pages**. O GitHub informa que [a atualização pode levar até dez minutos](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

## 5. Confira os links que vai compartilhar

| Abra depois da publicação | O que conferir |
| --- | --- |
| [Página principal](https://gustavocarmomendes.github.io/portfolio/) | Role a página nos dois sentidos e experimente **Assistir à história**. |
| [Currículo em português](https://gustavocarmomendes.github.io/portfolio/?modo=curriculo) | Confira formação, datas, GitHub, LinkedIn e o PDF em português. |
| [Currículo em inglês](https://gustavocarmomendes.github.io/portfolio/?modo=curriculo&lang=en) | Clique em **Download CV** e abra o PDF em inglês. |
| [Projetos](https://gustavocarmomendes.github.io/portfolio/#projetos) | Abra um projeto e confira as imagens no celular. |

No GitHub, você também pode editar **About** na página do repositório e colar o endereço publicado no campo **Website**.

## Nas próximas atualizações

Repita os passos 2 e 3 com uma mensagem que descreva a mudança. Se alterou o currículo, [gere os PDFs](../README.md#currículos-em-pdf) antes do build. Em seguida, execute **Run workflow** novamente. A escolha de **GitHub Actions** em **Settings → Pages** fica salva.

| Problema | Como resolver |
| --- | --- |
| O botão **Run workflow** não aparece | Confira se o fluxo está na branch padrão, se o Actions está habilitado e se sua conta tem acesso de escrita. |
| **build** ou **deploy** ficou vermelho | Abra o primeiro passo com erro. Se aparecer `Get Pages site failed`, confira a fonte em **Settings → Pages** e execute o fluxo de novo. |
| A página retorna 404 ou faltam imagens | Use a URL de **deploy**, incluindo `/portfolio/`. Confira se o fluxo publicou `out/` e se as imagens estão em `public/` no GitHub. |
| O site continua com o texto antigo | Compare o commit da última execução com o da branch `main`. Se forem diferentes, execute **Run workflow** na branch atualizada. |
