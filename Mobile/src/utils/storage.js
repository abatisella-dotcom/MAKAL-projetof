// Arquivo utilitário para guardar, ler e apagar dados da sessão do usuário
// (como o token de login, o nome do usuário e se ele é admin ou aluno).
// Funciona tanto no navegador (usando localStorage) quanto na memória do celular.

// Objeto simples usado como "plano B" (armazenamento temporário na memória RAM)
// caso o localStorage não esteja disponível (como no celular nativo).
const memoryStore = {};

// Busca um valor salvo usando a chave (ex: 'makal_jwt_token')
export function getStorageItem(key) {
  try {
    // Verifica se está rodando no navegador e se o localStorage existe
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Se der erro ao acessar o localStorage, usa o fallback na memória abaixo
  }
  // Retorna o valor guardado na memória ou null se não existir
  return memoryStore[key] || null;
}

// Salva um valor associado a uma chave (ex: salvar o token após o login)
export function setStorageItem(key, value) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignora erro caso esteja no celular onde não existe localStorage
  }
  // Sempre guarda também na memória para garantir que funcione em qualquer plataforma
  memoryStore[key] = value;
}

// Apaga um valor salvo (usado quando o usuário clica em "Sair" / logout)
export function removeStorageItem(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignora erro caso o localStorage não esteja disponível
  }
  // Remove também da memória do aplicativo
  delete memoryStore[key];
}
