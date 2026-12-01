package br.com.SisTomPatrimonio.SisTomPatrimonio.dtos;

import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.FaseProcessoJudicial;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProcessoJudicialDTO {

    private UUID id;

    @NotBlank(message = "O número do processo no padrão CNJ é obrigatório")
    @Size(max = 100, message = "O número do processo não pode ultrapassar 100 caracteres")
    private String numeroProcesso;

    @NotBlank(message = "O tribunal é obrigatório")
    @Size(max = 150, message = "O tribunal não pode ultrapassar 150 caracteres")
    private String tribunal;

    @Size(max = 150, message = "A vara/comarca não pode ultrapassar 150 caracteres")
    private String varaComarca;

    @Size(max = 100, message = "O tipo de ação não pode ultrapassar 100 caracteres")
    private String tipoAcao;

    @NotNull(message = "A fase do processo judicial é obrigatória")
    private FaseProcessoJudicial fase;

    private LocalDate dataDistribuicao;

    private String assunto;

    private BigDecimal valorCausa;

    @Builder.Default
    private Boolean segredoJustica = false;

    @Builder.Default
    private String classificacao = "INTERNA";

    @Builder.Default
    private Integer quantidadeMovimentacoes = 0;

    @Builder.Default
    private Integer quantidadeBensVinculados = 0;

    @Builder.Default
    private Integer quantidadeDocumentosSha256 = 0;

    @Builder.Default
    private Boolean podeRemoverComoRascunho = true;

    @Builder.Default
    private Boolean solicitacaoExclusaoAdmin = false;

    public ProcessoJudicialDTO(
            UUID id,
            String numeroProcesso,
            String tribunal,
            String varaComarca,
            FaseProcessoJudicial fase,
            LocalDate dataDistribuicao,
            String assunto) {
        this.id = id;
        this.numeroProcesso = numeroProcesso;
        this.tribunal = tribunal;
        this.varaComarca = varaComarca;
        this.fase = fase;
        this.dataDistribuicao = dataDistribuicao;
        this.assunto = assunto;
        this.segredoJustica = false;
        this.classificacao = "INTERNA";
        this.quantidadeMovimentacoes = 0;
        this.quantidadeBensVinculados = 0;
        this.quantidadeDocumentosSha256 = 0;
        this.podeRemoverComoRascunho = true;
        this.solicitacaoExclusaoAdmin = false;
    }
}
