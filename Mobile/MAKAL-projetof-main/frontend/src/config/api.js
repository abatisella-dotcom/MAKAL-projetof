// Em desenvolvimento local, o Vite faz proxy das rotas para http://localhost:3050.
// Em produção na Vercel, frontend e backend compartilham a mesma origem (string vazia '').
// Caso queira apontar para outra URL de API, defina VITE_API_URL no .env do frontend.
export const API_URL = import.meta.env.VITE_API_URL || '';
