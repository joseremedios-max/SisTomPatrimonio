package br.com.SisTomPatrimonio.SisTomPatrimonio.controllers;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.ConfiguracaoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.ConfiguracaoAdministrativa;
import br.com.SisTomPatrimonio.SisTomPatrimonio.services.ConfiguracaoService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class ConfiguracaoController {

    private final ConfiguracaoService service;

    public ConfiguracaoController(ConfiguracaoService service) {
        this.service = service;
    }

    @GetMapping("/api/v1/configuracoes")
    public List<ConfiguracaoAdministrativa> listar() {
        return service.listarTodas();
    }

    @PutMapping("/api/v1/configuracoes/{chave}")
    public ConfiguracaoAdministrativa salvar(
            @PathVariable String chave,
            @Valid @RequestBody ConfiguracaoDTO dto,
            HttpServletRequest request) {
        String ip = request != null ? request.getRemoteAddr() : "0.0.0.0";
        return service.salvarParametro(chave, dto.getValor(), ip);
    }

    @GetMapping("/api/v1/public/status-sistema")
    public Map<String, Object> statusPublicoSistema() {
        return service.obterStatusPublicoSistema();
    }
}
