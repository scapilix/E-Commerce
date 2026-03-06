# Product Requirements Document (PRD) - Projeto Antigravity

## 1. Visão Geral do Produto
O **Antigravity** é uma plataforma de e-commerce de alta performance projetada para substituir o sistema de gestão baseado em Excel (`Excel Loja VF 04.03.xlsm`). O foco é transformar processos manuais e macros complexas em um fluxo de trabalho automatizado, escalável e centrado no usuário.

* **Stack Tecnológica:** Next.js (Frontend), Supabase (Backend/DB/Auth), Vercel (Hosting/Edge), GitHub (CI/CD).
* **Objetivo Principal:** Eliminar a dependência de planilhas e garantir estoque em tempo real com checkout fluido.

---

## 2. Mapeamento de Legado (Excel vs. Sistema Novo)

| Função no Excel | Implementação no Antigravity | Componente Técnico |
| :--- | :--- | :--- |
| Planilha de Cadastro | Tabela Relacional de Produtos | Supabase Database |
| Grades/Variações (Tamanho/Cor) | Tabela `product_variants` | Supabase Database |
| Macros de Entrada/Saída | Webhooks e Serverless Functions | Vercel Functions |
| Registro de Clientes | Gestão de Usuários e Perfis | Supabase Auth |
| Histórico de Vendas | Painel de Pedidos (OMS) | Dashboard Admin |

---

## 3. Arquitetura de Dados (Database Schema)

O banco de dados PostgreSQL no Supabase deve seguir esta estrutura inicial para suportar os dados vindos do Excel:

### 3.1 Tabela `products`
* `id`: uuid (PK)
* `sku`: text (Campo "Referência" do Excel) - *Indexado*
* `name`: text
* `description`: text
* `category`: text
* `price`: numeric
* `created_at`: timestamp with time zone

### 3.2 Tabela `product_variants`
* `id`: uuid (PK)
* `product_id`: uuid (FK)
* `attribute_name`: text (ex: 'Tamanho')
* `attribute_value`: text (ex: 'G')
* `stock_quantity`: int (Saldo atualizado em tempo real)

### 3.3 Tabela `orders`
* `id`: uuid (PK)
* `customer_id`: uuid (FK)
* `status`: text (pending, paid, shipped, cancelled)
* `total_amount`: numeric
* `payment_method`: text

---

## 4. Requisitos Funcionais (RF)

### RF01 - Migração e Sincronização
- O sistema deve permitir o upload de CSVs baseados no Excel `Loja VF` para carga inicial.
- **Validação:** Não permitir SKUs duplicados durante a importação.

### RF02 - Motor de Estoque (Substituição de Macros)
- Cada venda finalizada deve disparar uma `RPC` (Remote Procedure Call) no Supabase para decrementar o estoque da variante específica.
- Impedir a adição ao carrinho de itens com `stock_quantity <= 0`.

### RF03 - Checkout Integrado
- Integração com API de pagamento (Stripe/Pix) com retorno automático de status para o banco de dados.
- Cálculo de frete dinâmico via API (Correios/Loggi).

### RF04 - Área do Cliente
- Login via E-mail/Senha ou Social (Supabase Auth).
- Histórico de pedidos recuperado diretamente da tabela `orders`.

---

## 5. Requisitos Não Funcionais (RNF)

- **Performance:** O site deve atingir pontuação > 90 no Google PageSpeed Insights (via Vercel Edge Caching).
- **Segurança:** Todas as tabelas sensíveis devem ter **RLS (Row Level Security)** ativado no Supabase.
- **Escalabilidade:** O banco de dados deve suportar o crescimento do catálogo sem perda de performance em queries de busca.

---

## 6. Roadmap de Implementação

1.  **Fase 1 (Setup):** Configuração do repositório GitHub e projeto Supabase.
2.  **Fase 2 (Dados):** Criação do Schema SQL e importação dos dados do Excel de 04.03.
3.  **Fase 3 (Frontend):** Desenvolvimento da vitrine e filtros de busca em Next.js.
4.  **Fase 4 (Checkout):** Integração do fluxo de pagamento e regras de estoque.
5.  **Fase 5 (Deploy):** Deploy final na Vercel e desligamento do uso do Excel.

---

**Documento gerado para a Equipe de Desenvolvimento Antigravity.**