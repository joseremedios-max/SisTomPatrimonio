package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalPublicoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalRequestDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalResponseDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.GeoJsonDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusBemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.DocumentoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.LocalizacaoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.OrganizacaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.locationtech.jts.geom.Point;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Service
public class BemCulturalService {

    private static final List<String> STATUS_PUBLICOS = List.of(
            StatusBemCultural.PUBLICADO.name(),
            StatusBemCultural.TOMBADO.name()
    );

    private static final List<String> STATUS_OCULTOS_SOFT_DELETE = List.of(
            StatusBemCultural.EXCLUIDO_ADMINISTRATIVAMENTE.name(),
            StatusBemCultural.INATIVO.name()
    );

    private final BemCulturalRepository bemCulturalRepository;
    private final ObjectMapper objectMapper;
    private final LocalizacaoBemRepository localizacaoBemRepository;
    private final OrganizacaoRepository organizacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ApplicationEventPublisher eventPublisher;

    @Autowired(required = false)
    private ProcessoBemRepository processoBemRepository;

    @Autowired(required = false)
    private ProtecaoRepository protecaoRepository;

    @Autowired(required = false)
    private DocumentoRepository documentoRepository;

    public BemCulturalService(BemCulturalRepository bemCulturalRepository, ObjectMapper objectMapper) {
        this(bemCulturalRepository, objectMapper, null, null, null, null);
    }

    @Autowired
    public BemCulturalService(BemCulturalRepository bemCulturalRepository, ObjectMapper objectMapper,
                              LocalizacaoBemRepository localizacaoBemRepository,
                              OrganizacaoRepository organizacaoRepository,
                              UsuarioRepository usuarioRepository,
                              ApplicationEventPublisher eventPublisher) {
        this.bemCulturalRepository = bemCulturalRepository;
        this.objectMapper = objectMapper;
        this.localizacaoBemRepository = localizacaoBemRepository;
        this.organizacaoRepository = organizacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public BemCultural criar(BemCulturalDTO dto) {
        BemCulturalGovernanceHelper.validarRegrasEspecificas(dto);

        BemCultural bem = new BemCultural();
        bem.setNome(dto.getNome());
        bem.setNatureza(dto.getNatureza());
        bem.setClassificacao(dto.getClassificacao());

        // Converte o DTO específico (ex: DadosMaterialEdificadoDTO) em Map<String, Object> para o JSONB
        Map<String, Object> mapaDados = objectMapper.convertValue(
                dto.getDadosEspecificos(), new TypeReference<Map<String, Object>>() {});
        bem.setDadosEspecificos(mapaDados);

        BemCultural salvo = bemCulturalRepository.save(bem);
        BemCulturalGovernanceHelper.publicarAuditoria(eventPublisher, "CRIACAO", salvo, null);
        return salvo;
    }

    @Transactional
    public BemCulturalResponseDTO cadastrarBem(BemCulturalRequestDTO dto, UUID usuarioId) {
        BemCultural bem = new BemCultural();
        BemCulturalMapper.aplicarCamposBasicos(bem, dto);
        bem.setStatus(StatusBemCultural.RASCUNHO.name());

        Usuario usuario = null;
        if (usuarioId != null && usuarioRepository != null) {
            usuario = usuarioRepository.findById(usuarioId)
                    .orElseThrow(() -> new RegraNegocioRunTime("Usuário autenticado não encontrado."));
            bem.setCriadoPor(usuario);
            bem.setAtualizadoPor(usuario);
        }

        if (dto.getOrganizacaoResponsavelId() != null && organizacaoRepository != null) {
            bem.setOrganizacaoResponsavel(organizacaoRepository.findById(
                            Objects.requireNonNull(dto.getOrganizacaoResponsavelId(), "organizacaoResponsavelId"))
                    .orElseThrow(() -> new RegraNegocioRunTime("Organização responsável não encontrada.")));
        } else if (usuario != null && usuario.getOrganizacao() != null) {
            bem.setOrganizacaoResponsavel(usuario.getOrganizacao());
        } else if (organizacaoRepository != null) {
            organizacaoRepository.findAll().stream().findFirst().ifPresent(bem::setOrganizacaoResponsavel);
        }

        BemCultural salvo = bemCulturalRepository.save(bem);
        BemCulturalMapper.persistirLocalizacao(dto, salvo, localizacaoBemRepository);
        BemCulturalGovernanceHelper.publicarAuditoria(eventPublisher, "CRIACAO", salvo, usuarioId);
        return BemCulturalMapper.toResponse(salvo, localizacaoBemRepository);
    }

    @Transactional
    public BemCulturalResponseDTO atualizarBem(UUID id, BemCulturalRequestDTO dto, UUID usuarioId) {
        BemCultural bem = buscarPorId(id);
        Usuario usuario = resolverUsuario(usuarioId);

        BemCulturalMapper.aplicarCamposBasicos(bem, dto);
        bem.setAtualizadoEm(OffsetDateTime.now());

        if (usuario != null) {
            bem.setAtualizadoPor(usuario);
            if (usuario.getPerfil() == PerfilUsuario.ADMIN && dto.getStatus() != null && !dto.getStatus().isBlank()) {
                bem.setStatus(dto.getStatus().trim().toUpperCase());
                if (StatusBemCultural.PUBLICADO.name().equals(bem.getStatus()) && bem.getPublicadoEm() == null) {
                    bem.setPublicadoEm(OffsetDateTime.now());
                }
            }
        }

        if (dto.getOrganizacaoResponsavelId() != null && organizacaoRepository != null) {
            bem.setOrganizacaoResponsavel(organizacaoRepository.findById(dto.getOrganizacaoResponsavelId())
                    .orElseThrow(() -> new RegraNegocioRunTime("Organização responsável não encontrada.")));
        }

        BemCultural salvo = bemCulturalRepository.save(bem);
        BemCulturalMapper.atualizarOuPersistirLocalizacao(dto, salvo, localizacaoBemRepository);
        BemCulturalGovernanceHelper.publicarAuditoria(eventPublisher, "ATUALIZACAO_WIZARD", salvo, usuarioId);
        return BemCulturalMapper.toResponse(salvo, localizacaoBemRepository);
    }

    @Transactional
    public BemCulturalResponseDTO assumirRascunho(UUID id, UUID adminId, String motivoContinuidade) {
        BemCultural bem = buscarPorId(id);
        Usuario admin = resolverUsuario(adminId);
        BemCulturalGovernanceHelper.aplicarAssuncaoRascunho(bem, admin, motivoContinuidade);

        BemCultural salvo = bemCulturalRepository.save(bem);
        BemCulturalGovernanceHelper.publicarAuditoria(eventPublisher, "ASSUNCAO_RASCUNHO_CONTINUIDADE", salvo, adminId);
        return BemCulturalMapper.toResponse(salvo, localizacaoBemRepository);
    }

    @Transactional
    public BemCulturalResponseDTO sincronizarEtapaWizard(UUID idExistente,
                                                         BemCulturalRequestDTO dto,
                                                         int etapaAtual,
                                                         UUID usuarioId) {
        Map<String, Object> metadados = BemCulturalGovernanceHelper.copiarMetadados(dto.getDadosEspecificos());
        metadados.put("etapaAtualWizard", etapaAtual);
        metadados.put("sincronizadoServidorEm", OffsetDateTime.now().toString());
        dto.setDadosEspecificos(metadados);

        if (idExistente != null) {
            BemCultural existente = buscarPorId(idExistente);
            marcarEmPreenchimentoSeRascunho(existente);
            return atualizarBem(idExistente, dto, usuarioId);
        }

        if (dto.getCodigo() != null && !dto.getCodigo().isBlank()) {
            Optional<BemCultural> porCodigo = bemCulturalRepository.findByCodigo(dto.getCodigo().trim());
            if (porCodigo.isPresent()) {
                BemCultural encontrado = porCodigo.get();
                marcarEmPreenchimentoSeRascunho(encontrado);
                return atualizarBem(encontrado.getId(), dto, usuarioId);
            }
        }

        BemCulturalResponseDTO criado = cadastrarBem(dto, usuarioId);
        BemCultural entidade = buscarPorId(criado.getId());
        entidade.setStatus(StatusBemCultural.EM_PREENCHIMENTO.name());
        return BemCulturalMapper.toResponse(bemCulturalRepository.save(entidade), localizacaoBemRepository);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> verificarDependenciasExclusao(UUID id) {
        BemCultural bem = buscarPorId(id);
        return BemCulturalGovernanceHelper.verificarDependenciasExclusao(
                bem, processoBemRepository, protecaoRepository, documentoRepository);
    }

    @Transactional
    public void excluir(UUID id, UUID usuarioId) {
        excluirSoftDelete(id, usuarioId, "Exclusão administrativa supervisionada pelo ADMIN.", "127.0.0.1");
    }

    @Transactional
    public BemCulturalResponseDTO excluirSoftDelete(UUID id,
                                                    UUID usuarioId,
                                                    String justificativaObrigatoria,
                                                    String ipOrigem) {
        BemCulturalGovernanceHelper.validarJustificativaExclusao(justificativaObrigatoria);

        BemCultural bem = buscarPorId(id);
        Usuario usuario = resolverUsuario(usuarioId);
        BemCulturalGovernanceHelper.validarPermissaoExclusao(bem, usuario);

        // Passo 1: Varredura Cruzada de Dependências Restritivas
        Map<String, Object> diagnostico = verificarDependenciasExclusao(id);
        if (!Boolean.TRUE.equals(diagnostico.get("podeExcluir"))) {
            @SuppressWarnings("unchecked")
            List<String> bloqueios = (List<String>) diagnostico.get("bloqueios");
            throw new RegraNegocioRunTime("Exclusão bloqueada por salvaguarda jurídica: " + String.join(" | ", bloqueios));
        }

        // Passo 2: Exclusão Lógica (Soft Delete) -> Status = EXCLUIDO_ADMINISTRATIVAMENTE
        String statusAnterior = bem.getStatus();
        String emailAdmin = usuario != null && usuario.getEmail() != null ? usuario.getEmail() : "admin@local.test";
        String ipFinal = (ipOrigem != null && !ipOrigem.isBlank()) ? ipOrigem : "127.0.0.1";
        String dataHoraExata = OffsetDateTime.now().toString();
        String justificativaTrim = justificativaObrigatoria.trim();

        BemCulturalGovernanceHelper.aplicarSoftDelete(
                bem, usuario, statusAnterior, emailAdmin, ipFinal, dataHoraExata, justificativaTrim);
        BemCultural salvo = bemCulturalRepository.save(bem);

        // Passo 3: Registo Imutável na Trilha de Auditoria (Append-Only)
        BemCulturalGovernanceHelper.publicarAuditoriaSoftDelete(
                eventPublisher, salvo, usuarioId, statusAnterior, emailAdmin, ipFinal, dataHoraExata, justificativaTrim);

        return BemCulturalMapper.toResponse(salvo, localizacaoBemRepository);
    }

    @Transactional(readOnly = true)
    public Page<BemCulturalResponseDTO> buscarPorProximidade(
            double latitude, double longitude, double raioMetros, Pageable pageable) {
        if (raioMetros <= 0) {
            throw new RegraNegocioRunTime("O raio de busca deve ser maior que zero.");
        }
        Point ponto = BemCulturalMapper.criarPonto(latitude, longitude);
        return bemCulturalRepository.buscarPorProximidade(ponto, raioMetros, pageable)
                .map(bem -> BemCulturalMapper.toResponse(bem, localizacaoBemRepository));
    }

    @Transactional(readOnly = true)
    public Page<BemCulturalPublicoDTO> listarPublicos(String busca, Pageable pageable) {
        return listarPublicos(null, busca, pageable);
    }

    @Transactional(readOnly = true)
    public Page<BemCulturalPublicoDTO> listarPublicos(NaturezaBem natureza, String busca, Pageable pageable) {
        Page<BemCultural> bens;
        if (natureza != null) {
            bens = bemCulturalRepository.findByNaturezaAndStatusIn(natureza, STATUS_PUBLICOS, pageable);
        } else if (busca == null || busca.isBlank()) {
            bens = bemCulturalRepository.findByStatusIn(STATUS_PUBLICOS, pageable);
        } else {
            bens = bemCulturalRepository.findByStatusInAndNomeContainingIgnoreCase(
                    STATUS_PUBLICOS, busca.trim(), pageable);
        }
        return bens.map(bem -> BemCulturalMapper.toPublicResponse(bem, localizacaoBemRepository));
    }

    @Transactional(readOnly = true)
    public Page<BemCulturalResponseDTO> listar(Pageable pageable) {
        return listar(false, pageable);
    }

    @Transactional(readOnly = true)
    public Page<BemCulturalResponseDTO> listar(boolean incluirExcluidos, Pageable pageable) {
        if (incluirExcluidos) {
            return bemCulturalRepository.findAll(pageable)
                    .map(bem -> BemCulturalMapper.toResponse(bem, localizacaoBemRepository));
        }
        Page<BemCultural> pagina = bemCulturalRepository.findByStatusNotIn(STATUS_OCULTOS_SOFT_DELETE, pageable);
        if (pagina == null) {
            return bemCulturalRepository.findAll(pageable)
                    .map(bem -> BemCulturalMapper.toResponse(bem, localizacaoBemRepository));
        }
        return pagina.map(bem -> BemCulturalMapper.toResponse(bem, localizacaoBemRepository));
    }

    @Transactional(readOnly = true)
    public BemCulturalResponseDTO buscar(UUID id) {
        return BemCulturalMapper.toResponse(buscarPorId(id), localizacaoBemRepository);
    }

    @Transactional(readOnly = true)
    public BemCulturalPublicoDTO buscarPublico(String codigoOuId) {
        Optional<BemCultural> encontrado = Optional.empty();
        if (codigoOuId != null && !codigoOuId.isBlank()) {
            String limpo = codigoOuId.trim();
            try {
                UUID uuid = UUID.fromString(limpo);
                encontrado = bemCulturalRepository.findById(uuid)
                        .filter(b -> STATUS_PUBLICOS.contains(b.getStatus()));
            } catch (IllegalArgumentException ignored) {
                // Não é UUID, tenta buscar pelo código institucional
            }
            if (encontrado.isEmpty()) {
                encontrado = bemCulturalRepository.findByCodigoAndStatusIn(limpo, STATUS_PUBLICOS);
            }
        }
        return encontrado
                .map(bem -> BemCulturalMapper.toPublicResponse(bem, localizacaoBemRepository))
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural público não encontrado."));
    }

    @Transactional(readOnly = true)
    public GeoJsonDTO.FeatureCollection mapaPublico(String busca, Pageable pageable) {
        return BemCulturalMapper.toFeatureCollection(listarPublicos(busca, pageable).getContent());
    }

    @Transactional
    public BemCulturalResponseDTO publicar(UUID id, UUID usuarioId) {
        return publicar(id, usuarioId, false, null);
    }

    @Transactional
    public BemCulturalResponseDTO publicar(UUID id, UUID usuarioId, boolean contornarSegregacao, String justificativaContinuidade) {
        BemCultural bem = buscarPorId(id);
        Usuario usuario = resolverUsuario(usuarioId);
        String acaoAuditoria = BemCulturalGovernanceHelper.validarEPrepararPublicacao(
                bem, usuario, contornarSegregacao, justificativaContinuidade);
        BemCultural salvo = bemCulturalRepository.save(bem);
        BemCulturalGovernanceHelper.publicarAuditoria(eventPublisher, acaoAuditoria, salvo, usuarioId);
        return BemCulturalMapper.toResponse(salvo, localizacaoBemRepository);
    }

    @Transactional
    public BemCulturalResponseDTO arquivar(UUID id, UUID usuarioId) {
        BemCultural bem = buscarPorId(id);
        Usuario usuario = resolverUsuario(usuarioId);
        if (usuario != null) {
            bem.setAtualizadoPor(usuario);
        }
        bem.arquivar();
        bem.setAtualizadoEm(OffsetDateTime.now());
        BemCultural salvo = bemCulturalRepository.save(bem);
        BemCulturalGovernanceHelper.publicarAuditoria(eventPublisher, "ARQUIVAMENTO", salvo, usuarioId);
        return BemCulturalMapper.toResponse(salvo, localizacaoBemRepository);
    }

    private void marcarEmPreenchimentoSeRascunho(BemCultural bem) {
        if (StatusBemCultural.RASCUNHO.name().equals(bem.getStatus())
                || StatusBemCultural.EM_PREENCHIMENTO.name().equals(bem.getStatus())) {
            bem.setStatus(StatusBemCultural.EM_PREENCHIMENTO.name());
        }
    }

    private Usuario resolverUsuario(UUID usuarioId) {
        if (usuarioId == null || usuarioRepository == null) {
            return null;
        }
        return usuarioRepository.findById(usuarioId).orElse(null);
    }

    private BemCultural buscarPorId(UUID id) {
        return bemCulturalRepository.findById(Objects.requireNonNull(id, "id"))
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));
    }
}
