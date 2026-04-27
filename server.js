const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors    = require('cors');
const path    = require('path');
const crypto  = require('crypto');

const app = express();
const db  = new sqlite3.Database('dea_bolso.db');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

db.run(`
  CREATE TABLE IF NOT EXISTS atendimentos (
    id          TEXT PRIMARY KEY,
    ts          TEXT NOT NULL,
    duracao_seg INTEGER,
    ciclos      INTEGER,
    compressoes INTEGER,
    lat         REAL,
    lon         REAL,
    protocolo   TEXT,
    eventos_json TEXT,
    criado_em   TEXT DEFAULT (datetime('now'))
  )
`);

app.post('/api/atendimentos', (req, res) => {
  const { ts, duracao_seg, ciclos, compressoes, gps, protocolo, eventos } = req.body;
  if (!ts) return res.status(400).json({ error: 'Campo ts obrigatório' });
  const id = crypto.randomUUID();
  db.run(
    `INSERT INTO atendimentos (id,ts,duracao_seg,ciclos,compressoes,lat,lon,protocolo,eventos_json)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [id, ts, duracao_seg??null, ciclos??null, compressoes??null,
     gps?.lat??null, gps?.lon??null, protocolo??'SBV-AHA-2020', JSON.stringify(eventos??[])],
    err => {
      if (err) return res.status(500).json({ error: err.message });
      console.log(`Atendimento registrado: ${id}`);
      res.status(201).json({ id, message: 'Atendimento registrado com sucesso' });
    }
  );
});

app.get('/api/atendimentos', (req, res) => {
  db.all(
    `SELECT id,ts,duracao_seg,ciclos,compressoes,lat,lon,protocolo,criado_em
     FROM atendimentos ORDER BY criado_em DESC LIMIT 100`,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.get('/api/atendimentos/:id', (req, res) => {
  db.get('SELECT * FROM atendimentos WHERE id = ?', [req.params.id], (err, row) => {
    if (err)  return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Não encontrado' });
    row.eventos = JSON.parse(row.eventos_json || '[]');
    delete row.eventos_json;
    res.json(row);
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`DEA Bolso rodando em http://localhost:${PORT}`);
});
