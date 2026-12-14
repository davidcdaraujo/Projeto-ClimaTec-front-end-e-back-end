# ClimaTec – Gestão de Serviços de Ar-Condicionado
FACET-SNP-310 – Trabalho Final (2026.2)

## Integrantes
- David Costa de Araújo – @davidcdaraujo
- Lana Emanuele de Souza Moraes – @lana-moraes

## Tema, entidades e funcionalidades

**Tema:** sistema para uma empresa que faz **limpeza, instalação e conserto** de aparelhos de ar-condicionado. A empresa cadastra seus clientes e registra cada serviço realizado ou agendado, com valor, situação e pagamento.

**Entidades (MySQL):**

| Tabela | Papel | Campos |
|---|---|---|
| `servicos` | principal | `id`, `tipo` (texto: Limpeza, Instalação ou Conserto), `equipamento` (texto), `btus` (número inteiro), `valor` (número decimal), `data_servico` (data), `concluido` (booleano), `pago` (booleano), `observacoes` (texto), `cliente_id` (chave estrangeira) |
| `clientes` | secundária | `id`, `nome`, `telefone`, `cep`, `endereco`, `cidade`, `uf` |
| `usuarios` | login | `id`, `nome`, `email`, `senha_hash` (bcrypt) |

Cada serviço pertence a um cliente (`servicos.cliente_id` → `clientes.id`). Um cliente que ainda tem serviços não pode ser excluído (a API responde 409 com mensagem explicativa).

**Funcionalidades:**
- Login e cadastro de usuário com JWT; sessão mantida após recarregar a página (F5) enquanto o token for válido.
- Telas privadas protegidas com `router.beforeEach` (inclusive acessando a URL direto).
- Se a API responder 401/403 (token inválido ou expirado), a sessão é encerrada e o usuário volta ao login.
- Painel inicial com total de serviços, pendentes, valor a receber, clientes, próximos serviços pendentes e serviços por tipo.
- CRUD completo de **serviços** (`v-data-table`, formulário em diálogo, confirmação antes de excluir, cliente escolhido em `v-autocomplete` carregado da API). A data pode ser futura (serviço agendado).
- Busca de serviços com **4 filtros combináveis** enviados à API: equipamento, cliente, tipo e situação (concluído/pendente).
- CRUD completo de **clientes**, com busca por nome.
- **API pública externa:** ViaCEP. Ao digitar o CEP do cliente, endereço (rua e bairro), cidade e UF são preenchidos automaticamente (com indicador de carregamento e mensagem de erro para CEP inexistente ou falha de conexão).
- Validação com mensagens em português (rules do Vuetify) no front e validação também no servidor (400).
- Indicadores de carregamento e mensagens de sucesso/erro em `v-snackbar`.
- Layout responsivo (menu lateral vira gaveta e a tabela vira lista em telas pequenas).

**Tecnologias:**
- Front-end: Vue 3 + Vite, Vue Router, Pinia, Vuetify 3, Axios.
- Back-end: Node.js + Express, MySQL (`mysql2/promise` com pool), `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`.

## Autenticação

**Opção A – JWT próprio.**

- `POST /login` confere e-mail e senha na tabela `usuarios` do MySQL. A senha fica gravada como hash bcrypt.
- O token é assinado com `JWT_SECRET` (do `.env`) e expira em `JWT_EXPIRES_IN` (padrão: `1h`).
- O middleware `backend/middlewares/verifyToken.js` é aplicado a **todas** as rotas de `/servicos` e `/clientes`. Token ausente, cabeçalho mal formado, token inválido ou expirado recebem **401** com mensagem em JSON (nunca 500).

**Usuário de teste (fictício)** – já é criado pelo `schema.sql`:

```
E-mail: teste@climatec.com
Senha:  123456
```

Outras formas de criar usuário:
- Pela própria tela de login, aba **Criar conta** (usa `POST /usuarios`).
- Pelo script de carga: `cd backend && npm run seed -- "Nome Completo" email@exemplo.com senha123`

## Como executar

Pré-requisitos: Node.js 18.11 ou superior e MySQL 8 (ou MariaDB 10.6+).

1. Banco: `mysql -u USUARIO -p < backend/schema.sql`
   - No PowerShell (Windows), use: `cmd /c "mysql -u USUARIO -p < backend\schema.sql"`
2. Back-end: `cd backend && cp .env.example .env && npm install && npm run dev`
   - Edite o `.env` com o usuário/senha do seu MySQL e um `JWT_SECRET` qualquer.
   - A API sobe em `http://localhost:3000`.
3. Front-end: `cd frontend && cp .env.example .env && npm install && npm run dev`
   - Abra `http://localhost:5173`.
   - O `.env` do front tem apenas `VITE_API_URL=http://localhost:3000`.

> Atenção: o `schema.sql` apaga e recria o banco `climatec` (com dados de exemplo fictícios).

## Rotas da API

Base: `http://localhost:3000`. Rotas protegidas exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Caminho | Filtros (query string) | Exige token? | Descrição |
|---|---|---|---|---|
| POST | `/login` | – | Não | Login. Corpo: `{ "email", "senha" }`. Retorna `{ token, usuario }` |
| POST | `/usuarios` | – | Não | Cadastro de usuário. Corpo: `{ "nome", "email", "senha" }` |
| GET | `/me` | – | Sim | Dados do usuário do token |
| GET | `/servicos` | `equipamento`, `clienteId`, `tipo`, `concluido` (`true`/`false`) – combináveis | Sim | Lista serviços (mais recentes primeiro) |
| GET | `/servicos/:id` | – | Sim | Busca serviço por id (404 se não existir) |
| POST | `/servicos` | – | Sim | Cadastra serviço (201) |
| PUT | `/servicos/:id` | – | Sim | Atualiza serviço |
| DELETE | `/servicos/:id` | – | Sim | Exclui serviço |
| GET | `/clientes` | `nome` | Sim | Lista clientes (com total de serviços) |
| GET | `/clientes/:id` | – | Sim | Busca cliente por id (404 se não existir) |
| POST | `/clientes` | – | Sim | Cadastra cliente (201) |
| PUT | `/clientes/:id` | – | Sim | Atualiza cliente |
| DELETE | `/clientes/:id` | – | Sim | Exclui cliente (409 se tiver serviços) |

Exemplo de filtro combinado: `GET /servicos?equipamento=split&clienteId=1&tipo=Limpeza&concluido=true`

Exemplo de corpo para `POST /servicos`:

```json
{
  "tipo": "Instalação",
  "equipamento": "Split Daikin Advance",
  "btus": 24000,
  "valor": 890.50,
  "data_servico": "2027-01-10",
  "concluido": false,
  "pago": false,
  "observacoes": "Levar suporte para parede de drywall",
  "cliente_id": 1
}
```

Valores aceitos: `tipo` = Limpeza, Instalação ou Conserto; `btus` = inteiro de 5.000 a 80.000; `valor` = maior que 0 e até 100.000.

Status usados: `200`, `201`, `400` (dados inválidos), `401` (sem token / token inválido ou expirado / login incorreto), `404` (registro ou rota inexistente), `409` (conflito: e-mail já cadastrado ou cliente com serviços), `500` (erro interno).

## Estrutura

```
backend/
  server.js            # sobe o servidor (app.listen)
  index.js             # app Express: cors(), express.json(), rotas, 404 e erros
  routes/              # express.Router() por recurso
  controllers/         # regras de cada rota (consultas parametrizadas com ?)
  middlewares/         # verifyToken (JWT)
  db/mysql.js          # pool mysql2/promise configurado pelo .env
  utils/validacao.js   # validações do servidor
  scripts/             # script de carga de usuário
  schema.sql           # criação do banco, tabelas e dados de exemplo
frontend/
  src/
    main.js            # Pinia -> inicializa sessão -> Router -> Vuetify
    router/            # rotas + beforeEach
    stores/            # auth (login/logout/token) e notificacao (snackbar)
    services/          # api.js (Axios + interceptors) e viacep.js (fetch)
    components/        # AppMenu, AppSnackbar, ConfirmDialog, ServicoForm, ClienteForm, SimNao
    pages/             # LoginPage, HomePage, ServicosPage, ClientesPage
    utils/             # regras de validação e formatadores
```
