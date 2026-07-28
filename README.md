# RH Connect

Plataforma de simulação de entrevistas de emprego com Inteligência Artificial, utilizando a API da Groq para gerar perguntas e avaliar respostas.

## Estrutura do projeto

```text
rh-connect/
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── index.html
├── .env.example
├── .gitignore
├── package-lock.json
├── package.json
├── README.md
└── server.js
```

## Como executar

1. Instale as dependências:

```bash
npm install
```

2. Crie o arquivo `.env` a partir do exemplo:

### Windows (PowerShell)

```powershell
Copy-Item .env.example .env
```

### Linux ou macOS

```bash
cp .env.example .env
```

3. Preencha a variável `GROQ_API_KEY` no arquivo `.env`.

4. Inicie o servidor:

```bash
npm start
```

5. Acesse no navegador:

```text
http://localhost:3000
```

> O arquivo `.env` não deve ser enviado ao GitHub. A chave da API permanece somente no servidor.
