# DEA Bolso — SBV AHA 2020

PWA (Progressive Web App) para guiar socorristas pelo protocolo de
Suporte Básico de Vida (SBV) conforme AHA 2020, ativado por QR Code
fixado no DEA físico.

---

## Arquitetura

```
QR Code (DEA físico)
        │
        ▼
  Browser / PWA   ◄── instalável, funciona offline
        │
        ▼
  server.js (Node + Express)
        │
        ▼
  dea_bolso.db (SQLite)
```

---

## Instalação

### Pré-requisitos
- Node.js 18 ou superior
- npm

### Passos

```bash
# 1. Instalar dependências
npm install

# 2. Rodar o servidor
npm start

# O servidor sobe em http://localhost:3000
```

---

## Gerar o QR Code do DEA

O QR Code deve apontar para a URL pública do seu servidor.
Opções de hospedagem simples:

| Opção | Como | URL resultante |
|-------|------|----------------|
| Ngrok (dev/teste) | `npx ngrok http 3000` | `https://xxxx.ngrok.io` |
| Render.com (grátis) | Deploy do repo | `https://seu-app.onrender.com` |
| Railway.app | Deploy via GitHub | `https://seu-app.up.railway.app` |
| VPS próprio | nginx + certbot | `https://dea.suaclínica.com.br` |

### Gerar o QR Code (via terminal)

```bash
# Instalar gerador de QR
npm install -g qrcode-terminal

# Gerar QR para a URL do app
qrcode-terminal "https://SUA_URL_AQUI"
```

Ou use o site https://qr-code-generator.com para gerar um QR
impresso em alta resolução para colar no DEA físico.

---

## API Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/atendimentos` | Registra novo atendimento |
| `GET`  | `/api/atendimentos` | Lista os 100 mais recentes |
| `GET`  | `/api/atendimentos/:id` | Detalhe de um atendimento |

### Exemplo de payload (POST)

```json
{
  "ts": "2025-01-15T14:32:00.000Z",
  "duracao_seg": 187,
  "ciclos": 6,
  "compressoes": 180,
  "gps": { "lat": "-5.08921", "lon": "-42.80195" },
  "protocolo": "SBV-AHA-2020",
  "eventos": [
    { "t": "00:00", "msg": "Protocolo SBV iniciado" },
    { "t": "00:35", "msg": "Ciclo 1 completo" }
  ]
}
```

---

## Funcionalidades do app

- **Triagem inicial** com checklist de critérios de PCR
- **Metrônomo** a 110 bpm via Web Audio API
- **Voz guiada** em português (Web Speech API)
- **Ciclo 30:2** automático com contagem visual
- **Reavaliação** automática a cada 5 ciclos (10 seg)
- **Botão SAMU** direto (tel:192)
- **GPS** capturado automaticamente
- **Relatório** com duração, ciclos, compressões e eventos
- **Compartilhamento** via Web Share API
- **Offline** — funciona sem internet após primeira carga (Service Worker)
- **Instalável** como app nativo (PWA / manifest.json)

---

## Ícones (necessário adicionar)

Coloque na pasta `icons/`:
- `icon-192.png` — 192×192 px
- `icon-512.png` — 512×512 px

Sugestão: cruz branca em fundo vermelho (#e84040).
Use https://realfavicongenerator.net para gerar todos os tamanhos.

---

## Estrutura de arquivos

```
dea-bolso/
├── index.html      ← PWA principal (tudo em um arquivo)
├── sw.js           ← Service Worker (cache offline)
├── manifest.json   ← Metadados PWA (instalação)
├── server.js       ← Backend Node.js + SQLite
├── package.json    ← Dependências npm
├── README.md       ← Este arquivo
├── dea_bolso.db    ← Banco SQLite (criado automaticamente)
└── icons/
    ├── icon-192.png
    └── icon-512.png
```

---

## Conformidade com AHA 2020

- Frequência de compressões: 100–120 bpm (app usa 110 bpm)
- Profundidade: 5–6 cm (orientado por voz e texto)
- Relação compressão:ventilação: 30:2
- Reavaliação: a cada 5 ciclos (~2 min)
- Minimizar interrupções das compressões

---

## Próximos passos sugeridos

- [ ] Adicionar autenticação por token no endpoint POST
- [ ] Dashboard web para visualização dos atendimentos
- [ ] Integração com sistemas hospitalares (HL7/FHIR)
- [ ] Suporte a DEA pediátrico (< 8 anos)
- [ ] Modo com 2 socorristas
- [ ] Notificação automática por SMS/WhatsApp ao SAMU
