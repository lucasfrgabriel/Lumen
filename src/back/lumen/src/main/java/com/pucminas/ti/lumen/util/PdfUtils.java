package com.pucminas.ti.lumen.util;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Component;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.Image;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.pucminas.ti.lumen.dto.financeiro.RelatorioFinanceiroDTO;

@Component
public class PdfUtils {

    // Fontes modernas e elegantes
    private static final Font TITLE_FONT = new Font(Font.HELVETICA, 24, Font.BOLD);
    private static final Font SUBTITLE_FONT = new Font(Font.HELVETICA, 16, Font.BOLD);
    private static final Font HEADER_FONT = new Font(Font.HELVETICA, 12, Font.BOLD);
    private static final Font NORMAL_FONT = new Font(Font.HELVETICA, 10, Font.NORMAL);
    private static final Font SMALL_FONT = new Font(Font.HELVETICA, 8, Font.NORMAL);
    private static final Font BOLD_FONT = new Font(Font.HELVETICA, 10, Font.BOLD);
    private static final Font VALUE_FONT = new Font(Font.HELVETICA, 14, Font.BOLD);
    
    // Paleta de cores moderna e vibrante
    private static final Color PRIMARY_COLOR = new Color(59, 130, 246); // Azul moderno
    private static final Color SUCCESS_COLOR = new Color(34, 197, 94); // Verde vibrante
    private static final Color WARNING_COLOR = new Color(251, 146, 60); // Laranja
    private static final Color DANGER_COLOR = new Color(239, 68, 68); // Vermelho
    private static final Color DARK_TEXT = new Color(30, 41, 59); // Texto escuro
    private static final Color LIGHT_GRAY = new Color(241, 245, 249); // Cinza claro
    private static final Color MEDIUM_GRAY = new Color(203, 213, 225); // Cinza médio
    private static final Color HEADER_BG = new Color(51, 65, 85); // Azul escuro para cabeçalhos
    private static final Color WHITE = new Color(255, 255, 255);

    /**
     * Gera PDF do relatório financeiro com layout moderno e bonito
     */
    public byte[] gerarRelatorioFinanceiroPDF(RelatorioFinanceiroDTO relatorio) throws DocumentException, IOException {
        Document document = new Document(PageSize.A4, 40, 40, 50, 50);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        
        try {
            PdfWriter.getInstance(document, baos);
            document.open();

            // Cabeçalho com design moderno
            adicionarCabecalho(document, relatorio);
            
            // Cards de resumo executivo
            adicionarResumoExecutivo(document, relatorio);
            
            // Tabela comparativa estilizada
            adicionarTabelaComparativa(document, relatorio);
            
            // Gráfico, se possível
            try {
                adicionarGrafico(document, relatorio);
            } catch (Exception e) {
                System.err.println("Erro ao gerar gráfico: " + e.getMessage());
            }
            
            // Rodapé elegante
            adicionarRodape(document);

        } finally {
            document.close();
        }

        return baos.toByteArray();
    }

    private void adicionarCabecalho(Document document, RelatorioFinanceiroDTO relatorio) throws DocumentException {
        // Banner de cabeçalho com fundo colorido
        PdfPTable headerTable = new PdfPTable(1);
        headerTable.setWidthPercentage(100);
        headerTable.setSpacingAfter(25);
        
        PdfPCell headerCell = new PdfPCell();
        headerCell.setBackgroundColor(PRIMARY_COLOR);
        headerCell.setBorder(Rectangle.NO_BORDER);
        headerCell.setPadding(20);
        
        // Título
        Font titleFont = new Font(Font.HELVETICA, 24, Font.BOLD);
        titleFont.setColor(WHITE);
        Paragraph titulo = new Paragraph("RELATÓRIO FINANCEIRO", titleFont);
        titulo.setAlignment(Element.ALIGN_CENTER);
        headerCell.addElement(titulo);
        
        // Subtítulo com nome da obra
        Font subtitleFont = new Font(Font.HELVETICA, 14, Font.NORMAL);
        subtitleFont.setColor(WHITE);
        Paragraph subtitulo = new Paragraph(relatorio.getObraNome(), subtitleFont);
        subtitulo.setAlignment(Element.ALIGN_CENTER);
        subtitulo.setSpacingBefore(8);
        headerCell.addElement(subtitulo);
        
        headerTable.addCell(headerCell);
        document.add(headerTable);
        
        // Data de geração
        Font dateFont = new Font(Font.HELVETICA, 9, Font.ITALIC);
        dateFont.setColor(MEDIUM_GRAY);
        Paragraph dataGeracao = new Paragraph("Gerado em: " + DateUtils.formatDateTime(LocalDateTime.now()), dateFont);
        dataGeracao.setAlignment(Element.ALIGN_RIGHT);
        dataGeracao.setSpacingAfter(20);
        document.add(dataGeracao);
    }

    private void adicionarResumoExecutivo(Document document, RelatorioFinanceiroDTO relatorio) throws DocumentException {
        // Título da seção
        Font sectionTitleFont = new Font(Font.HELVETICA, 16, Font.BOLD);
        sectionTitleFont.setColor(DARK_TEXT);
        Paragraph titulo = new Paragraph("Resumo Executivo", sectionTitleFont);
        titulo.setSpacingAfter(15);
        document.add(titulo);

        // Criar grid de cards 2x2
        PdfPTable cardsTable = new PdfPTable(2);
        cardsTable.setWidthPercentage(100);
        cardsTable.setSpacingAfter(25);
        cardsTable.setSpacingBefore(5);
        
        // Card 1: Total Orçado
        cardsTable.addCell(criarCard("Total Orçado", 
            CurrencyUtils.formatBRL(relatorio.getTotalOrcado()), 
            PRIMARY_COLOR, 
            new Color(219, 234, 254))); // Azul claro
        
        // Card 2: Total Realizado
        cardsTable.addCell(criarCard("Total Realizado", 
            CurrencyUtils.formatBRL(relatorio.getTotalRealizado()), 
            new Color(147, 51, 234), // Roxo
            new Color(237, 233, 254))); // Roxo claro
        
        // Card 3: Saldo
        BigDecimal saldoGeral = relatorio.getTotalOrcado().subtract(relatorio.getTotalRealizado());
        Color saldoColor = saldoGeral.compareTo(BigDecimal.ZERO) >= 0 ? SUCCESS_COLOR : DANGER_COLOR;
        Color saldoBgColor = saldoGeral.compareTo(BigDecimal.ZERO) >= 0 ? 
            new Color(220, 252, 231) : new Color(254, 226, 226); // Verde ou vermelho claro
        
        cardsTable.addCell(criarCard(
            saldoGeral.compareTo(BigDecimal.ZERO) >= 0 ? "Saldo Disponível" : "Valor Estourado", 
            CurrencyUtils.formatBRL(saldoGeral.abs()), 
            saldoColor, 
            saldoBgColor));
        
        // Card 4: Percentual Gasto
        BigDecimal percentual = relatorio.getPercentualGasto();
        Color percentualColor = percentual.compareTo(BigDecimal.valueOf(100)) > 0 ? DANGER_COLOR :
                                percentual.compareTo(BigDecimal.valueOf(80)) > 0 ? WARNING_COLOR : SUCCESS_COLOR;
        Color percentualBgColor = percentual.compareTo(BigDecimal.valueOf(100)) > 0 ? new Color(254, 226, 226) :
                                  percentual.compareTo(BigDecimal.valueOf(80)) > 0 ? new Color(254, 243, 199) : 
                                  new Color(220, 252, 231);
        
        cardsTable.addCell(criarCard("Percentual Gasto", 
            CurrencyUtils.formatPercentage(percentual), 
            percentualColor, 
            percentualBgColor));
        
        document.add(cardsTable);
    }

    private PdfPCell criarCard(String label, String value, Color accentColor, Color bgColor) {
        PdfPCell card = new PdfPCell();
        card.setBackgroundColor(bgColor);
        card.setBorder(Rectangle.BOX);
        card.setBorderColor(accentColor);
        card.setBorderWidth(2);
        card.setPadding(15);
        card.setMinimumHeight(80);
        
        // Label
        Font labelFont = new Font(Font.HELVETICA, 10, Font.NORMAL);
        labelFont.setColor(new Color(100, 116, 139)); // Cinza médio
        Paragraph labelPara = new Paragraph(label, labelFont);
        labelPara.setSpacingAfter(5);
        card.addElement(labelPara);
        
        // Value
        Font valueFont = new Font(Font.HELVETICA, 18, Font.BOLD);
        valueFont.setColor(accentColor);
        Paragraph valuePara = new Paragraph(value, valueFont);
        card.addElement(valuePara);
        
        return card;
    }

    private void adicionarTabelaComparativa(Document document, RelatorioFinanceiroDTO relatorio) throws DocumentException {
        // Título da seção
        Font sectionTitleFont = new Font(Font.HELVETICA, 16, Font.BOLD);
        sectionTitleFont.setColor(DARK_TEXT);
        Paragraph titulo = new Paragraph("Comparativo por Categoria", sectionTitleFont);
        titulo.setSpacingAfter(15);
        document.add(titulo);

        // Criar tabela estilizada
        PdfPTable table = new PdfPTable(6);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{3.5f, 2f, 2f, 2f, 1.5f, 1.5f});
        table.setSpacingAfter(25);

        // Cabeçalhos com estilo moderno
        addStyledTableHeader(table, "Categoria");
        addStyledTableHeader(table, "Orçado");
        addStyledTableHeader(table, "Realizado");
        addStyledTableHeader(table, "Saldo");
        addStyledTableHeader(table, "%");
        addStyledTableHeader(table, "Status");

        // Linhas de dados com cores alternadas
        boolean alternate = false;
        for (RelatorioFinanceiroDTO.ComparativoCategoriaDTO categoria : relatorio.getCategorias()) {
            Color rowBg = alternate ? LIGHT_GRAY : WHITE;
            
            // Categoria
            table.addCell(createStyledCell(categoria.getCategoriaNome(), NORMAL_FONT, rowBg, Element.ALIGN_LEFT));
            
            // Orçado
            table.addCell(createStyledCell(CurrencyUtils.formatBRL(categoria.getOrcado()), NORMAL_FONT, rowBg, Element.ALIGN_RIGHT));
            
            // Realizado
            table.addCell(createStyledCell(CurrencyUtils.formatBRL(categoria.getRealizado()), BOLD_FONT, rowBg, Element.ALIGN_RIGHT));
            
            // Saldo
            BigDecimal saldo = categoria.getSaldo();
            Font saldoFont = new Font(Font.HELVETICA, 10, Font.BOLD);
            saldoFont.setColor(saldo.compareTo(BigDecimal.ZERO) >= 0 ? SUCCESS_COLOR : DANGER_COLOR);
            table.addCell(createStyledCell(CurrencyUtils.formatBRL(saldo), saldoFont, rowBg, Element.ALIGN_RIGHT));
            
            // Percentual
            BigDecimal percentual = BigDecimal.ZERO;
            if (categoria.getOrcado().compareTo(BigDecimal.ZERO) > 0) {
                percentual = categoria.getRealizado()
                    .multiply(BigDecimal.valueOf(100))
                    .divide(categoria.getOrcado(), 1, RoundingMode.HALF_UP);
            }
            
            Font percentualFont = new Font(Font.HELVETICA, 10, Font.NORMAL);
            Color percentualColor = percentual.compareTo(BigDecimal.valueOf(100)) > 0 ? DANGER_COLOR :
                                   percentual.compareTo(BigDecimal.valueOf(80)) > 0 ? WARNING_COLOR : SUCCESS_COLOR;
            percentualFont.setColor(percentualColor);
            table.addCell(createStyledCell(CurrencyUtils.formatPercentage(percentual), percentualFont, rowBg, Element.ALIGN_CENTER));
            
            // Status badge
            String statusText;
            Color statusColor;
            Color statusBg;
            
            if (percentual.compareTo(BigDecimal.valueOf(100)) > 0) {
                statusText = "Estourado";
                statusColor = DANGER_COLOR;
                statusBg = new Color(254, 226, 226);
            } else if (percentual.compareTo(BigDecimal.valueOf(80)) > 0) {
                statusText = "Atenção";
                statusColor = WARNING_COLOR;
                statusBg = new Color(254, 243, 199);
            } else {
                statusText = "Normal";
                statusColor = SUCCESS_COLOR;
                statusBg = new Color(220, 252, 231);
            }
            
            PdfPCell statusCell = new PdfPCell();
            statusCell.setBackgroundColor(statusBg);
            statusCell.setBorder(Rectangle.NO_BORDER);
            statusCell.setPadding(8);
            statusCell.setHorizontalAlignment(Element.ALIGN_CENTER);
            statusCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            
            Font statusFont = new Font(Font.HELVETICA, 8, Font.BOLD);
            statusFont.setColor(statusColor);
            Phrase statusPhrase = new Phrase(statusText, statusFont);
            statusCell.setPhrase(statusPhrase);
            
            table.addCell(statusCell);
            
            alternate = !alternate;
        }

        document.add(table);
    }

    private void addStyledTableHeader(PdfPTable table, String headerText) {
        PdfPCell header = new PdfPCell();
        header.setBackgroundColor(HEADER_BG);
        header.setBorder(Rectangle.NO_BORDER);
        header.setPadding(12);
        header.setHorizontalAlignment(Element.ALIGN_CENTER);
        header.setVerticalAlignment(Element.ALIGN_MIDDLE);
        
        Font headerFont = new Font(Font.HELVETICA, 11, Font.BOLD);
        headerFont.setColor(WHITE);
        Phrase phrase = new Phrase(headerText, headerFont);
        header.setPhrase(phrase);
        
        table.addCell(header);
    }

    private PdfPCell createStyledCell(String text, Font font, Color bgColor, int alignment) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(bgColor);
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPadding(10);
        cell.setHorizontalAlignment(alignment);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        return cell;
    }

    private void adicionarGrafico(Document document, RelatorioFinanceiroDTO relatorio) throws DocumentException, IOException, InterruptedException {
        // Título da seção
        Font sectionTitleFont = new Font(Font.HELVETICA, 16, Font.BOLD);
        sectionTitleFont.setColor(DARK_TEXT);
        Paragraph titulo = new Paragraph("Gráfico Comparativo", sectionTitleFont);
        titulo.setSpacingAfter(15);
        document.add(titulo);

        // Gerar URL do quickchart com cores modernas
        String chartUrl = gerarUrlGraficoQuickChart(relatorio);
        
        // Baixar imagem do gráfico
        byte[] imageBytes = baixarImagemGrafico(chartUrl);
        
        if (imageBytes != null && imageBytes.length > 0) {
            try {
                Image image = Image.getInstance(imageBytes);
                image.scaleToFit(500, 350);
                image.setAlignment(Element.ALIGN_CENTER);
                
                // Adicionar borda ao gráfico
                PdfPTable imageTable = new PdfPTable(1);
                imageTable.setWidthPercentage(100);
                imageTable.setSpacingAfter(20);
                
                PdfPCell imageCell = new PdfPCell();
                imageCell.setBorder(Rectangle.BOX);
                imageCell.setBorderColor(MEDIUM_GRAY);
                imageCell.setBorderWidth(1);
                imageCell.setPadding(15);
                imageCell.setBackgroundColor(WHITE);
                imageCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                imageCell.addElement(image);
                
                imageTable.addCell(imageCell);
                document.add(imageTable);
            } catch (Exception e) {
                Paragraph erro = new Paragraph("Gráfico não disponível", NORMAL_FONT);
                erro.setAlignment(Element.ALIGN_CENTER);
                document.add(erro);
            }
        }
    }

    private String gerarUrlGraficoQuickChart(RelatorioFinanceiroDTO relatorio) {
        StringBuilder labels = new StringBuilder();
        StringBuilder orcadoData = new StringBuilder();
        StringBuilder realizadoData = new StringBuilder();

        List<RelatorioFinanceiroDTO.ComparativoCategoriaDTO> categorias = relatorio.getCategorias();
        for (int i = 0; i < categorias.size(); i++) {
            RelatorioFinanceiroDTO.ComparativoCategoriaDTO categoria = categorias.get(i);
            
            if (i > 0) {
                labels.append(",");
                orcadoData.append(",");
                realizadoData.append(",");
            }
            
            labels.append("'").append(categoria.getCategoriaNome()).append("'");
            orcadoData.append(categoria.getOrcado());
            realizadoData.append(categoria.getRealizado());
        }

        // Configuração do gráfico com cores modernas
        String chartConfig = String.format(
            "{" +
            "\"type\":\"bar\"," +
            "\"data\":{" +
                "\"labels\":[%s]," +
                "\"datasets\":[" +
                    "{\"label\":\"Orçado\",\"data\":[%s],\"backgroundColor\":\"rgba(59,130,246,0.8)\",\"borderColor\":\"rgba(59,130,246,1)\",\"borderWidth\":2}," +
                    "{\"label\":\"Realizado\",\"data\":[%s],\"backgroundColor\":\"rgba(147,51,234,0.8)\",\"borderColor\":\"rgba(147,51,234,1)\",\"borderWidth\":2}" +
                "]" +
            "}," +
            "\"options\":{" +
                "\"title\":{\"display\":true,\"text\":\"Orçado vs Realizado\",\"fontSize\":16,\"fontColor\":\"#1e293b\"}," +
                "\"legend\":{\"display\":true,\"position\":\"top\"}," +
                "\"scales\":{" +
                    "\"yAxes\":[{\"ticks\":{\"beginAtZero\":true,\"fontColor\":\"#64748b\"},\"gridLines\":{\"color\":\"#e2e8f0\"}}]," +
                    "\"xAxes\":[{\"ticks\":{\"fontColor\":\"#64748b\"},\"gridLines\":{\"display\":false}}]" +
                "}" +
            "}" +
            "}",
            labels.toString(), orcadoData.toString(), realizadoData.toString()
        );

        return "https://quickchart.io/chart?c=" + java.net.URLEncoder.encode(chartConfig, java.nio.charset.StandardCharsets.UTF_8);
    }

    private byte[] baixarImagemGrafico(String url) throws IOException, InterruptedException {
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .build();

        HttpResponse<byte[]> response = client.send(request, HttpResponse.BodyHandlers.ofByteArray());
        
        if (response.statusCode() == 200) {
            return response.body();
        }
        
        return null;
    }

    private void adicionarRodape(Document document) throws DocumentException {
        // Linha separadora
        PdfPTable line = new PdfPTable(1);
        line.setWidthPercentage(100);
        line.setSpacingBefore(20);
        line.setSpacingAfter(10);
        
        PdfPCell lineCell = new PdfPCell();
        lineCell.setBorder(Rectangle.TOP);
        lineCell.setBorderColor(MEDIUM_GRAY);
        lineCell.setBorderWidth(1);
        lineCell.setFixedHeight(1);
        line.addCell(lineCell);
        
        document.add(line);
        
        // Texto do rodapé
        Font footerFont = new Font(Font.HELVETICA, 9, Font.ITALIC);
        footerFont.setColor(new Color(100, 116, 139));
        Paragraph rodape = new Paragraph("Relatório gerado automaticamente pelo Sistema Lúmen", footerFont);
        rodape.setAlignment(Element.ALIGN_CENTER);
        document.add(rodape);
    }
}