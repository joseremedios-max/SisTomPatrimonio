package br.com.SisTomPatrimonio.SisTomPatrimonio.repositories;

import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.TemplateRelatorio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TemplateRelatorioRepository extends JpaRepository<TemplateRelatorio, String> {
    List<TemplateRelatorio> findAllByOrderByAtualizadoEmDesc();
}

