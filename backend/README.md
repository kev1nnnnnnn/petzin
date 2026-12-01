# PetzIn — Backend

Backend desenvolvido para o desafio técnico da PetzIn, com o objetivo de gerenciar proprietários, animais, canis e reservas de hospedagem.

## Tecnologias

- Node.js
- AdonisJS 7
- TypeScript
- Lucid ORM
- VineJS
- MySQL 8.4
- Docker

Escolhi essa stack por já ter experiência com Node.js e TypeScript e por oferecer uma boa estrutura para desenvolver APIs REST.

## Modelagem do banco de dados

O modelo inicial do desafio armazenava os dados do proprietário, dos animais e da reserva em um único objeto JSON.

Isso poderia gerar duplicidade de informações, dificultar atualizações e impedir consultas individuais do histórico de cada animal.

Para resolver esses problemas, separei os dados nas seguintes tabelas:

- **owners:** dados dos proprietários.
- **pets:** cadastro individual dos animais.
- **kennels:** controle dos 15 canis.
- **reservations:** informações das reservas.
- **reservation_pets:** relacionamento entre reservas, animais e canis.

Essa estrutura facilita a manutenção dos dados e mantém os relacionamentos organizados.

## Regras de negócio

- O hotel possui 15 canis.
- Dois cães do mesmo proprietário podem compartilhar um canil.
- Animais de proprietários diferentes não compartilham canis.
- Gatos e outros animais utilizam canis individuais.
- Reservas não podem ultrapassar a capacidade disponível.
- Um animal não pode ter duas reservas ativas no mesmo período.
- Canis inativos não recebem novas reservas.

O valor da hospedagem é calculado pela quantidade de canis utilizados, multiplicada pelo número de diárias e pelo valor diário de R$ 100,00 por canil.

A saída é considerada exclusiva no cálculo do período, permitindo que uma nova reserva comece na mesma data em que outra termina.

As reservas possuem os status `confirmed`, `checked_in`, `checked_out` e `cancelled`, com transições controladas pela API.

## Estrutura do projeto

```text
backend/
├── app/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── services/
│   └── validators/
├── database/
│   ├── migrations/
│   ├── seeders/
│   └── schema.ts
├── start/
│   └── routes.ts
├── .env.example
└── package.json
```

A aplicação segue a separação de responsabilidades entre rotas, validações, controllers, services e models.

## Como executar

### Pré-requisitos

- Node.js
- npm
- Docker Desktop
- Git

### 1. Clonar o projeto

```bash
git clone URL_DO_REPOSITORIO
cd petzin/backend
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar o ambiente

Crie o arquivo `.env` com as configurações do banco:

```env
TZ=UTC
PORT=3333
HOST=0.0.0.0
LOG_LEVEL=info
APP_KEY=
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=petzin
DB_PASSWORD=petzin
DB_DATABASE=petzin
```

Gere a chave da aplicação:

```bash
node ace generate:key
```

Adicione a chave gerada à variável `APP_KEY`.

### 4. Iniciar o MySQL

Na pasta onde está o arquivo Docker Compose:

```bash
docker compose up -d
```

O banco utiliza MySQL 8.4, na porta `3306`, com database `petzin`.

### 5. Executar migrations e seeders

Dentro da pasta `backend`:

```bash
node ace migration:run
node ace db:seed
```

O seeder cadastra os 15 canis iniciais.

### 6. Iniciar a API

```bash
node ace serve --watch
```

A API estará disponível em:

`http://localhost:3333/api/v1`

## Principais recursos da API

- Autenticação e gerenciamento de conta.
- Cadastro e gerenciamento de proprietários.
- Cadastro e gerenciamento de animais.
- Controle dos canis.
- Criação e consulta de reservas.
- Atualização do status das reservas.

As rotas protegidas utilizam autenticação por token Bearer.

## Integridade e tratamento de erros

A API possui validações para dados inválidos, IDs inexistentes, e-mails duplicados, conflitos de reservas e falta de disponibilidade.

Também utilizo transações e bloqueios `FOR UPDATE` na alocação dos canis, evitando conflitos entre reservas simultâneas.

## Verificação

Para verificar a tipagem do projeto:

```bash
npm run typecheck
```

## Considerações finais

O desenvolvimento foi focado na organização dos dados, nas regras de hospedagem e na prevenção de conflitos durante as reservas, mantendo a aplicação estruturada e preparada para integração com o frontend.