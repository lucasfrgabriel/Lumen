package com.pucminas.ti.lumen.config;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.pucminas.ti.lumen.domain.Financeiro.CategoriaCusto;
import com.pucminas.ti.lumen.repository.CategoriasCustoRepository;

@Configuration
public class DataInitializer {

    @Autowired
    private CategoriasCustoRepository categoriasCustoRepository;

    @Bean
    public CommandLineRunner initDatabase() {
        return args -> {
            System.out.println("=== DataInitializer EXECUTADO ===");
            System.out.println("Total de categorias existentes: " + categoriasCustoRepository.count());
            
            // Verificar se já existem categorias
            if (categoriasCustoRepository.count() == 0) {
                System.out.println("Inicializando categorias de custo...");
                
                List<CategoriaCusto> categorias = Arrays.asList(
                    createCategoria("Mão de Obra", "Custos relacionados a funcionários e prestadores de serviços"),
                    createCategoria("Materiais", "Custos com materiais de construção e insumos"),
                    createCategoria("Equipamentos", "Aluguel e manutenção de equipamentos e maquinário"),
                    createCategoria("Transporte", "Custos com transporte de materiais e equipamentos"),
                    createCategoria("Alimentação", "Alimentação para equipe de trabalho"),
                    createCategoria("Segurança", "EPIs e equipamentos de segurança"),
                    createCategoria("Ferramentas", "Ferramentas e utensílios de trabalho"),
                    createCategoria("Energia", "Custos com energia elétrica"),
                    createCategoria("Água", "Custos com abastecimento de água"),
                    createCategoria("Administrativo", "Despesas administrativas e documentação"),
                    createCategoria("Impostos", "Impostos e taxas legais"),
                    createCategoria("Outros", "Outros custos não categorizados")
                );
                
                categoriasCustoRepository.saveAll(categorias);
                System.out.println("Categorias de custo inicializadas com sucesso!");
            } else {
                System.out.println("Categorias de custo já existem no banco de dados.");
            }
        };
    }
    
    private CategoriaCusto createCategoria(String nome, String descricao) {
        CategoriaCusto categoria = new CategoriaCusto();
        categoria.setNome(nome);
        categoria.setDescricao(descricao);
        return categoria;
    }
}
