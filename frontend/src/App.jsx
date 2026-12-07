// componente principal da aplicacao web (fica em frontend/src/app.jsx)
import React, { useState, useEffect } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home/Home';
import Sobre from './pages/sobre/Sobre';
import Quest from './pages/Quest/Quest';
import Questao from './pages/Quest/Questao';
import Equipe from './pages/Equipe/Equipe';
import './App.css';

// controla se o usuario esta logado e mostra o menu + rotas das paginas
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // ao abrir o site, verifica se ja existe um token salvo no navegador
  useEffect(() => {
    const token = localStorage.getItem('jwt-token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  // marca o usuario como logado depois que o login da certo
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  // limpa os dados salvos no navegador e volta para a tela de login
  const handleLogout = () => {
    localStorage.removeItem('jwt-token');
    localStorage.removeItem('jwt-username');
    localStorage.removeItem('jwt-role');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-shell">
      <div className="bkg">
        <header className="topbar">
          <NavLink to="/" className="brand">MAKAL QUEST</NavLink>
          <nav className="menu">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/quest">Questões</NavLink>
            <NavLink to="/sobre">Sobre</NavLink>
            <NavLink to="/equipe">Nossa Equipe</NavLink>
            <button onClick={handleLogout} className="logout-btn">Sair</button>
          </nav>
        </header>

        <main className="content">
          <Routes>
            <Route path="/sobre" element={<Sobre />} />
            <Route path="/" element={<Home />} />
            <Route path="/quest" element={<Quest />} />
            <Route path="/quest/:id" element={<Questao />} />
            <Route path="/equipe" element={<Equipe />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>


      </div>
      <footer className="footer">
        <p>&copy; MAKALGROUP. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}

export default App;