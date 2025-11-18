# Regras de Desenvolvimento - Sistema de Gestão de Loja (Dyad)

## 1. Visão Geral do Projeto
Este é um Sistema de Gestão de Loja (ERP/PDV) desenvolvido com React e TypeScript. O sistema foca em UX moderna, performance e funcionalidades de "Nível Enterprise".

## 2. Stack Tecnológica
- **Frontend:** React 19 (Hooks, Functional Components).
- **Linguagem:** TypeScript (Tipagem estrita, interfaces em `types.ts`).
- **Estilização:** Tailwind CSS.
  - Suporte obrigatório a **Dark Mode** (`dark:` classes).
  - Cores principais: `Zinc` (neutros) e `Indigo` (primária).
- **IA:** Google Gemini API (`@google/genai`).
- **Ícones:** SVG Inline (Heroicons style).
- **Gráficos:** Recharts.
- **PDF:** jspdf + html2canvas.

## 3. Diretrizes de Código (Quality)
- **Estrutura:**
  - Componentes visuais em `/components`.
  - Lógica de estado e banco de dados simulado em `/hooks/useStoreData.ts`.
  - Definições de tipos globais em `/types.ts`.
- **Feedback Visual:** NUNCA use `alert()`. Use componentes de UI (Toasts, Modais) para feedback.
- **Responsividade:** Todo o layout deve ser responsivo (Mobile/Tablet/Desktop).
- **Estoque:** Ações que afetam o estoque devem ser atômicas dentro do hook de dados.

## 4. Regras do Google GenAI SDK
**Importante:** Este projeto usa a versão mais recente do SDK `@google/genai`.
- **Correto:** `import { GoogleGenAI } from "@google/genai";`
- **Inicialização:** `const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });`
- **Modelos:**
  - Texto rápido: `gemini-2.5-flash`
  - Raciocínio complexo: `gemini-3-pro-preview`
- **Proibido:** Não usar `GoogleGenerativeAI` (SDK antigo).

## 5. Regras de Negócio Específicas
### Crediário e Pagamentos
- **Venda no Crediário:** Exige vínculo com um `Customer`. Gera parcelas (`Installments`) com status `Pending`.
- **Baixa de Pagamento (Flexível):** O sistema não exige pagamento exato da parcela.
  - O valor recebido deve abater automaticamente as parcelas ordenadas por vencimento (FIFO - First In, First Out).
  - Suporte a pagamentos parciais (atualiza `amountPaid` da parcela).

### PDV (Ponto de Venda)
- Deve abater o estoque imediatamente após a confirmação da venda (`addOrder`).
- O carrinho deve validar o estoque disponível antes de incrementar quantidade.

### Configurações
- Dados da empresa (Logo, CNPJ, Endereço) devem ser persistidos e aparecer nos Recibos PDF.

## 6. Padrões de UI
- **Botões:** Grandes e clicáveis (touch-friendly no PDV).
- **Inputs:** Devem ter `focus:ring` para acessibilidade.
- **Modais:** Devem fechar ao clicar fora ou no botão cancelar.
