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

Este repositório contém o **protótipo da 3.ª entrega** (15 e 16/12/2026), que implementa os **10 requisitos prioritários** definidos na 2.ª entrega.

---

## 🌐 Site

**https://commonplan-g11-h8ckehh6h0d5hqes.italynorth-01.azurewebsites.net/**

O site está alojado no Azure e é **atualizado automaticamente** sempre que algo entra no `main`. Ninguém precisa de fazer deploy à mão nem de ter acesso ao Azure. A primeira vez pode demorar 10–30 segundos a carregar.

---

## 🎯 Requisitos a implementar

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

---

## 🛠️ Tecnologias

| Parte | Tecnologia | Requisito |
|---|---|---|
| Aplicação web | React + TypeScript (Vite), Tailwind CSS, Three.js | RT-06 |
| Servidor | Node.js + TypeScript, Express (API REST) | RT-07 |
| Base de dados | PostgreSQL (Azure, região Belgium Central) com Prisma | RT-08 |
| Alojamento | Microsoft Azure App Service, região Italy North (UE) | RT-09 |
| Controlo de versões | Git + GitHub, deploy automático com GitHub Actions | RT-11 |

---

## 📁 Estrutura do Projeto

```text
commonplan/
├── README.md
├── .gitignore                  # ignora node_modules/, dist/, .env, ficheiros gerados
├── .github/
│   └── workflows/              # deploy automático para o Azure (não mexer)
├── frontend/                   # aplicação web (React + Vite)
│   ├── index.html
│   ├── vite.config.ts          # inclui o proxy /api → backend
│   ├── package.json
│   ├── public/                 # favicon e ficheiros estáticos
│   └── src/
│       ├── components/         # componentes reutilizáveis (ex.: settings/, reusable/)
│       ├── context/            # ThemeContext: tema claro/escuro e idioma
│       ├── data/               # dados fixos
│       ├── translations/       # textos em pt.ts e en.ts
│       ├── types/              # tipos TypeScript
│       ├── App.tsx
│       ├── main.tsx
│       └── index.css           # estilos globais (Tailwind)
└── backend/                    # servidor (Node.js + TypeScript + Express)
    ├── package.json
    ├── .env.example            # modelo do .env (sem password)
    ├── prisma.config.ts        # configuração do Prisma
    ├── prisma/
    │   ├── schema.prisma       # modelos da base de dados
    │   └── migrations/         # histórico de alterações à BD (gerado pelo Prisma, não editar)
    └── src/
        ├── server.ts           # arranca o servidor
        ├── app.ts              # configura o Express: /api e frontend
        ├── db.ts               # ligação à base de dados (Prisma)
        └── routes/             # rotas da API — é aqui que se trabalha
            ├── index.ts        # regista todas as rotas
            └── health.ts       # GET /api/health (teste)
```

---

## 🧰 O que instalar

- **Node.js 24 LTS** — confirmar com `node -v` (deve mostrar `v24.x`). Se não tiverem ou for mais antigo, instalar em [nodejs.org](https://nodejs.org) ou no Windows com `winget install OpenJS.NodeJS.LTS` (depois fechar e voltar a abrir o terminal)
- **VS Code** com as extensões:
  - **ESLint** — mostra erros no código
  - **Tailwind CSS IntelliSense** — autocomplete das classes do Tailwind
  - **Prisma** — cores, autocomplete e formatação no `schema.prisma`

Não é preciso conta nem ferramentas do Azure.

---

## 🧪 Como correr localmente
### 1. Primeira vez (setup)

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install 
```

É preciso o ficheiro .env, está no discord e meter em backend/. Não fazer commit disso

### 2. Arrancar (testar localmente)

| Terminal | Pasta | Comando | Para quê |
|---|---|---|---|
| 1 | `backend` | `npm run dev` | API em http://localhost:3000 |
| 2 | `frontend` | `npm run dev` | **Site em http://localhost:5173** ← é este que se abre |
| 3 *(opcional)* | `backend` | `npx prisma studio` | Ver/editar a base de dados em http://localhost:5555 |

---

## ➕ Adicionar uma página nova

1. **Página** → criar `frontend/src/pages/NomeDaPagina.tsx`. A página **só importa** o componente (ou os componentes) que a compõem, não tem lógica nem layout
2. **Componentes** → todo o desenvolvimento da página é feito em `frontend/src/components/<nome-da-pagina>/` 
Partes que se usam em várias páginas vão para `components/reusable/`.
3. **Rota** → registar a página em `frontend/src/App.tsx`:
   - precisa de login → **dentro** do bloco `<Route element={<ProtectedRoute />}>`
4. **Traduções** → todos os textos da página vão para `translations/pt.ts` **e** `translations/en.ts` (mesma chave nos dois), e no componente usa-se `t('...')`.
5. **Tipos e dados fixos** → tipos TypeScript em `src/types/`, listas fixas (opções, ícones…) em `src/data/`.
6. **Estilos** → Tailwind diretamente nas classes. Usar as cores do projeto (`bg-brand`, `text-brand`…) e **sempre** a versão escura com `dark:` (ex.: `bg-white dark:bg-gray-800`).
7. **Coisas que já existem e devem ser usadas:**
   - utilizador com sessão → `const { utilizador } = useAuth()` para meter nomes, papeis etc no frontend da pagina
   - mensagens de sucesso/erro → `showToast('success', t('...'), savedTheme)`

## 🚀 Deploy

1. O **GitHub Actions** compila e publica no Azure sozinho (1–2 minutos). O resultado aparece no separador **Actions** do repositório: ✅ verde = publicado, ❌ vermelho = falhou (o site continua com a versão anterior).
2. ⚠️ **Tudo o que entra no `main` vai para o site.** Testar sempre localmente (`npm run dev` e `npm run build`) antes de fazer merge.

---

## ✅ Progresso

- [x] Estrutura do repositório e aplicação web (React + Vite + TypeScript + Tailwind)
- [x] Tema claro/escuro e idioma (PT/EN)
- [x] Alojamento no Azure (App Service, Italy North)
- [x] Deploy automático do frontend (GitHub Actions)
- [x] Backend (Express + Prisma) ligado à base de dados PostgreSQL no Azure
- [x] Deploy automático do backend
- [ ] Modelos da base de dados a partir do diagrama de classes
- [ ] Rotas e páginas (React Router)
- [ ] Autenticação e papéis
- [ ] Editor 2D: planta, áreas e elementos
- [ ] Camadas por especialidade e permissões
- [ ] Deteção de colisões em 2D
- [ ] Snapshots
- [ ] Notas: criar, encaminhar e atribuir
- [ ] Critérios de aceitação dos 10 requisitos
- [ ] Apresentação (15 e 16/12/2026)