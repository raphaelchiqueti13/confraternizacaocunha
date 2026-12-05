'use strict';
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const arquivo = process.env.DB_PATH || path.join(__dirname, 'data', 'confraternizacao.db');
fs.mkdirSync(path.dirname(arquivo), { recursive: true });

const db = new Database(arquivo);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS respostas (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    nome          TEXT    NOT NULL,
    nome_norm     TEXT    NOT NULL UNIQUE,
    resposta      TEXT    NOT NULL CHECK (resposta IN ('Sim','Não')),
    pago          INTEGER NOT NULL DEFAULT 0 CHECK (pago IN (0,1)),
    criado_em     TEXT    NOT NULL DEFAULT (datetime('now')),
    atualizado_em TEXT    NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_respostas_resposta ON respostas (resposta);
`);

/** minúsculas, sem acentos e sem espaços repetidos: "José  da Silva" == "jose da silva" */
function normalizar(nome) {
  return nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const q = {
  achar: db.prepare('SELECT id FROM respostas WHERE nome_norm = ?'),
  salvar: db.prepare(`
    INSERT INTO respostas (nome, nome_norm, resposta)
    VALUES (@nome, @norm, @resposta)
    ON CONFLICT(nome_norm) DO UPDATE SET
      nome = excluded.nome,
      resposta = excluded.resposta,
      pago = CASE WHEN excluded.resposta = 'Não' THEN 0 ELSE respostas.pago END,
      atualizado_em = datetime('now')
  `),
  listar: db.prepare(`
    SELECT id, nome, resposta, pago, criado_em, atualizado_em
    FROM respostas ORDER BY nome COLLATE NOCASE
  `),
  confirmados: db.prepare("SELECT COUNT(*) AS n FROM respostas WHERE resposta = 'Sim'"),
  pegar: db.prepare('SELECT id, resposta FROM respostas WHERE id = ?'),
  marcarPago: db.prepare('UPDATE respostas SET pago = ?, atualizado_em = datetime(\'now\') WHERE id = ?'),
  apagar: db.prepare('DELETE FROM respostas WHERE id = ?'),
};

module.exports = {
  normalizar,
  /** grava ou atualiza (mesma pessoa pode mudar de ideia). Retorna { atualizado } */
  salvarResposta(nome, resposta) {
    const norm = normalizar(nome);
    const existia = !!q.achar.get(norm);
    q.salvar.run({ nome, norm, resposta });
    return { atualizado: existia };
  },
  listar: () => q.listar.all(),
  confirmados: () => q.confirmados.get().n,
  pegar: (id) => q.pegar.get(id),
  marcarPago: (id, pago) => q.marcarPago.run(pago ? 1 : 0, id),
  apagar: (id) => q.apagar.run(id).changes,
};
