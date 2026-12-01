package br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "auditoria")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Auditoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(name = "ocorrido_em", nullable = false, updatable = false)
    private OffsetDateTime ocorridoEm;

    @Column(nullable = false, updatable = false)
    private String acao;

    @Column(nullable = false, updatable = false)
    private String entidade;

    @Column(name = "entidade_id", updatable = false)
    private UUID entidadeId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "dados_anteriores", updatable = false)
    private Map<String, Object> dadosAnteriores;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "dados_novos", updatable = false)
    private Map<String, Object> dadosNovos;

    @Column(updatable = false)
    private String origem;

    @Column(name = "correlation_id", updatable = false)
    private UUID correlationId;

    /**
     * Regra de Ouro (Append-Only): impede tecnicamente qualquer UPDATE ou DELETE na Trilha de Auditoria.
     */
    @PreUpdate
    protected void bloquearAtualizacao() {
        throw new UnsupportedOperationException(
                "Violação de Integridade Forense: A Trilha de Auditoria é estritamente Append-Only e não permite edição.");
    }

    @PreRemove
    protected void bloquearRemocao() {
        throw new UnsupportedOperationException(
                "Violação de Integridade Forense: A Trilha de Auditoria é estritamente Append-Only e não permite exclusão.");
    }
}
