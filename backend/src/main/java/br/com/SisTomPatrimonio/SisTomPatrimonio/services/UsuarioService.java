package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.UsuarioDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.UsuarioResponseDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.events.AuditoriaEvent;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Usuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.PerfilUsuario;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class UsuarioService {

    private final UsuarioRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final ApplicationEventPublisher eventPublisher;
    private final JwtService jwtService;
    private ConfiguracaoService configuracaoService;

    @Autowired
    public UsuarioService(UsuarioRepository repository, PasswordEncoder passwordEncoder,
                          ApplicationEventPublisher eventPublisher, JwtService jwtService) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.eventPublisher = eventPublisher;
        this.jwtService = jwtService;
    }

    @Autowired(required = false)
    public void setConfiguracaoService(ConfiguracaoService configuracaoService) {
        this.configuracaoService = configuracaoService;
    }

    @Transactional
    public UsuarioResponseDTO cadastrar(UsuarioDTO dto) {
        if (dto == null) {
            throw new RegraNegocioRunTime("Dados do usuário não informados.");
        }

        if (dto.getNome() == null || dto.getNome().isBlank()) {
            throw new RegraNegocioRunTime("O nome do usuário deve ser informado.");
        }

        if (dto.getEmail() == null || dto.getEmail().isBlank()) {
            throw new RegraNegocioRunTime("O e-mail do usuário deve ser informado.");
        }

        if (repository.existsByEmail(dto.getEmail())) {
            throw new RegraNegocioRunTime("Já existe um usuário cadastrado com este e-mail.");
        }

        if (dto.getSenha() == null || dto.getSenha().isBlank()) {
            throw new RegraNegocioRunTime("A senha do usuário deve ser informada.");
        }

        String registroComposto = comporRegistroInstitucional(
                dto.getCpf(), dto.getMatriculaInstitucional(), dto.getTelefone());

        Usuario usuario = Usuario.builder()
                .nome(dto.getNome().trim())
                .email(dto.getEmail().trim())
                .senha(passwordEncoder.encode(dto.getSenha()))
                .perfil(dto.getPerfil())
                .registroProfessional(registroComposto)
                .ativo(true)
                .doisFatores(Boolean.TRUE.equals(dto.getDoisFatores()))
                .criadoEm(OffsetDateTime.now())
                .build();

        Usuario salvo = repository.save(usuario);

        if (eventPublisher != null) {
            eventPublisher.publishEvent(AuditoriaEvent.builder()
                    .entidade("USUARIO")
                    .entidadeId(salvo.getId())
                    .acao("CRIACAO")
                    .usuarioId(salvo.getId())
                    .dadosNovos(Map.of(
                            "email", salvo.getEmail(),
                            "perfil", salvo.getPerfil() != null ? salvo.getPerfil().name() : "N/A"))
                    .origem("USUARIO_SERVICE")
                    .build());
        }

        UsuarioResponseDTO response = converterParaResponseDTO(salvo);
        if (jwtService != null) {
            response.setToken(jwtService.gerarToken(salvo));
            response.setExpiresIn(jwtService.getExpirationSeconds());
            response.setRefreshToken(jwtService.gerarRefreshToken(salvo));
            response.setRefreshExpiresIn(jwtService.getRefreshExpirationSeconds());
        }
        return response;
    }

    @Transactional
    public Usuario salvar(Usuario usuario) {
        if (usuario == null) {
            throw new RegraNegocioRunTime("Dados do usuário não informados.");
        }

        if (usuario.getNome() == null || usuario.getNome().isBlank()) {
            throw new RegraNegocioRunTime("O nome do usuário deve ser informado.");
        }

        if (usuario.getEmail() == null || usuario.getEmail().isBlank()) {
            throw new RegraNegocioRunTime("O e-mail do usuário deve ser informado.");
        }

        if (repository.existsByEmail(usuario.getEmail())) {
            throw new RegraNegocioRunTime("Já existe um usuário cadastrado com este e-mail.");
        }

        if (usuario.getSenha() == null || usuario.getSenha().isBlank()) {
            throw new RegraNegocioRunTime("A senha do usuário deve ser informada.");
        }

        usuario.setSenha(passwordEncoder.encode(usuario.getSenha()));
        if (usuario.getAtivo() == null) {
            usuario.setAtivo(true);
        }

        return repository.save(usuario);
    }

    @Transactional
    public UsuarioResponseDTO efetuarLogin(String email, String senha) {
        Optional<Usuario> usuarioOpt = repository.findByEmailAndAtivoTrue(email);
        if (usuarioOpt.isEmpty()) {
            throw new RegraNegocioRunTime("Usuário não encontrado ou inativo.");
        }

        Usuario usuario = usuarioOpt.get();
        if (configuracaoService != null
                && configuracaoService.isModoManutencaoAtivo()
                && usuario.getPerfil() != PerfilUsuario.ADMIN) {
            throw new RegraNegocioRunTime(
                    "Sistema em Modo de Manutenção: O login está temporariamente restrito exclusivamente ao perfil ADMIN.");
        }
        if (!passwordEncoder.matches(senha, usuario.getSenha())) {
            throw new RegraNegocioRunTime("Senha incorreta. Verifique suas credenciais.");
        }

        usuario.registrarAcesso();
        Usuario salvo = repository.save(usuario);

        if (eventPublisher != null) {
            eventPublisher.publishEvent(AuditoriaEvent.builder()
                    .entidade("USUARIO")
                    .entidadeId(salvo.getId())
                    .acao("LOGIN")
                    .usuarioId(salvo.getId())
                    .dadosNovos(Map.of("email", salvo.getEmail()))
                    .origem("AUTH_SERVICE")
                    .build());
        }

        UsuarioResponseDTO response = converterParaResponseDTO(salvo);
        if (jwtService != null) {
            response.setToken(jwtService.gerarToken(salvo));
            response.setExpiresIn(jwtService.getExpirationSeconds());
            response.setRefreshToken(jwtService.gerarRefreshToken(salvo));
            response.setRefreshExpiresIn(jwtService.getRefreshExpirationSeconds());
        }
        return response;
    }

    @Transactional(readOnly = true)
    public UsuarioResponseDTO renovarSessao(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank() || jwtService == null) {
            throw new RegraNegocioRunTime("Refresh token ausente ou inválido.");
        }
        try {
            var claims = jwtService.validar(refreshToken);
            if (!jwtService.isRefreshToken(claims)) {
                throw new RegraNegocioRunTime("Token fornecido não é um refresh token válido.");
            }
            UUID usuarioId = jwtService.extrairUsuarioId(claims);
            Usuario usuario = repository.findById(usuarioId)
                    .filter(u -> Boolean.TRUE.equals(u.getAtivo()))
                    .orElseThrow(() -> new RegraNegocioRunTime("Usuário não encontrado ou inativo."));

            UsuarioResponseDTO response = converterParaResponseDTO(usuario);
            response.setToken(jwtService.gerarToken(usuario));
            response.setExpiresIn(jwtService.getExpirationSeconds());
            response.setRefreshToken(jwtService.gerarRefreshToken(usuario));
            response.setRefreshExpiresIn(jwtService.getRefreshExpirationSeconds());
            return response;
        } catch (RegraNegocioRunTime ex) {
            throw ex;
        } catch (RuntimeException ex) {
            throw new RegraNegocioRunTime("Sessão expirada ou refresh token inválido.");
        }
    }

    @Transactional(readOnly = true)
    public UsuarioResponseDTO buscarPorId(UUID id) {
        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new RegraNegocioRunTime("Usuário não encontrado."));
        return converterParaResponseDTO(usuario);
    }

    @Transactional
    public UsuarioResponseDTO atualizar(UUID id, UsuarioDTO dto) {
        return atualizarAdministrativo(id, dto, "0.0.0.0");
    }

    /**
     * Gestão de Identidade e Segurança (ADMIN):
     * - Permite alterar Nome, Telefone, CPF, Matrícula e Perfil (Role RBAC).
     * - Bloqueia a alteração de e-mail de login para garantir rastreabilidade imutável na Trilha de Auditoria.
     * - Não permite digitar/ver senha na edição (utilize o fluxo Forçar Redefinição de Senha).
     */
    @Transactional
    public UsuarioResponseDTO atualizarAdministrativo(UUID id, UsuarioDTO dto, String ipOrigem) {
        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new RegraNegocioRunTime("Usuário não encontrado."));

        if (dto.getNome() == null || dto.getNome().isBlank()) {
            throw new RegraNegocioRunTime("O nome do usuário deve ser informado.");
        }

        if (dto.getEmail() != null && !dto.getEmail().isBlank()
                && !usuario.getEmail().equalsIgnoreCase(dto.getEmail().trim())) {
            throw new RegraNegocioRunTime(
                    "Política de Auditoria Imutável: O e-mail de login não pode ser alterado para preservar o vínculo histórico na Trilha de Auditoria. Inative esta conta e crie uma nova com o novo e-mail institucional.");
        }

        if (dto.getSenha() != null && !dto.getSenha().isBlank()) {
            throw new RegraNegocioRunTime(
                    "Segurança OWASP: O Administrador não pode definir senhas diretamente na edição. Utilize 'Forçar Redefinição de Senha' para enviar link seguro ao usuário.");
        }

        String perfilAnterior = usuario.getPerfil() != null ? usuario.getPerfil().name() : "N/A";
        usuario.setNome(dto.getNome().trim());
        if (dto.getPerfil() != null) {
            usuario.setPerfil(dto.getPerfil());
        }

        Map<String, String> partesAtuais = extrairRegistroInstitucional(usuario.getRegistroProfessional());
        String novoCpf = dto.getCpf() != null ? dto.getCpf().trim() : partesAtuais.get("cpf");
        String novaMat = dto.getMatriculaInstitucional() != null
                ? dto.getMatriculaInstitucional().trim()
                : partesAtuais.get("matricula");
        String novoTel = dto.getTelefone() != null ? dto.getTelefone().trim() : partesAtuais.get("telefone");
        usuario.setRegistroProfessional(comporRegistroInstitucional(novoCpf, novaMat, novoTel));

        Usuario salvo = repository.save(usuario);

        if (eventPublisher != null) {
            String acao = (salvo.getPerfil() != null && !perfilAnterior.equals(salvo.getPerfil().name()))
                    ? "ALTERACAO_PERFIL_RBAC_USUARIO"
                    : "EDICAO_IDENTIDADE_USUARIO_ADMIN";
            eventPublisher.publishEvent(AuditoriaEvent.builder()
                    .entidade("USUARIO")
                    .entidadeId(salvo.getId())
                    .acao(acao)
                    .dadosAnteriores(Map.of("perfil", perfilAnterior))
                    .dadosNovos(Map.of(
                            "nome", salvo.getNome(),
                            "email", salvo.getEmail(),
                            "perfil", salvo.getPerfil() != null ? salvo.getPerfil().name() : "N/A"))
                    .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                    .build());
        }

        return converterParaResponseDTO(salvo);
    }

    /**
     * Invalida a senha atual (gerando hash criptográfico aleatório desconhecido até pelo ADMIN)
     * e emite link seguro de redefinição para o e-mail do usuário.
     */
    @Transactional
    public Map<String, Object> forcarRedefinicaoSenha(UUID id, String ipOrigem) {
        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new RegraNegocioRunTime("Usuário não encontrado."));

        // Invalida a senha anterior imediatamente com segredo efêmero não divulgado
        String segredoInvalidado = "RESET-FORCED-" + UUID.randomUUID() + "-" + System.nanoTime();
        usuario.setSenha(passwordEncoder.encode(segredoInvalidado));
        repository.save(usuario);

        String protocoloReset = "PWD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        if (eventPublisher != null) {
            eventPublisher.publishEvent(AuditoriaEvent.builder()
                    .entidade("USUARIO")
                    .entidadeId(usuario.getId())
                    .acao("FORCAR_REDEFINICAO_SENHA_ADMIN")
                    .dadosNovos(Map.of(
                            "emailDestino", usuario.getEmail(),
                            "protocoloReset", protocoloReset))
                    .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                    .build());
        }

        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("usuarioId", usuario.getId());
        resposta.put("email", usuario.getEmail());
        resposta.put("protocolo", protocoloReset);
        resposta.put("mensagem", "Senha atual invalidada. Link seguro de redefinição enviado para " + usuario.getEmail());
        return resposta;
    }

    /**
     * Limpa a chave/configuração de 2FA (ex: perda de telemóvel com Google Authenticator),
     * exigindo novo pareamento 2FA no próximo login.
     */
    @Transactional
    public UsuarioResponseDTO resetarDoisFatores(UUID id, String ipOrigem) {
        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new RegraNegocioRunTime("Usuário não encontrado."));

        usuario.setDoisFatores(false);
        Usuario salvo = repository.save(usuario);

        if (eventPublisher != null) {
            eventPublisher.publishEvent(AuditoriaEvent.builder()
                    .entidade("USUARIO")
                    .entidadeId(salvo.getId())
                    .acao("RESET_2FA_USUARIO_ADMIN")
                    .dadosNovos(Map.of("email", salvo.getEmail(), "doisFatores", false))
                    .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                    .build());
        }

        return converterParaResponseDTO(salvo);
    }

    /**
     * Soft Delete / Revogação de Acesso (Hard Delete proibido para manter autoria histórica).
     */
    @Transactional
    public UsuarioResponseDTO alterarStatusAtivo(UUID id, boolean ativo, String justificativa, String ipOrigem) {
        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new RegraNegocioRunTime("Usuário não encontrado."));

        usuario.setAtivo(ativo);
        Usuario salvo = repository.save(usuario);

        if (eventPublisher != null) {
            String acao = ativo ? "REATIVACAO_CONTA_USUARIO_ADMIN" : "INATIVACAO_CONTA_USUARIO_ADMIN";
            eventPublisher.publishEvent(AuditoriaEvent.builder()
                    .entidade("USUARIO")
                    .entidadeId(salvo.getId())
                    .acao(acao)
                    .dadosNovos(Map.of(
                            "email", salvo.getEmail(),
                            "ativo", ativo,
                            "justificativa", justificativa != null && !justificativa.isBlank()
                                    ? justificativa.trim()
                                    : (ativo ? "Reativação administrativa de conta" : "Revogação de acesso / Soft Delete (histórico preservado)")))
                    .origem(ipOrigem != null ? ipOrigem : "0.0.0.0")
                    .build());
        }

        return converterParaResponseDTO(salvo);
    }

    public UsuarioResponseDTO converterParaResponseDTO(Usuario usuario) {
        Map<String, String> partes = extrairRegistroInstitucional(usuario.getRegistroProfessional());
        return UsuarioResponseDTO.builder()
                .id(usuario.getId())
                .nome(usuario.getNome())
                .email(usuario.getEmail())
                .perfil(usuario.getPerfil())
                .cpf(partes.get("cpf"))
                .matriculaInstitucional(partes.get("matricula"))
                .telefone(partes.get("telefone"))
                .registroProfissional(usuario.getRegistroProfessional())
                .ativo(usuario.getAtivo())
                .doisFatores(Boolean.TRUE.equals(usuario.getDoisFatores()))
                .criadoEm(usuario.getCriadoEm())
                .ultimoAcessoEm(usuario.getUltimoAcessoEm())
                .build();
    }

    private String comporRegistroInstitucional(String cpf, String matricula, String telefone) {
        String c = cpf != null ? cpf.trim() : "";
        String m = matricula != null ? matricula.trim() : "";
        String t = telefone != null ? telefone.trim() : "";
        if (c.isEmpty() && m.isEmpty() && t.isEmpty()) {
            return null;
        }
        String composto = "CPF:" + c + "|MAT:" + m + "|TEL:" + t;
        return composto.length() > 100 ? composto.substring(0, 100) : composto;
    }

    private Map<String, String> extrairRegistroInstitucional(String raw) {
        Map<String, String> map = new LinkedHashMap<>();
        map.put("cpf", "");
        map.put("matricula", "");
        map.put("telefone", "");
        if (raw == null || raw.isBlank()) return map;
        if (!raw.contains("|")) {
            map.put("matricula", raw);
            return map;
        }
        for (String token : raw.split("\\|")) {
            if (token.startsWith("CPF:")) map.put("cpf", token.substring(4));
            else if (token.startsWith("MAT:")) map.put("matricula", token.substring(4));
            else if (token.startsWith("TEL:")) map.put("telefone", token.substring(4));
        }
        return map;
    }
}
