# Confraternização – Escola Antonio Sylvio da Cunha Bueno

Site de confirmação de presença da confraternização de fim de ano (18/12).
Os funcionários informam o nome e se vão ou não participar; tudo fica gravado em um banco de dados.
A organização acompanha a lista, marca quem já pagou o Pix e baixa tudo em CSV.

**Tecnologias:** Node.js, Express e SQLite (better-sqlite3). Sem build, sem framework no front.

## Páginas
- `/` – formulário público (nome + vai / não vai). Quem responder de novo com o mesmo nome atualiza a resposta.
- `/admin` – área da organização (protegida por senha): lista, busca, filtros, controle de Pix pago, remover e exportar CSV.

## Rodando no seu computador
Precisa do Node.js 20.6 ou mais novo.

```bash
npm install
cp .env.example .env     # edite a senha e o segredo
npm run dev
```
Abra http://localhost:3000 e http://localhost:3000/admin.

## Variáveis de ambiente
| Nome | Para quê |
|---|---|
| `ADMIN_PASSWORD` | Senha da área `/admin`. Sem ela, o admin fica bloqueado. |
| `SESSION_SECRET` | Texto longo e aleatório que assina o login do admin. |
| `DB_PATH` | Caminho do arquivo do banco (padrão: `./data/confraternizacao.db`). |
| `PORT` | Porta (hospedagens definem sozinhas). |
| `NODE_ENV` | Use `production` online (ativa cookie `Secure`). |

## Hospedando online
O banco é um arquivo SQLite, então a hospedagem precisa de **disco persistente**.
Hospedagens gratuitas apagam o disco a cada reinício e você perderia as respostas.

**Render (recomendado, já tem o `render.yaml`):**
1. Suba esta pasta para um repositório no GitHub (o `.gitignore` já deixa fora `node_modules`, `data` e `.env`).
2. No Render: *New → Blueprint* e escolha o repositório.
3. Informe o valor de `ADMIN_PASSWORD` quando pedir.
4. Quando terminar, o site abre no endereço `*.onrender.com`.

**Railway ou Fly.io:** crie um volume, monte em `/data`, defina `DB_PATH=/data/confraternizacao.db` e as demais variáveis.

## Segurança (o que já está feito)
- Senha do admin comparada em tempo constante e sessão em cookie assinado (`HttpOnly`, `SameSite=Strict`, 12 h).
- Limite de tentativas por IP no login (8 em 15 min) e no envio de respostas (30 em 10 min).
- Consultas SQL parametrizadas, CSV protegido contra fórmulas e política de segurança de conteúdo (CSP).

## Backup
Baixe o CSV em `/admin` de vez em quando. Para copiar o banco inteiro, copie o arquivo definido em `DB_PATH`.

## Personalizar
- Textos, data, valor e chave Pix: `public/index.html` (o valor por pessoa do painel está em `VALOR`, em `public/js/admin.js`).
- Cores e visual: `public/css/estilo.css`.
