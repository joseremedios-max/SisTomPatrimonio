package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.AuditoriaDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Auditoria;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.AuditoriaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AuditoriaService {

    private final AuditoriaRepository auditoriaRepository;

    public AuditoriaService(AuditoriaRepository auditoriaRepository) {
        this.auditoriaRepository = auditoriaRepository;
    }

    @Transactional(readOnly = true)
    public Page<AuditoriaDTO> listar(Pageable pageable) {
        return auditoriaRepository.findAll(pageable).map(this::converterParaDTO);
    }

    @Transactional(readOnly = true)
    public Page<AuditoriaDTO> buscarPorEntidade(String entidade, UUID entidadeId, Pageable pageable) {
        return auditoriaRepository.findByEntidadeAndEntidadeId(entidade, entidadeId, pageable)
                .map(this::converterParaDTO);
    }

    @Transactional(readOnly = true)
    public List<AuditoriaDTO> buscarPorCorrelacao(UUID correlationId) {
        return auditoriaRepository.findByCorrelationId(correlationId).stream()
                .map(this::converterParaDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AuditoriaDTO> investigarForense(
            String ator,
            String entidade,
            String entidadeId,
            String metodoHttp,
            String ip,
            String correlationId,
            String termo) {
        return auditoriaRepository.findAll(Sort.by(Sort.Direction.DESC, "ocorridoEm")).stream()
                .map(this::converterParaDTO)
                .filter(d -> filtroContem(d.getUsuarioEmail(), ator) || filtroContem(d.getUsuarioNome(), ator))
                .filter(d -> filtroContem(d.getEntidade(), entidade))
                .filter(d -> entidadeId == null || entidadeId.isBlank()
                        || (d.getEntidadeId() != null && d.getEntidadeId().toString().toLowerCase().contains(entidadeId.trim().toLowerCase())))
                .filter(d -> metodoHttp == null || metodoHttp.isBlank() || "TODOS".equalsIgnoreCase(metodoHttp)
                        || metodoHttp.equalsIgnoreCase(d.getMetodoHttp()))
                .filter(d -> filtroContem(d.getOrigem(), ip))
                .filter(d -> correlationId == null || correlationId.isBlank()
                        || (d.getCorrelationId() != null && d.getCorrelationId().toString().toLowerCase().contains(correlationId.trim().toLowerCase())))
                .filter(d -> termo == null || termo.isBlank() || matchTermoGeral(d, termo.trim().toLowerCase()))
                .toList();
    }

    private boolean filtroContem(String valor, String filtro) {
        if (filtro == null || filtro.isBlank()) return true;
        return valor != null && valor.toLowerCase().contains(filtro.trim().toLowerCase());
    }

    private boolean matchTermoGeral(AuditoriaDTO d, String termo) {
        return (d.getAcao() != null && d.getAcao().toLowerCase().contains(termo))
                || (d.getEntidade() != null && d.getEntidade().toLowerCase().contains(termo))
                || (d.getEndpoint() != null && d.getEndpoint().toLowerCase().contains(termo))
                || (d.getUsuarioEmail() != null && d.getUsuarioEmail().toLowerCase().contains(termo))
                || (d.getOrigem() != null && d.getOrigem().toLowerCase().contains(termo))
                || (d.getDadosNovos() != null && d.getDadosNovos().toString().toLowerCase().contains(termo))
                || (d.getDadosAnteriores() != null && d.getDadosAnteriores().toString().toLowerCase().contains(termo));
    }

    private AuditoriaDTO converterParaDTO(Auditoria a) {
        String email = extrairAtorEmail(a);
        String metodo = inferirMetodoHttp(a.getAcao());
        String endpoint = inferirEndpoint(a);
        return AuditoriaDTO.builder()
                .id(a.getId())
                .usuarioId(a.getUsuario() != null ? a.getUsuario().getId() : null)
                .usuarioNome(a.getUsuario() != null ? a.getUsuario().getNome() : null)
                .usuarioEmail(email)
                .ocorridoEm(a.getOcorridoEm())
                .acao(a.getAcao())
                .metodoHttp(metodo)
                .endpoint(endpoint)
                .entidade(a.getEntidade())
                .entidadeId(a.getEntidadeId())
                .dadosAnteriores(a.getDadosAnteriores())
                .dadosNovos(a.getDadosNovos())
                .origem(a.getOrigem())
                .correlationId(a.getCorrelationId())
                .build();
    }

    private String extrairAtorEmail(Auditoria a) {
        if (a.getUsuario() != null && a.getUsuario().getEmail() != null) {
            return a.getUsuario().getEmail();
        }
        Map<String, Object> novos = a.getDadosNovos();
        if (novos != null) {
            for (String chave : List.of("adminEmail", "executorEmail", "email", "solicitanteEmail", "uploadPorEmail")) {
                Object val = novos.get(chave);
                if (val != null && !String.valueOf(val).isBlank()) {
                    return String.valueOf(val);
                }
            }
        }
        return "sistema@secma.ma.gov.br";
    }

    private String inferirMetodoHttp(String acao) {
        if (acao == null) return "POST";
        String up = acao.toUpperCase();
        if (up.contains("SOFT_DELETE") || up.contains("REMOCAO") || up.contains("DELETE") || up.contains("ARQUIVAMENTO") || up.contains("DESTOMBAMENTO")) {
            return "DELETE";
        }
        if (up.contains("LEITURA") || up.contains("CONSULTA") || up.contains("VISUALIZACAO") || up.contains("EXPORTACAO") || up.contains("GET")) {
            return "GET";
        }
        if (up.contains("ALTERACAO") || up.contains("EDICAO") || up.contains("UPDATE") || up.contains("VALIDACAO") || up.contains("INATIVACAO") || up.contains("SOBREPOSICAO")) {
            return "PUT";
        }
        return "POST";
    }

    private String inferirEndpoint(Auditoria a) {
        String ent = a.getEntidade() != null ? a.getEntidade().toLowerCase() : "sistema";
        String idPart = a.getEntidadeId() != null ? "/" + a.getEntidadeId().toString().substring(0, 8) : "";
        return "/api/v1/" + ent + idPart;
    }
}
