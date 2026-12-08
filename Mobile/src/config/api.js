// Arquivo de configuração da API (comunicação com o servidor/backend).
// Fica em: mobile/src/config/api.js

// Endereço base do nosso backend hospedado na Vercel (produção).
export const API_URL = 'https://makal-projetof.vercel.app';

// Função auxiliar para fazer requisições (pedidos) para a API.
// Ela recebe:
// - endpoint: o caminho da rota (ex: '/login' ou '/perguntas/completa')
// - options: configurações do pedido (ex: método POST, DELETE, cabeçalhos, dados enviados)
// - timeoutMs: tempo máximo de espera em milissegundos (12000 ms = 12 segundos)
export async function apiFetch(endpoint, options = {}, timeoutMs = 12000) {
  // AbortController serve para cancelar a chamada se a internet estiver lenta demais
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Faz o pedido HTTP juntando a URL base + o endpoint (ex: https://.../login)
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      signal: controller.signal, // Liga o cancelamento automático por tempo limite
      headers: {
        // Avisa o servidor que estamos enviando e esperando dados no formato JSON
        'Content-Type': 'application/json',
        ...(options.headers || {}), // Mantém outros cabeçalhos extras (como o token JWT)
      },
    });

    // Tenta transformar a resposta do servidor em objeto JavaScript (JSON).
    // Se não vier JSON válido, retorna null em vez de travar o app.
    const data = await response.json().catch(() => null);

    // Se o servidor respondeu com erro (ex: status 400, 401, 404, 500)
    if (!response.ok) {
      // Pega a mensagem de erro que veio do backend ou monta uma mensagem padrão
      const msg =
        (data && (data.mensagem || data.message || data.erro)) ||
        `Erro HTTP ${response.status}`;
      throw new Error(msg);
    }

    // Se deu tudo certo, devolve os dados prontos para a tela usar
    return data;
  } catch (error) {
    // Se caiu aqui porque passou dos 12 segundos, mostra um aviso amigável
    if (error.name === 'AbortError') {
      throw new Error('Tempo limite excedido ao conectar com o servidor.');
    }
    // Se não conseguiu nem alcançar o servidor (sem internet ou URL fora do ar)
    if (
      error.message &&
      (error.message.includes('Failed to fetch') || error.message.includes('Network request failed'))
    ) {
      throw new Error('Falha de conexão com a API em produção.');
    }
    // Repassa qualquer outro erro para a tela tratar
    throw error;
  } finally {
    // O "finally" sempre roda no final (dando certo ou errado) para limpar o cronômetro
    clearTimeout(timer);
  }
}
