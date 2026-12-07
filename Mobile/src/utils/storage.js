// guarda e apaga dados da sessao (token, usuario e role) no navegador ou memoria
const memoryStore = {};

export function getStorageItem(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // fallback para memoria no celular
  }
  return memoryStore[key] || null;
}

export function setStorageItem(key, value) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // ignora erro de localstorage
  }
  memoryStore[key] = value;
}

export function removeStorageItem(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignora erro de localstorage
  }
  delete memoryStore[key];
}
