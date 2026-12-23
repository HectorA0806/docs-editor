# Arquitetura
Express serve a API e o front em JavaScript puro, num só deploy e sem build. Quill salva em Delta (JSON),
que preserva a formatação sem armazenar HTML. Postgres em produção e PGlite localmente, com o mesmo SQL.
Prioridades: acesso verificado no servidor, salvamento automático e fluxo simples.
## Compensações
Login simulado; salvamento em conflito segue "o último vence"; sem remover acesso, excluir documento,
tempo real, comentários ou histórico. A conversão do arquivo é feita no navegador.
## Próximos passos (2 a 4 h)
Login real, controle de versão contra sobrescrita, revogar acesso e excluir documentos.
