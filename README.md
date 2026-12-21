# 🚀 Portfólio — Kelvin Saldanha Mateus

![GitHub repo size](https://img.shields.io/github/repo-size/Kelvinsaldanha/portfolio)
![GitHub stars](https://img.shields.io/github/stars/Kelvinsaldanha/portfolio?style=social)
![GitHub last commit](https://img.shields.io/github/last-commit/Kelvinsaldanha/portfolio)
![GitHub license](https://img.shields.io/github/license/Kelvinsaldanha/portfolio)

Bem-vindo ao repositório do meu portfólio pessoal! Este site foi desenvolvido para apresentar meus projetos, experiências, formação acadêmica e publicações na área de **Equipamentos Biomédicos** e **Tecnologia**. O projeto é construído com foco em **performance**, **acessibilidade** e **design responsivo**.

---

## ✨ Funcionalidades

| Funcionalidade | Descrição |
| :--- | :--- |
| 🌙 **Modo Escuro (Dark Mode)** | Suporte nativo com detecção de preferência do sistema (via `prefers-color-scheme`) e persistência da escolha do usuário com `localStorage`. |
| 📱 **Design Responsivo** | Layout otimizado para celulares, tablets e desktops, com breakpoints cuidadosos e grid/flexbox. |
| 🍔 **Menu Mobile Intuitivo** | Menu hambúrguer com animações suaves, suporte a gestos (swipe) e fechamento com tecla `Escape`. |
| ✨ **Animações de Entrada** | Efeitos de *fade-in* ao rolar a página, utilizando `IntersectionObserver` para performance. |
| 🎴 **Efeito Cascade (Stagger)** | Entrada fluida e escalonada nos cards de projetos, publicações e conquistas. |
| 📚 **Sistema "Ver Mais"** | Exibição progressiva de publicações, carregando mais conteúdo sob demanda. |
| 🔝 **Botão "Voltar ao Topo"** | Aparece dinamicamente após um certo scroll, com rolagem suave. |
| 🖼️ **Lightbox** | Ampliação de imagens em projetos e publicações, com navegação por teclado (setas e `Escape`). |
| ♿ **Acessibilidade** | Links de salto (*skip-links*), ARIA labels, foco visível e tratamento de imagens quebradas. |
| 🔍 **SEO Otimizado** | Meta tags, Open Graph, Twitter Cards, JSON-LD, `sitemap.xml` e `robots.txt`. |
| 📄 **Página 404 Personalizada** | Experiência de erro amigável e funcional, com links para outras seções. |

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Uso |
| :--- | :--- |
| **HTML5** | Estrutura semântica das páginas, garantindo boa acessibilidade e SEO. |
| **CSS3** | Estilização avançada com variáveis nativas, Flexbox, Grid, animações e temas claro/escuro. |
| **JavaScript (ES6+)** | Interatividade, manipulação de DOM, APIs nativas e lógica de configuração, sem dependências externas. |
| **Jekyll** | Gerador de sites estáticos que permite reutilizar layouts (`_layouts`), componentes (`_includes`) e dados estruturados (`_data`). |
| **Git & GitHub** | Controle de versão distribuído e hospedagem gratuita via GitHub Pages. |
| **Google Fonts** | Tipografia moderna e legível (fonte Inter). |
| **Devicon & Font Awesome** | Ícones para exibir tecnologias e ferramentas de forma visual. |

---

## Estrutura

- **Páginas HTML** na raiz, com endereços gerados pelo Jekyll.
- **`_layouts/` e `_includes/`** guardam o layout, a navegação e o rodapé.
- **`_data/`** contém publicações, conquistas e certificados.
- **`images/`** contém fotos, ilustrações, currículo e certificados já disponíveis.
- **`style.css`, `project.css` e `script.js`** guardam a apresentação e as interações compartilhadas.
- **`tools/`** guarda o editor de publicações e as verificações locais. A pasta é excluída da saída publicada.

## Prévia local

Use Ruby 3.2 ou mais recente e Bundler 4.0.19, conforme o lockfile. A prévia deste projeto foi testada com Ruby 4. No Windows, use RubyInstaller com Devkit. Se houver mais de uma instalação de Ruby, confirme com `ruby --version` e `bundle --version` antes de instalar as dependências. Caso o PowerShell selecione Ruby 3.1, invoque o Ruby compatível e o script `bundle` da mesma instalação por seus caminhos completos.

```sh
bundle install
bundle exec jekyll build --strict_front_matter
bundle exec jekyll serve --host 127.0.0.1 --port 4000
```

Abra [a prévia local](http://127.0.0.1:4000/portfolio/). O caminho `/portfolio/` vem de `baseurl` no `_config.yml`. O GitHub Pages usa o build gerenciado e suas próprias versões de dependências. O lockfile local foi resolvido para Windows. Se for desenvolver no Linux, rode `bundle lock --add-platform x86_64-linux` com acesso ao RubyGems antes do build. Mantenha os templates compatíveis com Jekyll 3.x e Liquid 4.

## Verificações

```sh
python tools/verify_site.py _site
node --check script.js
```

Para a suíte de navegador, disponibilize Playwright no ambiente Node e mantenha a prévia em execução. O teste usa Chromium e aceita `PORTFOLIO_URL` e `CHROMIUM_PATH` para apontar a outro endereço local ou a uma instalação existente do navegador. Em ambientes que bloqueiam loopback, defina `PORTFOLIO_BUILD_DIR` como o caminho de `_site` para testar a mesma saída no Chromium com interceptação local de recursos.

```sh
node tools/browser-checks.cjs
```

## Editar conteúdo

- Cadastre os cards em `_data/projetos.json`. A Home mostra os registros com `featured: true`. Use `status` apenas quando houver um estado a exibir. Atualize a capa e a legenda no mesmo registro.
- Use `_data/conquistas.yml` para medalhas. Preserve identificadores únicos e uma das classes `diamante`, `ouro`, `prata`, `bronze` ou `honra`. O site ordena os anos e classificações. Em empates, mantém a ordem de cadastro.
- Use `_data/certificados.yml` para associar miniatura, imagem de leitura e PDF ao ID da conquista. O visualizador abre a imagem e oferece um comando de download separado.
- Edite pessoas e vínculos em `_data/equipes_projetos.json`. Nome, retrato e canais de contato ficam no cadastro da pessoa. Função e contribuição ficam na participação. Inclua somente retratos e contatos cuja divulgação tenha sido autorizada.
- Atualize `_data/publicacoes.json` para editar a lista de Publicações. A Home exibe uma seleção editorial própria de publicações. Quando houver uma miniatura otimizada, registre-a em `_data/publicacoes_midia.json` usando o caminho da foto original como chave. A ampliação usa o original. Sem miniatura cadastrada, o card usa a foto original.

Para usar o editor de publicações, inclua temporariamente `tools/admin-publicacoes.html` no build local e abra `/portfolio/admin-publicacoes/`. Exporte o JSON e revise as alterações em `_data/publicacoes.json`. Restaure a exclusão antes de publicar.

### Mídia pendente

- Eye Tracker CKK: a página incorpora o vídeo hospedado no site oficial do projeto. A foto da apresentação e a captura do site ainda aguardam os arquivos originais.
- Conquistas: as fotos das medalhas aguardam os originais. Os cartões de texto e os PDFs de certificados permanecem disponíveis.
