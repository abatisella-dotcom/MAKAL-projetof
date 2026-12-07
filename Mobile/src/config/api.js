// configuracao da url da api em producao na vercel (fica em mobile/src/config/api.js)
export const API_URL = 'https://makal-projetof.vercel.app';

// faz chamadas para a api com tempo limite e tratamento de erro de rede
export async function apiFetch(endpoint, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const msg =
        (data && (data.mensagem || data.message || data.erro)) ||
        `Erro HTTP ${response.status}`;
      throw new Error(msg);
    }

    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Tempo limite excedido ao conectar com o servidor.');
    }
    if (error.message && error.message.includes('Failed to fetch')) {
      throw new Error('Falha de conexão com a API em produção.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
