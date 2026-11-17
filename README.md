# 🏗️ CommonPlan — Protótipo Funcional (Engenharia de Requisitos 2026/2027)

## 👥 Autores (Grupo 11)

- Afonso Quintas — 2178224
- Gustavo Ribeiro — 2177224
- Igor Silva — 2172624
- José Micael Ribeiro — 2033117

**Cliente:** Prof. Filipe Quintal
**Docentes:** Prof. Mary Barreto, Prof. Filipe Quintal, Prof. Pedro Andrade

## 📌 Visão Geral do Projeto

Este projeto é desenvolvido no âmbito da unidade curricular de **Engenharia de Requisitos** (Projeto A).

O **CommonPlan** é um sistema colaborativo de planeamento e validação de espaços. Os profissionais (projetista, técnicos de especialidade e gestor de projeto) trabalham o mesmo projeto em camadas, uma por especialidade, e o sistema deteta incompatibilidades entre elas antes da obra. O cliente valida o projeto em Realidade Mista e deixa notas, que o gestor encaminha aos técnicos.

O sistema completo tem três partes:

- **Aplicação web** — usada pelos profissionais para trabalhar o projeto em 2D (e 3D)
- **Servidor** — API, permissões e base de dados
- **Aplicação de Realidade Mista** — usada pelo cliente no Meta Quest

Este repositório contém o **protótipo da 3.ª entrega** (15 e 16/12/2026), que implementa os **10 requisitos prioritários** definidos na 2.ª entrega. Como nenhum deles pertence à aplicação de Realidade Mista, o protótipo inclui apenas a **aplicação web** e o **servidor**.

---

## 🌐 Site

**https://commonplan-g11-h8ckehh6h0d5hqes.italynorth-01.azurewebsites.net/**

O setup está feito: o site está alojado no Azure e é **atualizado automaticamente** sempre que algo entra no `main`. Ninguém precisa de fazer deploy à mão nem de ter acesso ao Azure. A primeira visita pode demorar 10–30 segundos a carregar.

---

## 🎯 Requisitos implementados

| # | ID | Requisito | Parte |
|---|---|---|---|
| 1 | RF-PR-05.1 | Criar um projeto a partir de uma planta em branco | Web |
| 2 | RF-NT-30.1 | Atribuir uma nota a um técnico | Web + servidor |
| 3 | RF-SV-26 | Impedir o snapshot com colisões ativas | Servidor + web |
| 4 | RF-CE-13.1 | Consultar as camadas das outras especialidades | Web |
| 5 | RF-PR-07.1 | Dividir o espaço em áreas | Web (editor 2D) |
| 6 | RF-CE-10.1 | Adicionar um elemento à sua camada | Web (editor 2D) |
| 7 | RF-CE-10.2 | Alterar as características de um elemento | Web (editor 2D) |
| 8 | RF-NT-29 | Encaminhar as notas novas ao gestor | Servidor + web |
| 9 | RF-UA-04 | Impedir que um técnico altere outra camada | Servidor + web |
| 10 | RF-VI-14 | Visualizar o projeto em 2D | Web |

**Funcionalidades de suporte** (fora dos 10, mas necessárias para o fluxo funcionar):

- Autenticação e papéis (gestor, projetista, técnico, cliente)
- Deteção de colisões em 2D, por sobreposição de elementos (versão simples do RF-VC-19.1)
- Formulário para criar notas na web, que simula o cliente (no sistema completo, as notas são criadas em Realidade Mista)
- Biblioteca interna de elementos genéricos (mesa, cadeira, tomada, ponto de rede, extintor…)

**Fora do protótipo:** aplicação de Realidade Mista (Unity), importação de modelos BIM/IFC e edição em tempo real.

---

## 🛠️ Tecnologias

| Parte | Tecnologia | Requisito |
|---|---|---|
| Aplicação web | React + TypeScript (Vite), Tailwind CSS, Three.js | RT-06 |
| Servidor | Node.js (TypeScript), API REST | RT-07 |
| Base de dados | PostgreSQL (com Prisma) | RT-08 |
| Alojamento | Microsoft Azure App Service, região Italy North (UE) | RT-09 |
| Controlo de versões | Git + GitHub, deploy automático com GitHub Actions | RT-11 |

---

## 📁 Estrutura do Projeto

```text
commonplan/
├── README.md
├── .gitignore                  # ignora node_modules/, dist/, .env, logs, .vscode/
├── .github/
│   └── workflows/              # deploy automático para o Azure (não mexer)
├── frontend/                   # aplicação web (React + Vite)
│   ├── index.html
│   ├── vite.config.ts
│   ├── package.json
│   └── src/
│       ├── components/         # componentes reutilizáveis (ex.: settings/, reusable/)
│       ├── context/            # ThemeContext: tema claro/escuro e idioma
│       ├── data/               # dados fixos (opções de tema e idioma)
│       ├── translations/       # textos em pt.ts e en.ts
│       ├── types/              # tipos TypeScript
│       ├── App.tsx
│       ├── main.tsx
│       └── index.css           # estilos globais (Tailwind)
└── backend/                    # servidor (Node.js + TypeScript) — ainda por criar
```

*Estrutura inicial; vai crescer com as páginas (`pages/`) e o backend.*

---

## 🧪 Como correr localmente

```bash
cd frontend
npm install        # só da primeira vez (ou quando alguém adicionar uma dependência)
npm run dev        # abre em http://localhost:5173
```

Antes de fazer merge, confirmar também que compila sem erros:

```bash
npm run build
```

**Textos e idiomas:** não escrever texto diretamente nos componentes. Adicionar a chave em `src/translations/pt.ts` **e** em `src/translations/en.ts`, e usar:

```tsx
const { t } = useTheme()
<h1>{t('app.subtitle')}</h1>
```

**Tema escuro:** usar as classes `dark:` do Tailwind (ex.: `bg-white dark:bg-gray-800`).

---

## 🌿 Como trabalhar

1. O **GitHub Actions** compila e publica no Azure sozinho (1–2 minutos). O resultado aparece no separador **Actions** do repositório: ✅ verde = publicado, ❌ vermelho = falhou (o site continua com a versão anterior)
2. ⚠️ **Tudo o que entra no `main` vai para o site.** Testar sempre localmente (`npm run dev` e `npm run build`) antes de fazer merge. Nunca fazer push diretamente para o `main`.

| Área | Requisitos | Responsável |
|---|---|---|
| Editor 2D | RF-PR-05.1, RF-PR-07.1, RF-CE-10.1, RF-CE-10.2, RF-VI-14 | *a definir* |
| Servidor, camadas e permissões | RF-CE-13.1, RF-UA-04 | *a definir* |
| Notas e snapshots | RF-NT-29, RF-NT-30.1, RF-SV-26 | *a definir* |
| Colisões, critérios de aceitação e apresentação | — | *a definir* |

---

## ✅ Progresso

- [x] Estrutura do repositório e aplicação web (React + Vite + TypeScript + Tailwind)
- [x] Tema claro/escuro e idioma (PT/EN)
- [x] Alojamento no Azure (App Service, Italy North)
- [x] Deploy automático (GitHub Actions)
- [ ] Rotas e páginas (React Router)
- [ ] Servidor (backend) e base de dados a partir do diagrama de classes
- [ ] Autenticação e papéis
- [ ] Editor 2D: planta, áreas e elementos
- [ ] Camadas por especialidade e permissões
- [ ] Deteção de colisões em 2D
- [ ] Snapshots
- [ ] Notas: criar, encaminhar e atribuir
- [ ] Critérios de aceitação dos 10 requisitos
- [ ] Apresentação (15 e 16/12/2026)