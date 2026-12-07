// arquivo de configuracao da url da api (fica em frontend/src/config/api.js)
// em desenvolvimento o vite faz proxy; na vercel usa o mesmo dominio
export const API_URL = import.meta.env.VITE_API_URL || '';
    