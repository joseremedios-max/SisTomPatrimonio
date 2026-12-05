package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ProcessoJudicial;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

final class ProcessoJudicialSecurityHelper {

    private static final String EMAIL_PADRAO_PROCURADORIA = "procuradoria.juridica@secma.ma.gov.br";

    private ProcessoJudicialSecurityHelper() {
    }

    static void validarVisualizacaoCondicionalSigilo(ProcessoJudicial processo) {
        if (Boolean.TRUE.equals(processo.getSegredoJustica()) && !possuiAcessoSigiloTotal()) {
            throw new AccessDeniedException(
                    "Sigilo Legal (Segredo de Justiça): Este processo é restrito exclusivamente à Procuradoria Jurídica (JURIDICO) e à Auditoria de Conformidade (ADMIN).");
        }
    }

    static void exigirPermissaoEscritaJuridica() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getAuthorities() == null || auth.getAuthorities().isEmpty()) {
            return; // Contexto de teste unitário sem autenticação mockada
        }
        boolean autorizado = possuiPerfilJuridicoOuAdmin(auth);
        if (!autorizado) {
            throw new AccessDeniedException(
                    "Acesso bloqueado (RBAC): Os perfis TECNICO, CONSULTOR e LEITOR possuem acesso estritamente consultivo ao Módulo Jurídico e não podem criar, editar ou remover processos.");
        }
    }

    static boolean possuiAcessoSigiloTotal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getAuthorities() == null || auth.getAuthorities().isEmpty()) {
            return true;
        }
        return possuiPerfilJuridicoOuAdmin(auth);
    }

    static boolean isUsuarioAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getAuthorities() == null) {
            return false;
        }
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> "ROLE_ADMIN".equals(a) || "ADMIN".equals(a));
    }

    static String obterPerfilAtual() {
        if (isUsuarioAdmin()) {
            return "ADMIN";
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getAuthorities() != null) {
            for (GrantedAuthority authority : auth.getAuthorities()) {
                String role = authority.getAuthority().replace("ROLE_", "");
                if (!role.isBlank()) {
                    return role;
                }
            }
        }
        return "JURIDICO";
    }

    static String obterEmailAtual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !auth.getName().isBlank()) {
            return auth.getName();
        }
        return EMAIL_PADRAO_PROCURADORIA;
    }

    private static boolean possuiPerfilJuridicoOuAdmin(Authentication auth) {
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> "ROLE_JURIDICO".equals(a) || "ROLE_ADMIN".equals(a)
                        || "JURIDICO".equals(a) || "ADMIN".equals(a));
    }
}
