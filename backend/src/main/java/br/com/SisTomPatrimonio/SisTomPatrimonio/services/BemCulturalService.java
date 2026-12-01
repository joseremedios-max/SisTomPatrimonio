package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalRequestDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalResponseDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalPublicoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.GeoJsonDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.LocalizacaoBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Organizacao;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.StatusBemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.BemCulturalRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.DocumentoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.LocalizacaoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.OrganizacaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProcessoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.List;
import org.locationtech.jts.geom.Geometry;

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
        validarRegrasEspecificas(dto);

        BemCultural bem = new BemCultural();
        bem.setNome(dto.getNome());
        bem.setNatureza(dto.getNatureza());
        bem.setClassificacao(dto.getClassificacao());

        // Converte o DTO específico (ex: DadosMaterialEdificadoDTO) em Map<String, Object> para o JSONB
        Map<String, Object> mapaDados = objectMapper.convertValue(
            dto.getDadosEspecificos(), new TypeReference<Map<String, Object>>() {});
        bem.setDadosEspecificos(mapaDados);

        BemCultural salvo = bemCulturalRepository.save(bem);
        publicarAuditoria("CRIACAO", salvo, null);
        return salvo;
    }

    @Transactional
    public BemCulturalResponseDTO cadastrarBem(BemCulturalRequestDTO dto, UUID usuarioId) {
        BemCultural bem = new BemCultural();
        bem.setCodigo(dto.getCodigo());
        bem.setNatureza(dto.getNatureza());
        bem.setNome(dto.getNome());
        bem.setResumoPublico(dto.getResumoPublico());
        bem.setDescricao(dto.getDescricao());
        bem.setObservacoesInternas(dto.getObservacoesInternas());
        if (dto.getClassificacao() != null && !dto.getClassificacao().isBlank()) {
            bem.setClassificacao(dto.getClassificacao().trim().toUpperCase());
        }
        bem.setDadosEspecificos(dto.getDadosEspecificos());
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
        persistirLocalizacao(dto, salvo);
        publicarAuditoria("CRIACAO", salvo, usuarioId);
        return toResponse(salvo);
    }

    @Transactional
    public BemCulturalResponseDTO atualizarBem(UUID id, BemCulturalRequestDTO dto, UUID usuarioId) {
        BemCultural bem = buscarPorId(id);
        Usuario usuario = resolverUsuario(usuarioId);

        bem.setCodigo(dto.getCodigo());
        bem.setNatureza(dto.getNatureza());
        bem.setNome(dto.getNome());
        bem.setResumoPublico(dto.getResumoPublico());
        bem.setDescricao(dto.getDescricao());
        bem.setObservacoesInternas(dto.getObservacoesInternas());
        if (dto.getClassificacao() != null && !dto.getClassificacao().isBlank()) {
            bem.setClassificacao(dto.getClassificacao().trim().toUpperCase());
        }
        bem.setDadosEspecificos(dto.getDadosEspecificos());
        bem.setAtualizadoEm(java.time.OffsetDateTime.now());

        if (usuario != null) {
            bem.setAtualizadoPor(usuario);
            if (usuario.getPerfil() == PerfilUsuario.ADMIN && dto.getStatus() != null && !dto.getStatus().isBlank()) {
                bem.setStatus(dto.getStatus().trim().toUpperCase());
                if (StatusBemCultural.PUBLICADO.name().equals(bem.getStatus()) && bem.getPublicadoEm() == null) {
                    bem.setPublicadoEm(java.time.OffsetDateTime.now());
                }
            }
        }

        if (dto.getOrganizacaoResponsavelId() != null && organizacaoRepository != null) {
            bem.setOrganizacaoResponsavel(organizacaoRepository.findById(dto.getOrganizacaoResponsavelId())
                    .orElseThrow(() -> new RegraNegocioRunTime("Organização responsável não encontrada.")));
        }

        BemCultural salvo = bemCulturalRepository.save(bem);
        atualizarOuPersistirLocalizacao(dto, salvo);
        publicarAuditoria("ATUALIZACAO_WIZARD", salvo, usuarioId);
        return toResponse(salvo);
    }

    @Transactional
    public BemCulturalResponseDTO assumirRascunho(UUID id, UUID adminId, String motivoContinuidade) {
        BemCultural bem = buscarPorId(id);
        Usuario admin = resolverUsuario(adminId);
        if (admin != null && admin.getPerfil() != PerfilUsuario.ADMIN) {
            throw new RegraNegocioRunTime("Apenas o perfil ADMIN possui privilégios para avocar e assumir rascunhos de outros peritos.");
        }

        String autorAnterior = bem.getCriadoPor() != null ? bem.getCriadoPor().getNome() : "Perito não identificado";
        Map<String, Object> metadados = new java.util.LinkedHashMap<>();
        if (bem.getDadosEspecificos() != null) {
            metadados.putAll(bem.getDadosEspecificos());
        }
        metadados.put("avocadoPorAdmin", true);
        metadados.put("autorOriginalRascunho", autorAnterior);
        metadados.put("motivoContinuidadeServico",
                (motivoContinuidade != null && !motivoContinuidade.isBlank())
                        ? motivoContinuidade.trim()
                        : "Assunção administrativa para continuidade do serviço público (afastamento/licença médica do perito).");
        metadados.put("avocadoEm", java.time.OffsetDateTime.now().toString());
        if (admin != null) {
            metadados.put("supervisorAdminNome", admin.getNome());
            bem.setAtualizadoPor(admin);
        }
        bem.setDadosEspecificos(metadados);
        bem.setAtualizadoEm(java.time.OffsetDateTime.now());

        BemCultural salvo = bemCulturalRepository.save(bem);
        publicarAuditoria("ASSUNCAO_RASCUNHO_CONTINUIDADE", salvo, adminId);
        return toResponse(salvo);
    }

    @Transactional
    public BemCulturalResponseDTO sincronizarEtapaWizard(UUID idExistente,
                                                         BemCulturalRequestDTO dto,
                                                         int etapaAtual,
                                                         UUID usuarioId) {
        Map<String, Object> metadados = new java.util.LinkedHashMap<>();
        if (dto.getDadosEspecificos() != null) {
            metadados.putAll(dto.getDadosEspecificos());
        }
        metadados.put("etapaAtualWizard", etapaAtual);
        metadados.put("sincronizadoServidorEm", java.time.OffsetDateTime.now().toString());
        dto.setDadosEspecificos(metadados);

        if (idExistente != null) {
            BemCultural existente = buscarPorId(idExistente);
            if (StatusBemCultural.RASCUNHO.name().equals(existente.getStatus())
                    || StatusBemCultural.EM_PREENCHIMENTO.name().equals(existente.getStatus())) {
                existente.setStatus(StatusBemCultural.EM_PREENCHIMENTO.name());
            }
            return atualizarBem(idExistente, dto, usuarioId);
        }

        if (dto.getCodigo() != null && !dto.getCodigo().isBlank()) {
            Optional<BemCultural> porCodigo = bemCulturalRepository.findByCodigo(dto.getCodigo().trim());
            if (porCodigo.isPresent()) {
                BemCultural encontrado = porCodigo.get();
                if (StatusBemCultural.RASCUNHO.name().equals(encontrado.getStatus())
                        || StatusBemCultural.EM_PREENCHIMENTO.name().equals(encontrado.getStatus())) {
                    encontrado.setStatus(StatusBemCultural.EM_PREENCHIMENTO.name());
                }
                return atualizarBem(encontrado.getId(), dto, usuarioId);
            }
        }

        BemCulturalResponseDTO criado = cadastrarBem(dto, usuarioId);
        BemCultural entidade = buscarPorId(criado.getId());
        entidade.setStatus(StatusBemCultural.EM_PREENCHIMENTO.name());
        return toResponse(bemCulturalRepository.save(entidade));
    }

    @Transactional(readOnly = true)
    public Map<String, Object> verificarDependenciasExclusao(UUID id) {
        BemCultural bem = buscarPorId(id);
        List<String> bloqueios = new java.util.ArrayList<>();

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

        Map<String, Object> diagnostico = new java.util.LinkedHashMap<>();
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

    @Transactional
    public void excluir(UUID id, UUID usuarioId) {
        excluirSoftDelete(id, usuarioId, "Exclusão administrativa supervisionada pelo ADMIN.", "127.0.0.1");
    }

    @Transactional
    public BemCulturalResponseDTO excluirSoftDelete(UUID id,
                                                    UUID usuarioId,
                                                    String justificativaObrigatoria,
                                                    String ipOrigem) {
        if (justificativaObrigatoria == null || justificativaObrigatoria.isBlank() || justificativaObrigatoria.trim().length() < 5) {
            throw new RegraNegocioRunTime(
                    "A exclusão lógica (Soft Delete) exige obrigatoriamente uma Justificativa Formal detalhada para a Trilha de Auditoria.");
        }

        BemCultural bem = buscarPorId(id);
        Usuario usuario = resolverUsuario(usuarioId);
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
        String dataHoraExata = java.time.OffsetDateTime.now().toString();

        Map<String, Object> metadados = new java.util.LinkedHashMap<>();
        if (bem.getDadosEspecificos() != null) {
            metadados.putAll(bem.getDadosEspecificos());
        }
        metadados.put("softDelete", true);
        metadados.put("excluidoLogicamente", true);
        metadados.put("statusAnteriorExclusao", statusAnterior);
        metadados.put("justificativaExclusao", justificativaObrigatoria.trim());
        metadados.put("excluidoPorEmail", emailAdmin);
        metadados.put("ipExclusao", ipFinal);
        metadados.put("excluidoEm", dataHoraExata);
        bem.setDadosEspecificos(metadados);

        if (usuario != null) {
            bem.setAtualizadoPor(usuario);
        }
        bem.excluirAdministrativamente();
        BemCultural salvo = bemCulturalRepository.save(bem);

        // Passo 3: Registo Imutável na Trilha de Auditoria (Append-Only)
        if (eventPublisher != null) {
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
                            "justificativaObrigatoria", justificativaObrigatoria.trim()))
                    .origem("GOVERNANCA_SOFT_DELETE_IP_" + ipFinal)
                    .build();
            eventPublisher.publishEvent(evento);
        }

        return toResponse(salvo);
    }

    @Transactional(readOnly = true)
    public Page<BemCulturalResponseDTO> buscarPorProximidade(
            double latitude, double longitude, double raioMetros, Pageable pageable) {
        if (raioMetros <= 0) {
            throw new RegraNegocioRunTime("O raio de busca deve ser maior que zero.");
        }
        GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);
        Point ponto = geometryFactory.createPoint(new Coordinate(longitude, latitude));
        return bemCulturalRepository.buscarPorProximidade(ponto, raioMetros, pageable)
                .map(this::toResponse);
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
        return bens.map(this::toPublicResponse);
    }

    @Transactional(readOnly = true)
    public Page<BemCulturalResponseDTO> listar(Pageable pageable) {
        return listar(false, pageable);
    }

    @Transactional(readOnly = true)
    public Page<BemCulturalResponseDTO> listar(boolean incluirExcluidos, Pageable pageable) {
        if (incluirExcluidos) {
            return bemCulturalRepository.findAll(pageable).map(this::toResponse);
        }
        Page<BemCultural> pagina = bemCulturalRepository.findByStatusNotIn(STATUS_OCULTOS_SOFT_DELETE, pageable);
        if (pagina == null) {
            return bemCulturalRepository.findAll(pageable).map(this::toResponse);
        }
        return pagina.map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public BemCulturalResponseDTO buscar(UUID id) {
        return toResponse(buscarPorId(id));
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
                .map(this::toPublicResponse)
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural público não encontrado."));
    }

    @Transactional(readOnly = true)
    public GeoJsonDTO.FeatureCollection mapaPublico(String busca, Pageable pageable) {
        List<GeoJsonDTO.Feature> features = listarPublicos(busca, pageable).getContent().stream()
                .filter(bem -> bem.getLatitude() != null && bem.getLongitude() != null)
                .map(bem -> new GeoJsonDTO.Feature(
                        "Feature",
                        bem.getId().toString(),
                        new GeoJsonDTO.Geometry("Point",
                                List.of(bem.getLongitude(), bem.getLatitude())),
                        Map.of("codigo", bem.getCodigo(),
                                "nome", bem.getNome(),
                                "natureza", bem.getNatureza().name(),
                                "municipio", bem.getMunicipioNome() == null ? "" : bem.getMunicipioNome())))
                .toList();
        return new GeoJsonDTO.FeatureCollection("FeatureCollection", features);
    }

    @Transactional
    public BemCulturalResponseDTO publicar(UUID id, UUID usuarioId) {
        return publicar(id, usuarioId, false, null);
    }

    @Transactional
    public BemCulturalResponseDTO publicar(UUID id, UUID usuarioId, boolean contornarSegregacao, String justificativaContinuidade) {
        BemCultural bem = buscarPorId(id);
        Usuario usuario = resolverUsuario(usuarioId);

        if (usuario != null) {
            boolean mesmoAutor = bem.getCriadoPor() != null && bem.getCriadoPor().getId().equals(usuario.getId());
            if (usuario.getPerfil() == PerfilUsuario.TECNICO && mesmoAutor) {
                throw new RegraNegocioRunTime(
                        "Segregação de funções: o técnico autor do rascunho não pode publicar o próprio cadastro sem revisão de outro perito ou supervisão do ADMIN.");
            }
            bem.setAtualizadoPor(usuario);
            if (usuario.getPerfil() == PerfilUsuario.ADMIN && (contornarSegregacao || mesmoAutor)) {
                Map<String, Object> metadados = new java.util.LinkedHashMap<>();
                if (bem.getDadosEspecificos() != null) {
                    metadados.putAll(bem.getDadosEspecificos());
                }
                metadados.put("publicadoViaSupervisaoAdmin", true);
                metadados.put("justificativaSegregacaoFuncoes",
                        (justificativaContinuidade != null && !justificativaContinuidade.isBlank())
                                ? justificativaContinuidade.trim()
                                : "Supervisão administrativa / continuidade do serviço público.");
                bem.setDadosEspecificos(metadados);
            }
        }

        bem.publicar();
        bem.setAtualizadoEm(java.time.OffsetDateTime.now());
        BemCultural salvo = bemCulturalRepository.save(bem);
        String acaoAuditoria = (usuario != null && usuario.getPerfil() == PerfilUsuario.ADMIN && contornarSegregacao)
                ? "PUBLICACAO_SUPERVISAO_ADMIN"
                : "PUBLICACAO";
        publicarAuditoria(acaoAuditoria, salvo, usuarioId);
        return toResponse(salvo);
    }

    @Transactional
    public BemCulturalResponseDTO arquivar(UUID id, UUID usuarioId) {
        BemCultural bem = buscarPorId(id);
        Usuario usuario = resolverUsuario(usuarioId);
        if (usuario != null) {
            bem.setAtualizadoPor(usuario);
        }
        bem.arquivar();
        bem.setAtualizadoEm(java.time.OffsetDateTime.now());
        BemCultural salvo = bemCulturalRepository.save(bem);
        publicarAuditoria("ARQUIVAMENTO", salvo, usuarioId);
        return toResponse(salvo);
    }

    private Usuario resolverUsuario(UUID usuarioId) {
        if (usuarioId == null || usuarioRepository == null) {
            return null;
        }
        return usuarioRepository.findById(usuarioId).orElse(null);
    }

    private void atualizarOuPersistirLocalizacao(BemCulturalRequestDTO dto, BemCultural bem) {
        if (localizacaoBemRepository == null || dto.getLatitude() == null || dto.getLongitude() == null) {
            return;
        }
        GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);
        Point ponto = geometryFactory.createPoint(new Coordinate(dto.getLongitude(), dto.getLatitude()));
        Optional<LocalizacaoBem> existente = localizacaoBemRepository.findFirstByBemIdAndPrincipalTrue(bem.getId());
        if (existente.isPresent()) {
            LocalizacaoBem loc = existente.get();
            loc.setGeom(ponto);
            loc.setLogradouro(dto.getLogradouro());
            loc.setNumero(dto.getNumero());
            loc.setBairro(dto.getBairro());
            localizacaoBemRepository.save(loc);
        } else {
            persistirLocalizacao(dto, bem);
        }
    }

    private void persistirLocalizacao(BemCulturalRequestDTO dto, BemCultural bem) {
        if (localizacaoBemRepository == null || dto.getLatitude() == null || dto.getLongitude() == null) {
            return;
        }
        GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);
        Point ponto = geometryFactory.createPoint(new Coordinate(dto.getLongitude(), dto.getLatitude()));
        LocalizacaoBem localizacao = LocalizacaoBem.builder()
                .bem(bem)
                .geom(ponto)
                .epsg(4326)
                .datum("SIRGAS2000")
                .principal(true)
                .tipoLocalizacao("PRINCIPAL")
                .logradouro(dto.getLogradouro())
                .numero(dto.getNumero())
                .bairro(dto.getBairro())
                .build();
            localizacaoBemRepository.save(Objects.requireNonNull(localizacao, "localizacao"));
    }

    private void publicarAuditoria(String acao, BemCultural bem, UUID usuarioId) {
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

    private BemCultural buscarPorId(UUID id) {
        return bemCulturalRepository.findById(Objects.requireNonNull(id, "id"))
                .orElseThrow(() -> new RegraNegocioRunTime("Bem cultural não encontrado."));
    }

    private BemCulturalResponseDTO toResponse(BemCultural bem) {
        Double lat = null;
        Double lng = null;
        if (localizacaoBemRepository != null && bem.getId() != null) {
            Optional<LocalizacaoBem> locOpt = localizacaoBemRepository.findFirstByBemIdAndPrincipalTrue(bem.getId());
            if (locOpt.isPresent() && locOpt.get().getGeom() != null) {
                Geometry point = locOpt.get().getGeom().getCentroid();
                lat = point.getCoordinate().y;
                lng = point.getCoordinate().x;
            }
        }

        return BemCulturalResponseDTO.builder()
                .id(bem.getId())
                .codigo(bem.getCodigo())
                .natureza(bem.getNatureza())
                .nome(bem.getNome())
                .resumoPublico(bem.getResumoPublico())
                .descricao(bem.getDescricao())
                .observacoesInternas(bem.getObservacoesInternas())
                .classificacao(bem.getClassificacao())
                .status(StatusBemCultural.valueOf(bem.getStatus()))
                .organizacaoResponsavelId(bem.getOrganizacaoResponsavel() != null ? bem.getOrganizacaoResponsavel().getId() : null)
                .organizacaoNome(bem.getOrganizacaoResponsavel() != null ? bem.getOrganizacaoResponsavel().getNome() : null)
                .criadoPorId(bem.getCriadoPor() != null ? bem.getCriadoPor().getId() : null)
                .criadoPorNome(bem.getCriadoPor() != null ? bem.getCriadoPor().getNome() : null)
                .atualizadoPorId(bem.getAtualizadoPor() != null ? bem.getAtualizadoPor().getId() : null)
                .atualizadoPorNome(bem.getAtualizadoPor() != null ? bem.getAtualizadoPor().getNome() : null)
                .latitude(lat)
                .longitude(lng)
                .dadosEspecificos(bem.getDadosEspecificos())
                .criadoEm(bem.getCriadoEm())
                .atualizadoEm(bem.getAtualizadoEm())
                .publicadoEm(bem.getPublicadoEm())
                .build();
    }

    private BemCulturalPublicoDTO toPublicResponse(BemCultural bem) {
        BemCulturalPublicoDTO.BemCulturalPublicoDTOBuilder builder = BemCulturalPublicoDTO.builder()
                .id(bem.getId())
                .codigo(bem.getCodigo())
                .natureza(bem.getNatureza())
                .nome(bem.getNome())
                .resumoPublico(bem.getResumoPublico())
                .descricao(bem.getDescricao())
                .status(StatusBemCultural.valueOf(bem.getStatus()));

        if (localizacaoBemRepository != null) {
            localizacaoBemRepository.findFirstByBemIdAndPrincipalTrue(bem.getId()).ifPresent(localizacao -> {
                Geometry geometry = localizacao.getGeom();
                if (geometry != null) {
                    Geometry point = geometry.getCentroid();
                    double latitude = point.getCoordinate().y;
                    double longitude = point.getCoordinate().x;
                    if (NaturezaBem.ARQUEOLOGICO.name().equals(bem.getNatureza().name())) {
                        latitude = generalizarCoordenada(latitude);
                        longitude = generalizarCoordenada(longitude);
                    }
                    builder.latitude(latitude).longitude(longitude);
                }
                if (localizacao.getMunicipio() != null) {
                    builder.municipioNome(localizacao.getMunicipio().getNome());
                }
            });
        }
        return builder.build();
    }

    private double generalizarCoordenada(double coordenada) {
        return Math.round(coordenada * 100.0) / 100.0;
    }

    private void validarRegrasEspecificas(BemCulturalDTO dto) {
        if (dto.getDadosEspecificos() == null) {
            throw new RegraNegocioRunTime("Os dados específicos do patrimônio não podem ser nulos.");
        }
        // As validações finas por anotação (@NotBlank, @Min) ocorrem via Jackson no Controller (@Valid)
    }
}
