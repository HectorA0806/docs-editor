# Editor de documentos colaborativo
## Rodar
Node 20+. `npm install`, `npm test`, `npm start` e abra http://localhost:3000.
Sem `DATABASE_URL`, os dados ficam em `./data`.
## Deploy (Render + Supabase)
Crie o banco na Supabase, copie a connection string (Session pooler) para `DATABASE_URL`.
Na Render: Web Service, build `npm install`, start `npm start`.
## Usuários de teste
ana, bruno e carla, escolhidos no seletor, sem senha. A autenticação é simulada.
## Importação
.txt, .md e .docx de até 1 MB viram um novo documento. Imagens, tabelas e links não são mantidos.
