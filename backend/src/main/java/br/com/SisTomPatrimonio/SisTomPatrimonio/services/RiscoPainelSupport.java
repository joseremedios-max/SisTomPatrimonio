package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.RiscoDTOs;
import br.com.SisTomPatrimonio.SisTomPatrimonio.exceptions.RegraNegocioRunTime;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.BemCultural;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.RelatoInconsistencia;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Vistoria;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

final class RiscoPainelSupport {

    private static final List<String> NIVEIS_VALIDOS = List.of("BAIXO", "MEDIO", "ALTO", "CRITICO");

    private RiscoPainelSupport() {
    }

    static RiscoDTOs.OcorrenciaRiscoDTO construirOcorrenciaBem(
            BemCultural bem,
            Map<String, Object> dados,
            boolean arquivado) {
        Object alertaManual = dados.get("alertaManualAdmin");
        Object nivelObj = dados.get("nivelRisco");
        String nivel = normalizarNivel(nivelObj != null ? String.valueOf(nivelObj) : "CRITICO");
        String statusTriagem = dados.get("statusTriagemRisco") != null
                ? String.valueOf(dados.get("statusTriagemRisco"))
                : (arquivado ? "ARQUIVADO" : "ABERTO");
        String criadoEmStr = dados.get("alertaRiscoCriadoEm") != null
                ? String.valueOf(dados.get("alertaRiscoCriadoEm"))
                : (bem.getCriadoEm() != null ? bem.getCriadoEm().toString() : OffsetDateTime.now().toString());

        return RiscoDTOs.OcorrenciaRiscoDTO.builder()
                .id("BEM-" + bem.getId())
                .referenciaId(bem.getId())
                .origem(Boolean.TRUE.equals(alertaManual) ? "ALERTA_EXECUTIVO_ADMIN" : "VISTORIA_CAMPO")
                .protocolo(String.valueOf(dados.getOrDefault("protocoloAlertaRisco", "RISCO-" + bem.getCodigo())))
                .bemId(bem.getId())
                .bemCodigo(bem.getCodigo())
                .bemNome(bem.getNome())
                .natureza(bem.getNatureza() != null ? bem.getNatureza().name() : null)
                .nivelRisco(nivel)
                .situacaoConservacao(String.valueOf(dados.getOrDefault("situacaoConservacao", "PRECARIEDADE_ESTRUTURAL")))
                .statusTriagem(statusTriagem)
                .titulo(String.valueOf(dados.getOrDefault("origemAlertaExterno", "Classificação de Risco do Acervo")))
                .descricao(String.valueOf(dados.getOrDefault("descricaoAlertaRisco", "Indicador de risco ativo no acervo estadual.")))
                .patologias(List.of())
                .criadoEm(criadoEmStr)
                .diasEmAberto(calcularDiasEmAberto(criadoEmStr))
                .responsavelPerfil(Boolean.TRUE.equals(alertaManual) ? "ADMIN" : "TECNICO")
                .justificativaIntervencao(dados.get("justificativaRisco") != null ? String.valueOf(dados.get("justificativaRisco")) : null)
                .build();
    }

    static RiscoDTOs.OcorrenciaRiscoDTO construirOcorrenciaVistoria(
            Vistoria v,
            Map<String, Object> patMap,
            boolean arquivado) {
        List<String> patologiasLista = new ArrayList<>();
        if (patMap != null) {
            patMap.forEach((k, val) -> {
                if (Boolean.TRUE.equals(val) && !"alertaRiscoArquivado".equals(k)) {
                    patologiasLista.add(k);
                }
            });
        }

        String statusTriagem = patMap != null && patMap.get("statusTriagemRisco") != null
                ? String.valueOf(patMap.get("statusTriagemRisco"))
                : (arquivado ? "ARQUIVADO" : "ABERTO");
        String criadoEmStr = v.getRealizadaEm() != null
                ? v.getRealizadaEm().toString()
                : (v.getCriadoEm() != null ? v.getCriadoEm().toString() : OffsetDateTime.now().toString());

        return RiscoDTOs.OcorrenciaRiscoDTO.builder()
                .id("VIST-" + v.getId())
                .referenciaId(v.getId())
                .origem("VISTORIA_CAMPO")
                .protocolo(v.getCodigo())
                .bemId(v.getBem().getId())
                .bemCodigo(v.getBem().getCodigo())
                .bemNome(v.getBem().getNome())
                .natureza(v.getBem().getNatureza() != null ? v.getBem().getNatureza().name() : null)
                .nivelRisco(normalizarNivel(v.getNivelRisco()))
                .situacaoConservacao(v.getSituacaoConservacao() != null ? v.getSituacaoConservacao() : "REGULAR")
                .statusTriagem(statusTriagem)
                .titulo("Matriz de Patologias — Vistoria " + v.getCodigo())
                .descricao(v.getResumo() != null ? v.getResumo() : "Vistoria técnica sincronizada do campo.")
                .patologias(patologiasLista)
                .criadoEm(criadoEmStr)
                .diasEmAberto(calcularDiasEmAberto(criadoEmStr))
                .responsavelPerfil(v.getResponsavel() != null && v.getResponsavel().getPerfil() != null
                        ? v.getResponsavel().getPerfil().name()
                        : "CONSULTOR")
                .justificativaIntervencao(patMap != null && patMap.get("justificativaRisco") != null
                        ? String.valueOf(patMap.get("justificativaRisco"))
                        : null)
                .build();
    }

    static RiscoDTOs.OcorrenciaRiscoDTO construirOcorrenciaOuvidoria(RelatoInconsistencia r) {
        String criadoEmStr = r.getCriadoEm() != null ? r.getCriadoEm().toString() : OffsetDateTime.now().toString();
        return RiscoDTOs.OcorrenciaRiscoDTO.builder()
                .id("OUV-" + r.getId())
                .referenciaId(r.getId())
                .origem("OUVIDORIA_CIDADA")
                .protocolo("OUV-" + r.getId().toString().substring(0, 8).toUpperCase())
                .bemId(r.getBem().getId())
                .bemCodigo(r.getBem().getCodigo())
                .bemNome(r.getBem().getNome())
                .natureza(r.getBem().getNatureza() != null ? r.getBem().getNatureza().name() : null)
                .nivelRisco("ALTO")
                .situacaoConservacao("DENUNCIA_CIDADAO")
                .statusTriagem(r.getStatus() != null ? r.getStatus().toUpperCase() : "ABERTO")
                .titulo("Denúncia Ouvidoria Cidadã (" + r.getContato() + ")")
                .descricao(r.getDescricao())
                .patologias(List.of("Relato Público"))
                .criadoEm(criadoEmStr)
                .diasEmAberto(calcularDiasEmAberto(criadoEmStr))
                .responsavelPerfil("OUVIDORIA")
                .build();
    }

    static String normalizarNivel(String nivel) {
        String n = nivel != null ? nivel.trim().toUpperCase() : "MEDIO";
        if (!NIVEIS_VALIDOS.contains(n)) {
            throw new RegraNegocioRunTime("Nível de risco inválido. Utilize: BAIXO, MEDIO, ALTO ou CRITICO.");
        }
        return n;
    }

    static int prioridadeNivel(String nivel) {
        return switch (nivel != null ? nivel.toUpperCase() : "") {
            case "CRITICO" -> 4;
            case "ALTO" -> 3;
            case "MEDIO" -> 2;
            default -> 1;
        };
    }

    static long calcularDiasEmAberto(String isoDate) {
        try {
            OffsetDateTime data = OffsetDateTime.parse(isoDate);
            return Math.max(0, Duration.between(data, OffsetDateTime.now()).toDays());
        } catch (Exception ignored) {
            return 0;
        }
    }

    static boolean isUsuarioAdmin() {
        return "ADMIN".equals(obterPerfilAtual());
    }

    static String obterPerfilAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getAuthorities() == null || auth.getAuthorities().isEmpty()) {
            return "ADMIN";
        }
        for (GrantedAuthority authority : auth.getAuthorities()) {
            String role = authority.getAuthority().replace("ROLE_", "");
            if (!role.isBlank()) return role;
        }
        return "LEITOR";
    }

    static String obterEmailAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !auth.getName().isBlank()) {
            return auth.getName();
        }
        return "sala.situacao@secma.ma.gov.br";
    }
}

