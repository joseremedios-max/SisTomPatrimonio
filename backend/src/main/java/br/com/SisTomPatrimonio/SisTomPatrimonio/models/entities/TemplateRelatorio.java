package br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;
import java.util.Map;

@Entity
@Table(name = "template_relatorio")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TemplateRelatorio {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 200)
    private String nome;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "tipo_consulta", nullable = false, length = 80)
    private String tipoConsulta;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "filtros")
    private Map<String, Object> filtros;

    @Builder.Default
    @Column(name = "oficial_admin", nullable = false)
    private Boolean oficialAdmin = true;

    @Column(name = "criado_por_email", length = 255)
    private String criadoPorEmail;

    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;
}

