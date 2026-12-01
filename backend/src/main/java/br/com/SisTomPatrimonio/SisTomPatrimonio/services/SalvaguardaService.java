package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.SalvaguardaDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Salvaguarda;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusSalvaguarda;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.SalvaguardaRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SalvaguardaService {

    private final SalvaguardaRepository repository;
    private final BemCulturalRepository bemCulturalRepository;
    private final UsuarioRepository usuarioRepository;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public SalvaguardaDTO criar(SalvaguardaDTO dto) {
        return criar(dto, null);
    }

    @Transactional
    public SalvaguardaDTO criar(SalvaguardaDTO dto, UUID usuarioExecutorId) {
        if (dto == null) {
            throw new RegraNegocioRunTime("Dados do plano de salvaguarda não informados.");
        }

        if (dto.getPlanoAcao() == null || dto.getPlanoAcao().isBlank()) {
            throw new RegraNegocioRunTime("O plano de ação deve ser informado.");
        }

        if (dto.getBemCulturalId() == null) {
            throw new RegraNegocioRunTime("O bem cultural deve ser informado.");
        }

        Usuario executor = resolverUsuarioExecutor(
                usuarioExecutorId != null ? usuarioExecutorId : dto.getResponsavelId());
        validarAcessoModuloSalvaguardaRbac(executor, "cadastrar planos de salvaguarda");

        StatusSalvaguarda statusInicial = dto.getStatus() != null
                ? dto.getStatus()
                : StatusSalvaguarda.PLANEJADO;

        if (executor != null && executor.getPerfil() == PerfilUsuario.TECNICO) {
            boolean statusPermitidoCriacao = statusInicial == StatusSalvaguarda.PLANEJADO
                    || statusInicial == StatusSalvaguarda.PLANEJADA
                    || statusInicial == StatusSalvaguarda.ATIVO
                    || statusInicial == StatusSalvaguarda.EM_EXECUCAO;
            if (!statusPermitidoCriacao) {
                throw new RegraNegocioRunTime(
                        "Regra Operacional (RBAC): Ao cadastrar um novo Plano de Salvaguarda, o perfil TECNICO deve iniciá-lo com Status PLANEJADO ou ATIVO.");
            }
        }

        BemCultural bem = bemCulturalRepository.findById(dto.getBemCulturalId())
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));

        // Regra de Negocio RN02: Exclusividade de salvaguarda para bens imateriais
        if (bem.getNatureza() == null || !"IMATERIAL".equalsIgnoreCase(bem.getNatureza().name())) {
            throw new RegraNegocioRunTime("Planos de salvaguarda destinam-se exclusivamente a bens de natureza IMATERIAL.");
        }

        Usuario responsavel = null;
        if (dto.getResponsavelId() != null) {
            responsavel = usuarioRepository.findById(dto.getResponsavelId())
                    .orElseThrow(() -> new RegraNegocioRunTime("Responsável não encontrado."));
        }

        Salvaguarda entity = Salvaguarda.builder()
                .bemCultural(bem)
                .planoAcao(dto.getPlanoAcao())
                .objetivo(dto.getObjetivo())
                .orcamento(dto.getOrcamento())
                .acoes(dto.getAcoes() != null ? new LinkedHashMap<>(dto.getAcoes()) : new LinkedHashMap<>())
                .status(statusInicial)
                .dataInicio(dto.getDataInicio())
                .dataPrevisaoFim(dto.getDataPrevisaoFim())
                .dataConclusao(dto.getDataConclusao())
                .responsavel(responsavel)
                .build();

        Salvaguarda salvo = repository.save(entity);

        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("SALVAGUARDA")
                .entidadeId(salvo.getId())
                .acao("CRIACAO")
                .usuarioId(responsavel != null ? responsavel.getId() : usuarioExecutorId)
                .dadosNovos(Map.of("bemId", bem.getId(), "planoAcao", salvo.getPlanoAcao()))
                .origem("SALVAGUARDA_SERVICE")
                .build());

        return toDto(salvo);
    }

    @Transactional
    public SalvaguardaDTO editarPlano(UUID id, SalvaguardaDTO dto, UUID usuarioExecutorId) {
        Salvaguarda entity = repository.findById(id)
                .orElseThrow(() -> new RegraNegocioRunTime("Plano de salvaguarda não encontrado."));

        Usuario executor = resolverUsuarioExecutor(usuarioExecutorId);
        validarAcessoModuloSalvaguardaRbac(executor, "editar planos de salvaguarda");

        boolean isTecnico = executor != null && executor.getPerfil() == PerfilUsuario.TECNICO;
        Map<String, Object> acoesAtuais = entity.getAcoes() != null
                ? new LinkedHashMap<>(entity.getAcoes())
                : new LinkedHashMap<>();

        if (isTecnico && Boolean.TRUE.equals(acoesAtuais.get("excluidoLogicamente"))) {
            throw new RegraNegocioRunTime(
                    "Bloqueio de Segurança (RBAC): Este plano foi removido administrativamente pelo ADMIN (Soft Delete) e não pode ser editado pelo perfil TECNICO.");
        }

        if (dto.getBemCulturalId() != null
                && (entity.getBemCultural() == null || !dto.getBemCulturalId().equals(entity.getBemCultural().getId()))) {
            BemCultural novoBem = bemCulturalRepository.findById(dto.getBemCulturalId())
                    .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));
            if (novoBem.getNatureza() == null || !"IMATERIAL".equalsIgnoreCase(novoBem.getNatureza().name())) {
                throw new RegraNegocioRunTime(
                        "Planos de salvaguarda destinam-se exclusivamente a bens de natureza IMATERIAL.");
            }
            entity.setBemCultural(novoBem);
        }

        Map<String, Object> dadosAnteriores = new LinkedHashMap<>();
        dadosAnteriores.put("planoAcao", entity.getPlanoAcao());
        dadosAnteriores.put("status", entity.getStatus() != null ? entity.getStatus().name() : null);
        dadosAnteriores.put("dataInicio", entity.getDataInicio());
        dadosAnteriores.put("dataPrevisaoFim", entity.getDataPrevisaoFim());

        if (dto.getPlanoAcao() != null && !dto.getPlanoAcao().isBlank()) {
            entity.setPlanoAcao(dto.getPlanoAcao().trim());
        }
        if (dto.getObjetivo() != null) {
            entity.setObjetivo(dto.getObjetivo().trim());
        }
        if (dto.getOrcamento() != null) {
            entity.setOrcamento(dto.getOrcamento());
        }
        if (dto.getStatus() != null) {
            entity.setStatus(dto.getStatus());
        }
        if (dto.getDataInicio() != null) {
            entity.setDataInicio(dto.getDataInicio());
        }
        if (dto.getDataPrevisaoFim() != null) {
            entity.setDataPrevisaoFim(dto.getDataPrevisaoFim());
        }
        if (dto.getAcoes() != null) {
            acoesAtuais.putAll(dto.getAcoes());
        }
        entity.setAcoes(acoesAtuais);

        Salvaguarda salvo = repository.save(entity);

        Map<String, Object> dadosNovos = new LinkedHashMap<>();
        dadosNovos.put("planoAcao", salvo.getPlanoAcao());
        dadosNovos.put("status", salvo.getStatus() != null ? salvo.getStatus().name() : null);
        dadosNovos.put("dataInicio", salvo.getDataInicio());
        dadosNovos.put("dataPrevisaoFim", salvo.getDataPrevisaoFim());
        dadosNovos.put("executorPerfil", executor != null ? executor.getPerfil().name() : "ADMIN");

        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("SALVAGUARDA")
                .entidadeId(salvo.getId())
                .acao("EDICAO_PLANO_SALVAGUARDA")
                .usuarioId(usuarioExecutorId)
                .dadosAnteriores(dadosAnteriores)
                .dadosNovos(dadosNovos)
                .origem("SALVAGUARDA_SERVICE")
                .build());

        return toDto(salvo);
    }

    @Transactional
    public SalvaguardaDTO solicitarRemocaoAdmin(UUID id, UUID usuarioExecutorId, String motivoSolicitacao) {
        Salvaguarda entity = repository.findById(id)
                .orElseThrow(() -> new RegraNegocioRunTime("Plano de salvaguarda não encontrado."));

        if (motivoSolicitacao == null || motivoSolicitacao.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "Descreva o erro material ou duplicidade (mínimo de 10 caracteres) para solicitar a remoção lógica ao ADMIN.");
        }

        Usuario executor = resolverUsuarioExecutor(usuarioExecutorId);
        validarAcessoModuloSalvaguardaRbac(executor, "solicitar remoção de plano de salvaguarda");

        Map<String, Object> acoes = entity.getAcoes() != null
                ? new LinkedHashMap<>(entity.getAcoes())
                : new LinkedHashMap<>();
        acoes.put("solicitacaoRemocaoAdmin", true);
        acoes.put("motivoSolicitacaoRemocao", motivoSolicitacao.trim());
        acoes.put("solicitadoPorEmail", executor != null ? executor.getEmail() : "tecnico@secma.ma.gov.br");
        acoes.put("solicitadoEm", OffsetDateTime.now().toString());
        entity.setAcoes(acoes);

        Salvaguarda salvo = repository.save(entity);

        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("SALVAGUARDA")
                .entidadeId(salvo.getId())
                .acao("SOLICITACAO_REMOCAO_SALVAGUARDA_TECNICO")
                .usuarioId(usuarioExecutorId)
                .dadosNovos(Map.of(
                        "planoAcao", salvo.getPlanoAcao(),
                        "motivoSolicitacao", motivoSolicitacao.trim()))
                .origem("SALVAGUARDA_SERVICE")
                .build());

        return toDto(salvo);
    }

    @Transactional
    public void excluirAdministrativamente(
            UUID id,
            UUID usuarioExecutorId,
            String motivo,
            String justificativa,
            String ipOrigem) {
        Salvaguarda entity = repository.findById(id)
                .orElseThrow(() -> new RegraNegocioRunTime("Plano de salvaguarda não encontrado."));

        Usuario executor = resolverUsuarioExecutor(usuarioExecutorId);
        validarAcessoModuloSalvaguardaRbac(executor, "remover planos de salvaguarda");

        if (executor != null && executor.getPerfil() == PerfilUsuario.TECNICO) {
            throw new RegraNegocioRunTime(
                    "Acesso restrito (RBAC): O perfil TECNICO não realiza a exclusão administrativa do plano. Se o plano foi inviabilizado, edite o Status para CANCELADO; caso haja erro grosseiro de cadastro, solicite a remoção lógica ao ADMIN.");
        }

        if (justificativa == null || justificativa.trim().length() < 10) {
            throw new RegraNegocioRunTime(
                    "A justificativa administrativa é obrigatória (mínimo de 10 caracteres) para gravação na Trilha de Auditoria.");
        }

        String motivoNormalizado = (motivo == null || motivo.isBlank())
                ? "EXCLUSAO_ADMINISTRATIVA_ADMIN"
                : motivo.trim().toUpperCase();
        String ipAuditado = (ipOrigem != null && !ipOrigem.isBlank()) ? ipOrigem : "127.0.0.1";
        String emailAdmin = executor != null && executor.getEmail() != null
                ? executor.getEmail()
                : "admin@secma.ma.gov.br";

        Map<String, Object> dadosAnteriores = new LinkedHashMap<>();
        dadosAnteriores.put("planoAcao", entity.getPlanoAcao());
        dadosAnteriores.put("status", entity.getStatus() != null ? entity.getStatus().name() : null);

        Map<String, Object> acoes = entity.getAcoes() != null
                ? new LinkedHashMap<>(entity.getAcoes())
                : new LinkedHashMap<>();
        acoes.put("excluidoLogicamente", true);
        acoes.put("solicitacaoRemocaoAdmin", false);
        acoes.put("motivoExclusao", motivoNormalizado);
        acoes.put("justificativaExclusao", justificativa.trim());
        acoes.put("adminEmail", emailAdmin);
        acoes.put("ipOrigem", ipAuditado);
        acoes.put("excluidoEm", OffsetDateTime.now().toString());

        entity.setAcoes(acoes);
        entity.setStatus(StatusSalvaguarda.CANCELADO);

        String carimbo = String.format(
                "[SOFT DELETE ADMIN em %s | Admin: %s | IP: %s | Motivo: %s]: %s",
                OffsetDateTime.now(),
                emailAdmin,
                ipAuditado,
                motivoNormalizado,
                justificativa.trim());
        entity.setObjetivo(
                entity.getObjetivo() == null || entity.getObjetivo().isBlank()
                        ? carimbo
                        : entity.getObjetivo() + " | " + carimbo);

        repository.save(entity);

        Map<String, Object> dadosNovos = new LinkedHashMap<>();
        dadosNovos.put("planoAcao", entity.getPlanoAcao());
        dadosNovos.put("status", StatusSalvaguarda.CANCELADO.name());
        dadosNovos.put("excluidoLogicamente", true);
        dadosNovos.put("motivo", motivoNormalizado);
        dadosNovos.put("justificativa", justificativa.trim());
        dadosNovos.put("adminEmail", emailAdmin);
        dadosNovos.put("ipOrigem", ipAuditado);

        eventPublisher.publishEvent(AuditoriaEvent.builder()
                .entidade("SALVAGUARDA")
                .entidadeId(entity.getId())
                .acao("SOFT_DELETE_PLANO_SALVAGUARDA_ADMIN")
                .usuarioId(usuarioExecutorId)
                .dadosAnteriores(dadosAnteriores)
                .dadosNovos(dadosNovos)
                .origem(ipAuditado)
                .build());
    }

    @Transactional(readOnly = true)
    public List<SalvaguardaDTO> listarPorBem(UUID bemId) {
        return repository.findByBemCulturalId(bemId).stream()
                .map(this::toDto)
                .toList();
    }

    private Usuario resolverUsuarioExecutor(UUID usuarioExecutorId) {
        if (usuarioExecutorId == null || usuarioRepository == null) {
            return null;
        }
        return usuarioRepository.findById(usuarioExecutorId).orElse(null);
    }

    private void validarAcessoModuloSalvaguardaRbac(Usuario executor, String operacao) {
        if (executor == null || executor.getPerfil() == null) {
            return;
        }
        PerfilUsuario perfil = executor.getPerfil();
        if (perfil != PerfilUsuario.ADMIN && perfil != PerfilUsuario.TECNICO) {
            throw new RegraNegocioRunTime(String.format(
                    "Acesso bloqueado (RBAC): O perfil %s está excluído da rota de Planos de Salvaguarda e não possui permissão para %s.",
                    perfil.name(),
                    operacao));
        }
    }

    private SalvaguardaDTO toDto(Salvaguarda entity) {
        Map<String, Object> acoes = entity.getAcoes();
        Boolean excluidoLogicamente = acoes != null && Boolean.TRUE.equals(acoes.get("excluidoLogicamente"));
        Boolean solicitacaoRemocao = acoes != null && Boolean.TRUE.equals(acoes.get("solicitacaoRemocaoAdmin"));
        String motivoSolicitacao = acoes != null && acoes.get("motivoSolicitacaoRemocao") != null
                ? String.valueOf(acoes.get("motivoSolicitacaoRemocao"))
                : null;

        return SalvaguardaDTO.builder()
                .id(entity.getId())
                .bemCulturalId(entity.getBemCultural().getId())
                .planoAcao(entity.getPlanoAcao())
                .status(entity.getStatus())
                .dataInicio(entity.getDataInicio())
                .dataPrevisaoFim(entity.getDataPrevisaoFim())
                .dataConclusao(entity.getDataConclusao())
                .responsavelId(entity.getResponsavel() != null ? entity.getResponsavel().getId() : null)
                .objetivo(entity.getObjetivo())
                .orcamento(entity.getOrcamento())
                .acoes(acoes)
                .excluidoLogicamente(excluidoLogicamente)
                .solicitacaoRemocaoAdmin(solicitacaoRemocao)
                .motivoSolicitacaoRemocao(motivoSolicitacao)
                .build();
    }
}