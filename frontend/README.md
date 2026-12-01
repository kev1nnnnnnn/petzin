# PetzIn — Frontend

Este é o frontend do PetzIn, um sistema desenvolvido como parte de um desafio técnico.

A ideia do projeto é facilitar o gerenciamento de um hotel e creche para animais, substituindo os controles feitos em planilhas por uma aplicação web onde seja possível cadastrar proprietários, animais, gerenciar os canis e controlar as reservas.

Desenvolvi a interface pensando em deixar as informações organizadas e facilitar as tarefas do dia a dia.

## Tecnologias utilizadas

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- TanStack React Query
- Axios
- Lucide React
- Recharts
- Sonner

Escolhi essa stack por já ter experiência com React e TypeScript. Também utilizei o TanStack React Query para facilitar o gerenciamento das requisições à API e o Axios para realizar a comunicação com o backend.

## O que foi desenvolvido

### Dashboard

Uma tela inicial para acompanhar a situação geral do hotel, com:

- Quantidade de proprietários e animais cadastrados.
- Total de canis ativos.
- Reservas em andamento.
- Ocupação e disponibilidade dos canis.
- Check-ins e check-outs previstos para o dia.
- Gráfico com as reservas dos últimos sete dias.
- Resumo das reservas por status.
- Lista das reservas mais recentes.

### Proprietários

- Cadastro de proprietários.
- Listagem dos registros.
- Edição de informações.
- Exclusão de proprietários.
- Paginação dos resultados.

### Animais

- Cadastro de animais vinculados aos seus proprietários.
- Listagem dos animais cadastrados.
- Edição e exclusão de registros.
- Paginação dos resultados.

### Canis

- Visualização dos canis cadastrados.
- Cadastro e edição.
- Ativação e desativação.
- Acompanhamento da disponibilidade.

### Reservas

- Cadastro e listagem de reservas.
- Consulta dos detalhes de cada reserva.
- Visualização dos animais e canis vinculados.
- Atualização do status da hospedagem.
- Paginação dos resultados.

## Organização das pastas

O projeto foi organizado para manter cada parte da aplicação em seu devido lugar:

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   └── ui/
│   ├── lib/
│   ├── pages/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

- `components`: componentes reutilizáveis da interface.
- `layout`: estrutura principal e navegação do sistema.
- `pages`: telas de cada funcionalidade.
- `services`: serviços responsáveis pelas chamadas à API.
- `lib`: configurações e funções auxiliares.
- `types`: tipagens utilizadas na aplicação.

## Como executar o projeto

### Pré-requisitos

- Node.js
- npm
- Git
- Backend do PetzIn em execução.

### 1. Clonar o repositório

```bash
git clone https://github.com/kev1nnnnnnn/petzin.git
cd petzin/frontend
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar a API

A comunicação com o backend está configurada em `src/lib/api.ts`.

Por padrão, a aplicação utiliza:

```text
http://localhost:3333/api/v1
```

Caso esteja utilizando outro endereço ou porta, basta atualizar a configuração do Axios nesse arquivo.

### 4. Iniciar a aplicação

```bash
npm run dev
```

Depois, acesse:

`http://localhost:5173`

## Integração com a API

O frontend consome a API REST desenvolvida no backend do PetzIn.

Utilizei o Axios para realizar as requisições e o TanStack React Query para facilitar o gerenciamento dos dados, controlar o cache e atualizar as informações após cadastros, edições e exclusões.

As chamadas foram separadas em serviços para evitar que a lógica de comunicação com a API fique misturada com o código das telas.

## Verificação do projeto

Para verificar se existem erros de TypeScript, execute:

```bash
npx tsc --noEmit
```

## Considerações finais

O desenvolvimento do frontend foi uma oportunidade de trabalhar na integração entre a interface e as regras de negócio implementadas no backend.

Procurei manter o código organizado, reutilizar componentes sempre que possível e construir uma interface simples de utilizar, reunindo as principais operações do hotel em um único lugar.
