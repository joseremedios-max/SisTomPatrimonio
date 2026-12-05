<!-- GERADO AUTOMATICAMENTE por scripts/generate-context.mjs. NAO EDITE A MAO. -->
# Indice Dinamico do Backend (`backend/`)

## 1. Controllers e Endpoints REST
### `AdministracaoController` (113 linhas)
- `GET /api/v1/administracao/usuarios`
- `PATCH /api/v1/administracao/usuarios/{id}/ativo`
- `POST /api/v1/administracao/usuarios`
- `PUT /api/v1/administracao/usuarios/{id}`
- `POST /api/v1/administracao/usuarios/{id}/forcar-redefinicao-senha`
- `POST /api/v1/administracao/usuarios/{id}/reset-2fa`
- `GET /api/v1/administracao/organizacoes`
- `POST /api/v1/administracao/organizacoes`

### `AuditoriaController` (56 linhas)
- `GET /api/v1/auditorias`
- `GET /api/v1/auditorias/investigar`
- `GET /api/v1/auditorias/correlacao/{correlationId}`
- `GET /api/v1/auditorias/entidade/{entidade}/{entidadeId}`

### `BemCulturalController` (165 linhas)
- `POST /api/v1/bens-culturais`
- `POST /api/v1/bens-culturais/sincronizar-etapa`
- `PUT /api/v1/bens-culturais/{id}`
- `GET /api/v1/bens-culturais/{id}/dependencias-exclusao`
- `DELETE /api/v1/bens-culturais/{id}`
- `GET /api/v1/bens-culturais`
- `GET /api/v1/bens-culturais/{id}`
- `GET /api/v1/bens-culturais/proximidade`
- `PATCH /api/v1/bens-culturais/{id}/assumir-rascunho`
- `PATCH /api/v1/bens-culturais/{id}/publicar`
- `PATCH /api/v1/bens-culturais/{id}/arquivar`

### `ConfiguracaoController` (41 linhas)
- `GET /api/v1/configuracoes`
- `PUT /api/v1/configuracoes/{chave}`
- `GET /api/v1/public/status-sistema`

### `DashboardController` (71 linhas)
- `GET /api/v1/dashboard`
- `GET /api/v1/dashboard/alertas`

### `DocumentoController` (143 linhas)
- `POST /api/v1/documentos`
- `POST /api/v1/documentos/upload`
- `GET /api/v1/documentos`
- `GET /api/v1/documentos/quarentena-clamav`
- `GET /api/v1/documentos/bem/{bemId}`
- `GET /api/v1/documentos/publicos/bem/{bemId}`
- `PUT /api/v1/documentos/{documentoId}`
- `PATCH /api/v1/documentos/{documentoId}/sobrepor-clamav`
- `POST /api/v1/documentos/{documentoId}/solicitar-remocao`
- `DELETE /api/v1/documentos/{documentoId}`
- `GET /api/v1/documentos/publicos/{documentoId}/download`
- `GET /api/v1/documentos/{documentoId}/download`

### `EventoBemController` (37 linhas)
- `POST /api/eventos`
- `POST /api/v1/eventos`
- `GET /api/eventos/bem/{bemId}`
- `GET /api/v1/eventos/bem/{bemId}`
- `GET /api/eventos/bens-culturais/{bemId}/eventos`
- `GET /api/v1/eventos/bens-culturais/{bemId}/eventos`

### `GisController` (69 linhas)
- `GET /api/v1/gis/camadas`
- `PUT /api/v1/gis/camadas/{bemId}`
- `DELETE /api/v1/gis/camadas/{bemId}`
- `PATCH /api/v1/gis/camadas/{bemId}/validar`
- `POST /api/v1/gis/ponto-vistoria`
- `GET /api/v1/gis/exportar-geojson`

### `LegacyBemCulturalController` (26 linhas)
- `POST /api/bens`

### `LegacyDocumentoController` (27 linhas)
- `POST /api/documentos/upload`

### `ProcessoJudicialController` (103 linhas)
- `POST /api/processos-judiciais`
- `POST /api/v1/processos-judiciais`
- `PUT /api/processos-judiciais/{processoId}`
- `PUT /api/v1/processos-judiciais/{processoId}`
- `PATCH /api/processos-judiciais/{processoId}/segredo-justica`
- `PATCH /api/v1/processos-judiciais/{processoId}/segredo-justica`
- `POST /api/processos-judiciais/{processoId}/solicitar-exclusao`
- `POST /api/v1/processos-judiciais/{processoId}/solicitar-exclusao`
- `DELETE /api/processos-judiciais/{processoId}`
- `DELETE /api/v1/processos-judiciais/{processoId}`
- `GET /api/processos-judiciais`
- `GET /api/v1/processos-judiciais`
- `POST /api/processos-judiciais/{processoId}/bens`
- `POST /api/v1/processos-judiciais/{processoId}/bens`
- `GET /api/processos-judiciais/{processoId}/bens`
- `GET /api/v1/processos-judiciais/{processoId}/bens`
- `GET /api/processos-judiciais/{processoId}/movimentacoes`
- `GET /api/v1/processos-judiciais/{processoId}/movimentacoes`
- `POST /api/processos-judiciais/{processoId}/movimentacoes`
- `POST /api/v1/processos-judiciais/{processoId}/movimentacoes`
- `DELETE /api/processos-judiciais/{processoId}/bens/{bemId}`
- `DELETE /api/v1/processos-judiciais/{processoId}/bens/{bemId}`

### `ProtecaoController` (98 linhas)
- `POST /api/v1/protecoes`
- `PUT /api/v1/protecoes/{id}`
- `POST /api/v1/protecoes/{id}/homologar`
- `DELETE /api/v1/protecoes/{id}`
- `GET /api/v1/protecoes/bem/{bemId}`

### `PublicoController` (68 linhas)
- `GET /api/v1/bens-culturais/publicos`
- `GET /api/v1/public/mapa-bens`
- `GET /api/v1/bens-culturais/publicos/{codigo}`
- `GET /api/v1/bens-culturais/publicos/{codigo}/dossie`
- `GET /api/v1/territorial/municipios`

### `RelatoInconsistenciaController` (98 linhas)
- `GET /api/v1/cadastros/relatos-inconsistencia`
- `POST /api/v1/cadastros/relatos-inconsistencia`
- `PATCH /api/v1/cadastros/relatos-inconsistencia/{id}/status`

### `RelatorioController` (89 linhas)
- `GET /api/v1/relatorios/resumo`
- `GET /api/v1/relatorios/templates`
- `POST /api/v1/relatorios/templates`
- `PUT /api/v1/relatorios/templates/{id}`
- `DELETE /api/v1/relatorios/templates/{id}`
- `POST /api/v1/relatorios/consultar`
- `GET /api/v1/relatorios/exportar/tce`
- `GET /api/v1/relatorios/exportar/transparencia`

### `RiscoController` (69 linhas)
- `GET /api/v1/risco/painel`
- `POST /api/v1/risco/alerta-manual`
- `PATCH /api/v1/risco/bens/{bemId}/classificacao`
- `PATCH /api/v1/risco/ouvidoria/{relatoId}/triagem`
- `DELETE /api/v1/risco/ocorrencias/{origem}/{referenciaId}`

### `SalvaguardaController` (90 linhas)
- `POST /api/salvaguardas`
- `POST /api/v1/salvaguardas`
- `PUT /api/salvaguardas/{id}`
- `PUT /api/v1/salvaguardas/{id}`
- `POST /api/salvaguardas/{id}/solicitar-remocao`
- `POST /api/v1/salvaguardas/{id}/solicitar-remocao`
- `DELETE /api/salvaguardas/{id}`
- `DELETE /api/v1/salvaguardas/{id}`
- `GET /api/salvaguardas/bem/{bemId}`
- `GET /api/v1/salvaguardas/bem/{bemId}`

### `UsuarioController` (83 linhas)
- `POST /api/usuarios`
- `POST /api/usuarios/autenticar`
- `POST /api/usuarios/refresh`
- `POST /api/usuarios/logout`

### `VistoriaController` (159 linhas)
- `GET /api/v1/vistorias/responsaveis`
- `POST /api/v1/vistorias`
- `GET /api/v1/vistorias/bem/{bemId}`
- `GET /api/v1/vistorias`
- `POST /api/v1/vistorias/{id}/laudo`
- `PUT /api/v1/vistorias/{id}/revisao-qa`
- `DELETE /api/v1/vistorias/{id}`
- `POST /api/v1/vistorias/{id}/homologar`

## 2. Entidades JPA (`models/entities/`)
| Entidade | Tabela | Linhas |
| :--- | :--- | ---: |
| `Auditoria` | `auditoria` | 69 |
| `BemCultural` | `bem_cultural` | 118 |
| `ConfiguracaoAdministrativa` | `configuracao_administrativa` | 29 |
| `Documento` | `documento` | 96 |
| `EventoBem` | `evento_bem` | 108 |
| `LocalizacaoArqueologicaRestrita` | `localizacao_arqueologica_restrita` | 54 |
| `LocalizacaoBem` | `localizacao_bem` | 97 |
| `MovimentacaoJudicial` | `movimentacao_judicial` | 43 |
| `Municipio` | `municipio` | 46 |
| `Organizacao` | `organizacao` | 69 |
| `ProcessoBem` | `processo_bem` | 36 |
| `ProcessoBemId` | `(padrao)` | 40 |
| `ProcessoJudicial` | `processo_judicial` | 122 |
| `Protecao` | `protecao` | 98 |
| `RelatoInconsistencia` | `relato_inconsistencia` | 38 |
| `Salvaguarda` | `salvaguarda` | 138 |
| `TemplateRelatorio` | `template_relatorio` | 47 |
| `Usuario` | `usuario` | 73 |
| `Vistoria` | `vistoria` | 113 |
