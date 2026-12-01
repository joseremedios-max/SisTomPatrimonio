package br.com.SisTomPatrimonio.SisTomPatrimonio.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record MovimentacaoJudicialDTO(
        UUID id,
        @NotNull LocalDate dataMovimentacao,
        @NotBlank String descricao,
        String observacao,
        String nomeDocumento,
        String sha256) {

    public MovimentacaoJudicialDTO(
            UUID id,
            LocalDate dataMovimentacao,
            String descricao,
            String observacao) {
        this(id, dataMovimentacao, descricao, observacao, null, null);
    }
}
