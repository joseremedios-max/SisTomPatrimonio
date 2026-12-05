package br.com.SisTomPatrimonio.SisTomPatrimonio.services;

import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.BemCulturalPublicoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DocumentoPublicoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.dtos.DossiePublicoDTO;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.EventoBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Protecao;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.entities.Salvaguarda;
import br.com.SisTomPatrimonio.SisTomPatrimonio.models.enums.NaturezaBem;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.EventoBemRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.ProtecaoRepository;
import br.com.SisTomPatrimonio.SisTomPatrimonio.repositories.SalvaguardaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DossiePublicoService {

    private static final Set<String> FASES_PROTECAO_PUBLICAS = Set.of("PROVISORIO", "HOMOLOGADO");

    private final BemCulturalService bemCulturalService;
    private final ProtecaoRepository protecaoRepository;
    private final EventoBemRepository eventoBemRepository;
    private final DocumentoService documentoService;
    private final SalvaguardaRepository salvaguardaRepository;

    @Transactional(readOnly = true)
    public DossiePublicoDTO obterDossiePublico(String codigoOuId) {
        BemCulturalPublicoDTO bem = bemCulturalService.buscarPublico(codigoOuId);
        UUID bemId = bem.getId();

        List<DossiePublicoDTO.ProtecaoPublicaDTO> protecoes = protecaoRepository.findByBemId(bemId).stream()
                .filter(p -> !Boolean.FALSE.equals(p.getVigente()))
                .filter(p -> p.getFase() != null && FASES_PROTECAO_PUBLICAS.contains(p.getFase().toUpperCase()))
                .map(this::toProtecaoPublica)
                .toList();

        List<DossiePublicoDTO.EventoHistoricoPublicoDTO> eventos = eventoBemRepository.findByBemCulturalId(bemId).stream()
                .filter(e -> !Boolean.FALSE.equals(e.getPublico()))
                .sorted(Comparator.comparing(
                        (EventoBem e) -> e.getAnoInicio() != null ? (int) e.getAnoInicio()
                                : (e.getDataInicio() != null ? e.getDataInicio().getYear() : 9999)))
                .map(this::toEventoPublico)
                .toList();

        List<DocumentoPublicoDTO> documentos = documentoService.listarPublicosPorBem(bemId);

        List<DossiePublicoDTO.SalvaguardaPublicaDTO> salvaguardas = bem.getNatureza() == NaturezaBem.IMATERIAL
                ? salvaguardaRepository.findByBemCulturalId(bemId).stream()
                        .map(this::toSalvaguardaPublica)
                        .toList()
                : List.of();

        return DossiePublicoDTO.builder()
                .bem(bem)
                .protecoes(protecoes)
                .eventos(eventos)
                .documentos(documentos)
                .salvaguardas(salvaguardas)
                .build();
    }

    private DossiePublicoDTO.ProtecaoPublicaDTO toProtecaoPublica(Protecao p) {
        return DossiePublicoDTO.ProtecaoPublicaDTO.builder()
                .id(p.getId())
                .numeroProcesso(p.getNumeroProcesso())
                .esfera(p.getEsfera())
                .tipoProtecao(p.getTipoProtecao())
                .fase(p.getFase())
                .atoNormativo(p.getAtoNormativo())
                .livroTombo(p.getLivroTombo())
                .numeroInscricao(p.getNumeroInscricao())
                .folha(p.getFolha())
                .dataAbertura(p.getDataAbertura())
                .dataDecisao(p.getDataDecisao())
                .observacao(p.getObservacao())
                .build();
    }

    private DossiePublicoDTO.EventoHistoricoPublicoDTO toEventoPublico(EventoBem e) {
        return DossiePublicoDTO.EventoHistoricoPublicoDTO.builder()
                .id(e.getId())
                .tipo(e.getTipo() != null ? e.getTipo().name() : null)
                .titulo(e.getTitulo())
                .descricao(e.getDescricao())
                .anoInicio(e.getAnoInicio())
                .anoFim(e.getAnoFim())
                .dataInicio(e.getDataInicio())
                .dataFim(e.getDataFim())
                .organizacaoNome(e.getOrganizacao() != null ? e.getOrganizacao().getSigla() : null)
                .build();
    }

    private DossiePublicoDTO.SalvaguardaPublicaDTO toSalvaguardaPublica(Salvaguarda s) {
        return DossiePublicoDTO.SalvaguardaPublicaDTO.builder()
                .id(s.getId())
                .titulo(s.getTitulo())
                .versao(s.getVersao())
                .status(s.getStatus() != null ? s.getStatus().name() : null)
                .vigenciaInicio(s.getVigenciaInicio())
                .vigenciaFim(s.getVigenciaFim())
                .objetivo(s.getObjetivo())
                .build();
    }
}

