// pagina de listagem, busca e criacao de cards de estudo (fica em frontend/src/pages/quest/quest.jsx)
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Quest.module.css';
import { API_URL as API } from '../../config/api';

function Quest() {
  const [perguntas, setPerguntas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const navigate = useNavigate();
  const isAdmin = localStorage.getItem('jwt-role') === 'admin';
  // Estados dos filtros (o que o usuário digita)
  const [filtroVestibular, setFiltroVestibular] = useState('');
  const [filtroAno, setFiltroAno] = useState('');
  const [filtroConteudo, setFiltroConteudo] = useState('');
  const [filtroPergunta, setFiltroPergunta] = useState('');
  const [filtroBncc, setFiltroBncc] = useState('');

  // O filtro "ativo" só muda quando o usuário clica em Pesquisar
  const [filtroAtivo, setFiltroAtivo] = useState({
    vestibular: '', ano: '', conteudo: '', pergunta: '', bncc: ''
  });

  // Estados do modal de criação de card de estudo
  const [modalAberto, setModalAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState(null);
  const [sucessoMsg, setSucessoMsg] = useState(null);
  const [novoCard, setNovoCard] = useState({
    nome_conteudo: '',
    nome_vest: '',
    ano_prova: new Date().getFullYear().toString(),
    dificuldade: 'Média',
    enunciado: '',
    comentario: '',
    material_apoio: '',
    bncc: '',
    rel_enem: '',
  });
//puxa dados
  useEffect(() => {
    const fetchTudo = async () => {
      try {
        setLoading(true);
        setErro(null);

        // Tenta buscar a view completa primeiro
        let data = [];
        const respCompleta = await fetch(`${API}/perguntas/completa`);

        if (respCompleta.ok) {
          data = await respCompleta.json();
        } else {
          // Se a view completa falhar, busca as perguntas e faz join manual
          const [respPerguntas, respVestibulares, respConteudos, respRespostas, respInfoads] = await Promise.all([
            fetch(`${API}/perguntas/`),
            fetch(`${API}/vestibulares/`),
            fetch(`${API}/conteudos/`),
            fetch(`${API}/respostas/`),
            fetch(`${API}/infoads/`),
          ]);

          const perguntas = respPerguntas.ok ? await respPerguntas.json() : [];
          const vestibulares = respVestibulares.ok ? await respVestibulares.json() : [];
          const conteudos = respConteudos.ok ? await respConteudos.json() : [];
          const respostas = respRespostas.ok ? await respRespostas.json() : [];
          const infoads = respInfoads.ok ? await respInfoads.json() : [];

          // Combina tudo manualmente
          data = perguntas.map(p => {
            const vest = vestibulares.find(v => v.id_vest === p.id_vest) || {};
            const cont = conteudos.find(c => c.id_conteudo === p.id_conteudo) || {};
            const resp = respostas.find(r => r.id_pergunta === p.id_pergunta) || {};
            const info = infoads.find(i => i.id_pergunta === p.id_pergunta) || {};

            return {
              ...p,
              nome_vest: vest.nome_vest || null,
              ano_prova: vest.ano_prova || null,
              nome_conteudo: cont.nome_conteudo || null,
              comentario: resp.comentario || null,
              material_apoio: resp.material_apoio || resp.texto || null,
              bncc: info.bncc || null,
            };
          });
        }

        setPerguntas(data);
      } catch (error) {
        console.error("Erro de conexão:", error);
        setErro("Não foi possível conectar ao servidor. Verifique se o backend está rodando.");
      } finally {
        setLoading(false);
      }
    };

    fetchTudo();
  }, []);

  // aplica o filtro quando o usuario clica em pesquisar
  const handlePesquisar = () => {
    setFiltroAtivo({
      vestibular: filtroVestibular,
      ano: filtroAno,
      conteudo: filtroConteudo,
      pergunta: filtroPergunta,
      bncc: filtroBncc,
    });
  };

  // limpa todos os campos de busca e mostra todas as questoes de novo
  const handleLimpar = () => {
    setFiltroVestibular('');
    setFiltroAno('');
    setFiltroConteudo('');
    setFiltroPergunta('');
    setFiltroBncc('');
    setFiltroAtivo({ vestibular: '', ano: '', conteudo: '', pergunta: '', bncc: '' });
  };

  // Lógica de filtragem usando o filtroAtivo (funciona + de um filtro por)
  const perguntasFiltradas = perguntas.filter((p) => {
    const mv = !filtroAtivo.vestibular || (p.nome_vest?.toLowerCase().includes(filtroAtivo.vestibular.toLowerCase()));
    const ma = !filtroAtivo.ano || (p.ano_prova?.toString().includes(filtroAtivo.ano));
    const mc = !filtroAtivo.conteudo || (p.nome_conteudo?.toLowerCase().includes(filtroAtivo.conteudo.toLowerCase()));
    const mp = !filtroAtivo.pergunta || (p.enunciado?.toLowerCase().includes(filtroAtivo.pergunta.toLowerCase()));
    const mb = !filtroAtivo.bncc || (p.bncc?.toLowerCase().includes(filtroAtivo.bncc.toLowerCase()));
    return mv && ma && mc && mp && mb;
  });

  const handleVerQuestao = (id) => {
    navigate(`/quest/${id}`);
  };

  const conteudosSugeridos = [...new Set(perguntas.map(p => p.nome_conteudo).filter(Boolean))];
  const vestibularesSugeridos = [...new Set(perguntas.map(p => p.nome_vest).filter(Boolean))];

  const handleAbrirModal = () => {
    setErroForm(null);
    setSucessoMsg(null);
    setModalAberto(true);
  };

  const handleFecharModal = () => {
    if (salvando) return;
    setModalAberto(false);
    setErroForm(null);
  };

  const handleCampoChange = (campo, valor) => {
    setNovoCard((prev) => ({ ...prev, [campo]: valor }));
  };

  // envia os dados do novo card para a api salvar no supabase (so admin)
  const handleCriarCard = async (e) => {
    e.preventDefault();
    setErroForm(null);
    setSalvando(true);
//confirma que quem está tentando criar o card é um admin 
    try {
      const token = localStorage.getItem('jwt-token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const resp = await fetch(`${API}/perguntas/completa`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...novoCard,
          ano_prova: parseInt(novoCard.ano_prova, 10),
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        const detalhe = data.erro ? `: ${data.erro}` : '';
        setErroForm((data.mensagem || data.message || 'Erro ao salvar o card de estudo.') + detalhe);
        return;
      }

      setPerguntas((prev) => [data, ...prev]);
      setNovoCard({
        nome_conteudo: '',
        nome_vest: '',
        ano_prova: new Date().getFullYear().toString(),
        dificuldade: 'Média',
        enunciado: '',
        comentario: '',
        material_apoio: '',
        bncc: '',
        rel_enem: '',
      });
      setModalAberto(false);
      setSucessoMsg('Card de estudo adicionado e salvo na Supabase com sucesso!');
      setTimeout(() => setSucessoMsg(null), 5000);
    } catch (error) {
      console.error('Erro ao criar card:', error);
      setErroForm('Não foi possível conectar ao servidor para salvar o card.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className={styles.questContainer}>
      <h1 className={styles.questTitulo}>Nossas Questões</h1>


// Parte de pesquisa dos filtros


      {/* Sistema de Pesquisa / Filtros */}
      <div className={styles.filtrosWrapper}>
        <div className={styles.filtrosContainer}>
          <input
            type="text"
            placeholder="Vestibular (ex: ENEM)"
            value={filtroVestibular}
            onChange={(e) => setFiltroVestibular(e.target.value)}
            className={styles.inputFiltro}
            onKeyDown={(e) => e.key === 'Enter' && handlePesquisar()}
          />
          <input
            type="text"
            placeholder="Ano (ex: 2024)"
            value={filtroAno}
            onChange={(e) => setFiltroAno(e.target.value)}
            className={styles.inputFiltro}
            onKeyDown={(e) => e.key === 'Enter' && handlePesquisar()}
          />
          <input
            type="text"
            placeholder="Conteúdo (ex: Realismo)"
            value={filtroConteudo}
            onChange={(e) => setFiltroConteudo(e.target.value)}
            className={styles.inputFiltro}
            onKeyDown={(e) => e.key === 'Enter' && handlePesquisar()}
          />
          <input
            type="text"
            placeholder="Palavra na pergunta"
            value={filtroPergunta}
            onChange={(e) => setFiltroPergunta(e.target.value)}
            className={styles.inputFiltro}
            onKeyDown={(e) => e.key === 'Enter' && handlePesquisar()}
          />
          <input
            type="text"
            placeholder="Código BNCC"
            value={filtroBncc}
            onChange={(e) => setFiltroBncc(e.target.value)}
            className={styles.inputFiltro}
            onKeyDown={(e) => e.key === 'Enter' && handlePesquisar()}
          />
        </div>


/*Botoes de pesquisa, limpar e adicionar novo card*/


        <div className={styles.filtrosBotoes}>
          <button className={styles.btnPesquisar} onClick={handlePesquisar}>
            Pesquisar
          </button>
          <button className={styles.btnLimpar} onClick={handleLimpar}>
            ✕ Limpar
          </button>
          {isAdmin && (
            <button className={styles.btnNovoCard} onClick={handleAbrirModal}>
              + Novo Card de Estudo
            </button>
          )}
        </div>
      </div>

      {sucessoMsg && <p className={styles.sucessoText}>{sucessoMsg}</p>}
      {erro && <p className={styles.erroText}>{erro}</p>}


/*Carregando questões botão*/


      {loading ? (
        <p className={styles.loadingText}>⏳ Carregando questões...</p>
      ) : (
        <>
          <p className={styles.resultadosInfo}>
            {perguntasFiltradas.length} questão(ões) encontrada(s)
          </p>
          <div className={styles.cardsGrid}>
            {perguntasFiltradas.length > 0 ? (
              perguntasFiltradas.map((questao) => (
                <div key={questao.id_pergunta} className={styles.cardQuestao}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.conteudoTitulo}>{questao.nome_conteudo || "CONTEÚDO"}</h3>
                  </div>
                  <div className={styles.cardBody}>
                    <p className={styles.perguntaPreview}>
                      '{questao.enunciado ? questao.enunciado.substring(0, 60) + '...' : 'Prévia da questão...'}
                    </p>


            /*Ver questão*/


                    <button
                      className={styles.btnVerQuestao}
                      onClick={() => handleVerQuestao(questao.id_pergunta)}
                    >
                      Ver questão
                    </button>
                  </div>
                  <div className={styles.cardFooter}>
                    <span>{questao.nome_vest || 'vestibular'}</span>
                    <span>{questao.ano_prova || 'ano da prova'}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className={styles.noResults}></p>
            )}
          </div>
        </>
      )}


      /*Novo card*/


      {modalAberto && (
        <div className={styles.modalOverlay} onClick={handleFecharModal}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Adicionar Novo Card de Estudo</h2>
              <button
                type="button"
                className={styles.btnFecharModal}
                onClick={handleFecharModal}
                disabled={salvando}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>


          /*Dentro de adicionar card*/


            <form onSubmit={handleCriarCard} className={styles.formCard}>
              <div className={styles.formRow}>
                <label className={styles.formLabel}>
                  Conteúdo / Matéria *
                  <input
                    type="text"
                    list="lista-conteudos"
                    placeholder="Ex: Realismo..."
                    value={novoCard.nome_conteudo}
                    onChange={(e) => handleCampoChange('nome_conteudo', e.target.value)}
                    required
                    className={styles.formInput}
                  />
                  <datalist id="lista-conteudos">
                    {conteudosSugeridos.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </label>

                <label className={styles.formLabel}>
                  Dificuldade *
                  <select
                    value={novoCard.dificuldade}
                    onChange={(e) => handleCampoChange('dificuldade', e.target.value)}
                    required
                    className={styles.formInput}
                  >
                    <option value="Fácil">Fácil</option>
                    <option value="Média">Média</option>
                    <option value="Difícil">Difícil</option>
                  </select>
                </label>
              </div>

              <div className={styles.formRow}>
                <label className={styles.formLabel}>
                  Vestibular *
                  <input
                    type="text"
                    list="lista-vestibulares"
                    maxLength={10}
                    placeholder="Ex: ENEM, FUVEST..."
                    value={novoCard.nome_vest}
                    onChange={(e) => handleCampoChange('nome_vest', e.target.value)}
                    required
                    className={styles.formInput}
                  />
                  <datalist id="lista-vestibulares">
                    {vestibularesSugeridos.map((v) => (
                      <option key={v} value={v} />
                    ))}
                  </datalist>
                </label>

                <label className={styles.formLabel}>
                  Ano da Prova *
                  <input
                    type="number"
                    min="1900"
                    max="2100"
                    placeholder="Ex: 2024"
                    value={novoCard.ano_prova}
                    onChange={(e) => handleCampoChange('ano_prova', e.target.value)}
                    required
                    className={styles.formInput}
                  />
                </label>
              </div>

              <label className={styles.formLabel}>
                Pergunta / Enunciado (Frente do Card) *
                <textarea
                  rows={3}
                  placeholder="Digite o enunciado da questão ou pergunta de estudo..."
                  value={novoCard.enunciado}
                  onChange={(e) => handleCampoChange('enunciado', e.target.value)}
                  required
                  className={styles.formTextarea}
                />
              </label>

              <label className={styles.formLabel}>
                Resposta / Comentário do Especialista (Verso do Card) *
                <textarea
                  rows={3}
                  placeholder="Digite a resposta ou explicação detalhada..."
                  value={novoCard.comentario}
                  onChange={(e) => handleCampoChange('comentario', e.target.value)}
                  required
                  className={styles.formTextarea}
                />
              </label>

              <label className={styles.formLabel}>
                Material de Apoio (Opcional)
                <textarea
                  rows={2}
                  placeholder="Links, dicas extras ou resumo complementar..."
                  value={novoCard.material_apoio}
                  onChange={(e) => handleCampoChange('material_apoio', e.target.value)}
                  className={styles.formTextarea}
                />
              </label>

              <div className={styles.formRow}>
                <label className={styles.formLabel}>
                  Código BNCC *
                  <input
                    type="text"
                    maxLength={10}
                    required
                    placeholder="Ex: EM13LP01"
                    value={novoCard.bncc}
                    onChange={(e) => handleCampoChange('bncc', e.target.value)}
                    className={styles.formInput}
                  />
                </label>

                <label className={styles.formLabel}>
                  Relação ENEM (Opcional)
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="Ex: 5"
                    value={novoCard.rel_enem}
                    onChange={(e) => handleCampoChange('rel_enem', e.target.value)}
                    className={styles.formInput}
                  />
                </label>
              </div>

              {erroForm && <p className={styles.erroText}>{erroForm}</p>}

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.btnLimpar}
                  onClick={handleFecharModal}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={styles.btnNovoCard}
                  disabled={salvando}
                >
                  {salvando ? 'Salvando...' : 'Salvar Card'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Quest;

