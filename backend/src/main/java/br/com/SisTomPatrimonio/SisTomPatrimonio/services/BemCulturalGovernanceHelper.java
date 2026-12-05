package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusBemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.DocumentoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import org.springframework.context.ApplicationEventPublisher;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

/**
 * Helper stateless de validação, governança, salvaguardas e auditoria
 * para {@link BemCulturalService}.
 */
final class BemCulturalGovernanceHelper {

    private BemCulturalGovernanceHelper() {
    }

    static void validarRegrasEspecificas(BemCulturalDTO dto) {
        if (dto.getDadosEspecificos() == null) {
            throw new RegraNegocioRunTime("Os dados específicos do patrimônio não podem ser nulos.");
        }
        // As validações finas por anotação (@NotBlank, @Min) ocorrem via Jackson no Controller (@Valid)
    }

    static Map<String, Object> copiarMetadados(Map<String, Object> origem) {
        Map<String, Object> metadados = new LinkedHashMap<>();
        if (origem != null) {
            metadados.putAll(origem);
        }
        return metadados;
    }

    static void aplicarAssuncaoRascunho(BemCultural bem, Usuario admin, String motivoContinuidade) {
        if (admin != null && admin.getPerfil() != PerfilUsuario.ADMIN) {
            throw new RegraNegocioRunTime(
                    "Apenas o perfil ADMIN possui privilégios para avocar e assumir rascunhos de outros peritos.");
        }

        String autorAnterior = bem.getCriadoPor() != null ? bem.getCriadoPor().getNome() : "Perito não identificado";
        Map<String, Object> metadados = copiarMetadados(bem.getDadosEspecificos());
        metadados.put("avocadoPorAdmin", true);
        metadados.put("autorOriginalRascunho", autorAnterior);
        metadados.put("motivoContinuidadeServico",
                (motivoContinuidade != null && !motivoContinuidade.isBlank())
                        ? motivoContinuidade.trim()
                        : "Assunção administrativa para continuidade do serviço público (afastamento/licença médica do perito).");
        metadados.put("avocadoEm", OffsetDateTime.now().toString());
        if (admin != null) {
            metadados.put("supervisorAdminNome", admin.getNome());
            bem.setAtualizadoPor(admin);
        }
        bem.setDadosEspecificos(metadados);
        bem.setAtualizadoEm(OffsetDateTime.now());
    }

    static Map<String, Object> verificarDependenciasExclusao(BemCultural bem,
                                                             ProcessoBemRepository processoBemRepository,
                                                             ProtecaoRepository protecaoRepository,
                                                             DocumentoRepository documentoRepository) {
        UUID id = bem.getId();
        List<String> bloqueios = new ArrayList<>();

        int qtdProcessosJudiciais = 0;
        if (processoBemRepository != null) {
            qtdProcessosJudiciais = processoBemRepository.findByBemCulturalId(id).size();
            if (qtdProcessosJudiciais > 0) {
                bloqueios.add("Processos Judiciais Ativos (Módulo CNJ): existem "
                        + qtdProcessosJudiciais
                        + " processo(s) judicial(is) vinculado(s) a este bem cultural.");
            }
        }

        int qtdAtosTombamentoHomologados = 0;
        if (StatusBemCultural.TOMBADO.name().equalsIgnoreCase(bem.getStatus())) {
            qtdAtosTombamentoHomologados += 1;
        }
        if (protecaoRepository != null) {
            long vigentesHomologados = protecaoRepository.findByBemIdAndVigenteTrue(id).stream()
                    .filter(p -> "HOMOLOGADO".equalsIgnoreCase(p.getFase())
                            || (p.getNumeroInscricao() != null && !p.getNumeroInscricao().isBlank()))
                    .count();
            qtdAtosTombamentoHomologados += (int) vigentesHomologados;
        }
        if (qtdAtosTombamentoHomologados > 0) {
            bloqueios.add("Atos de Tombamento Homologados (Livro do Tombo): o bem possui tombamento vigente/homologado. É ilegal a exclusão administrativa simples sem prévia reversão/cancelamento no módulo de Proteção.");
        }

        int qtdDocumentosSha256 = 0;
        if (documentoRepository != null) {
            qtdDocumentosSha256 = (int) documentoRepository.findByBemId(id).stream()
                    .filter(d -> d.getSha256() != null && !d.getSha256().isBlank())
                    .count();
            if (qtdDocumentosSha256 > 0) {
                bloqueios.add("Documentos Probatórios (ClamAV/SHA-256): existem "
                        + qtdDocumentosSha256
                        + " ficheiro(s) com assinatura criptográfica SHA-256 que não podem ficar órfãos.");
            }
        }

        Map<String, Object> diagnostico = new LinkedHashMap<>();
        diagnostico.put("bemId", bem.getId());
        diagnostico.put("codigo", bem.getCodigo());
        diagnostico.put("nome", bem.getNome());
        diagnostico.put("statusAtual", bem.getStatus());
        diagnostico.put("processosJudiciaisAtivos", qtdProcessosJudiciais);
        diagnostico.put("atosTombamentoHomologados", qtdAtosTombamentoHomologados);
        diagnostico.put("documentosProbatoriosSha256", qtdDocumentosSha256);
        diagnostico.put("podeExcluir", bloqueios.isEmpty());
        diagnostico.put("bloqueios", bloqueios);
        return diagnostico;
    }

    static void validarJustificativaExclusao(String justificativaObrigatoria) {
        if (justificativaObrigatoria == null || justificativaObrigatoria.isBlank()
                || justificativaObrigatoria.trim().length() < 5) {
            throw new RegraNegocioRunTime(
                    "A exclusão lógica (Soft Delete) exige obrigatoriamente uma Justificativa Formal detalhada para a Trilha de Auditoria.");
        }
    }

    static void validarPermissaoExclusao(BemCultural bem, Usuario usuario) {
        if (usuario != null && usuario.getPerfil() != PerfilUsuario.ADMIN) {
            boolean ehRascunhoProprio = (StatusBemCultural.RASCUNHO.name().equals(bem.getStatus())
                    || StatusBemCultural.EM_PREENCHIMENTO.name().equals(bem.getStatus()))
                    && bem.getCriadoPor() != null
                    && bem.getCriadoPor().getId().equals(usuario.getId());
            if (!ehRascunhoProprio) {
                throw new RegraNegocioRunTime(
                        "Apenas o ADMIN pode executar a exclusão administrativa de registros publicados ou de outros técnicos.");
            }
        }
    }

    static void aplicarSoftDelete(BemCultural bem,
                                  Usuario usuario,
                                  String statusAnterior,
                                  String emailAdmin,
                                  String ipFinal,
                                  String dataHoraExata,
                                  String justificativaTrim) {
        Map<String, Object> metadados = copiarMetadados(bem.getDadosEspecificos());
        metadados.put("softDelete", true);
        metadados.put("excluidoLogicamente", true);
        metadados.put("statusAnteriorExclusao", statusAnterior);
        metadados.put("justificativaExclusao", justificativaTrim);
        metadados.put("excluidoPorEmail", emailAdmin);
        metadados.put("ipExclusao", ipFinal);
        metadados.put("excluidoEm", dataHoraExata);
        bem.setDadosEspecificos(metadados);

        if (usuario != null) {
            bem.setAtualizadoPor(usuario);
        }
        bem.excluirAdministrativamente();
    }

    static void publicarAuditoriaSoftDelete(ApplicationEventPublisher eventPublisher,
                                            BemCultural salvo,
                                            UUID usuarioId,
                                            String statusAnterior,
                                            String emailAdmin,
                                            String ipFinal,
                                            String dataHoraExata,
                                            String justificativaTrim) {
        if (eventPublisher == null) {
            return;
        }
        AuditoriaEvent evento = AuditoriaEvent.builder()
                .entidade("BEM_CULTURAL")
                .entidadeId(salvo.getId())
                .acao("SOFT_DELETE_EXCLUIDO_ADMINISTRATIVAMENTE")
                .usuarioId(usuarioId)
                .dadosAnteriores(Map.of(
                        "id", String.valueOf(salvo.getId()),
                        "codigo", String.valueOf(salvo.getCodigo()),
                        "statusAnterior", String.valueOf(statusAnterior)))
                .dadosNovos(Map.of(
                        "status", salvo.getStatus(),
                        "adminEmail", emailAdmin,
                        "enderecoIp", ipFinal,
                        "dataHoraExata", dataHoraExata,
                        "justificativaObrigatoria", justificativaTrim))
                .origem("GOVERNANCA_SOFT_DELETE_IP_" + ipFinal)
                .build();
        eventPublisher.publishEvent(evento);
    }

    static String validarEPrepararPublicacao(BemCultural bem,
                                             Usuario usuario,
                                             boolean contornarSegregacao,
                                             String justificativaContinuidade) {
        if (usuario != null) {
            boolean mesmoAutor = bem.getCriadoPor() != null && bem.getCriadoPor().getId().equals(usuario.getId());
            if (usuario.getPerfil() == PerfilUsuario.TECNICO && mesmoAutor) {
                throw new RegraNegocioRunTime(
                        "Segregação de funções: o técnico autor do rascunho não pode publicar o próprio cadastro sem revisão de outro perito ou supervisão do ADMIN.");
            }
            bem.setAtualizadoPor(usuario);
            if (usuario.getPerfil() == PerfilUsuario.ADMIN && (contornarSegregacao || mesmoAutor)) {
                Map<String, Object> metadados = copiarMetadados(bem.getDadosEspecificos());
                metadados.put("publicadoViaSupervisaoAdmin", true);
                metadados.put("justificativaSegregacaoFuncoes",
                        (justificativaContinuidade != null && !justificativaContinuidade.isBlank())
                                ? justificativaContinuidade.trim()
                                : "Supervisão administrativa / continuidade do serviço público.");
                bem.setDadosEspecificos(metadados);
            }
        }

        bem.publicar();
        bem.setAtualizadoEm(OffsetDateTime.now());
        return (usuario != null && usuario.getPerfil() == PerfilUsuario.ADMIN && contornarSegregacao)
                ? "PUBLICACAO_SUPERVISAO_ADMIN"
                : "PUBLICACAO";
    }

    static void publicarAuditoria(ApplicationEventPublisher eventPublisher,
                                  String acao,
                                  BemCultural bem,
                                  UUID usuarioId) {
        if (eventPublisher == null) {
            return;
        }
        AuditoriaEvent evento = AuditoriaEvent.builder()
                .entidade("BEM_CULTURAL")
                .entidadeId(bem.getId())
                .acao(acao)
                .usuarioId(usuarioId)
                .dadosNovos(Map.of("codigo", String.valueOf(bem.getCodigo()), "status", bem.getStatus()))
                .origem("BEM_CULTURAL_SERVICE")
                .build();
        eventPublisher.publishEvent(Objects.requireNonNull(evento, "evento"));
    }
}
