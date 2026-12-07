// Componente principal do aplicativo Expo (fica em: mobile/App.js).
// Ele funciona como o "gerente" do app: controla quem está logado e qual tela aparece.
import React, { useState, useEffect } from 'react';
// Componentes visuais básicos do React Native:
// - SafeAreaView: protege o conteúdo para não ficar atrás do notch/barra do celular
// - View: funciona como uma "caixa" (igual à <div> na web) para organizar elementos
// - Text: obrigatório para mostrar qualquer texto na tela
// - TouchableOpacity: cria botões clicáveis que ficam levemente transparentes ao toque
// - StyleSheet: cria os estilos visuais (cores, tamanhos, margens)
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
// StatusBar controla a cor dos ícones do topo do celular (hora, bateria, wi-fi)
import { StatusBar } from 'expo-status-bar';

// Importa as 4 telas que fazem parte do aplicativo
import LoginScreen from './src/screens/LoginScreen';
import QuestListScreen from './src/screens/QuestListScreen';
import QuestDetailScreen from './src/screens/QuestDetailScreen';
import QuestFormScreen from './src/screens/QuestFormScreen';

// Funções para ler e apagar os dados salvos da sessão (login)
import { getStorageItem, removeStorageItem } from './src/utils/storage';

export default function App() {
  // Estados (memória da tela) usando useState:
  // token: guarda a "chave" JWT de autenticação (se for null, o usuário não está logado)
  const [token, setToken] = useState(null);
  // username: nome do usuário logado
  const [username, setUsername] = useState('');
  // role: tipo de usuário ('admin' pode criar e excluir; 'aluno' só visualiza)
  const [role, setRole] = useState('aluno');
  // screen: controla qual tela está visível agora ('home', 'list', 'detail' ou 'form')
  const [screen, setScreen] = useState('list');
  // selectedQuest: guarda os dados da questão que o usuário clicou para ver os detalhes
  const [selectedQuest, setSelectedQuest] = useState(null);
  // listKey: um número contador usado para forçar a lista de questões a recarregar quando criamos ou apagamos algo
  const [listKey, setListKey] = useState(0);

  // useEffect com lista vazia [] roda UMA vez só assim que o aplicativo abre.
  // Aqui ele verifica se já existe um login salvo para não pedir senha toda hora.
  useEffect(() => {
    const savedToken = getStorageItem('makal_jwt_token');
    const savedUser = getStorageItem('makal_username');
    const savedRole = getStorageItem('makal_role');
    if (savedToken) {
      setToken(savedToken);
      setUsername(savedUser || 'Usuário');
      setRole(savedRole || 'aluno');
    }
  }, []);

  // Função chamada pela tela de Login quando o usuário acerta usuário e senha
  const handleLoginSuccess = (user, jwt, userRole) => {
    setUsername(user);
    setToken(jwt);
    setRole(userRole || 'aluno');
    setScreen('list'); // Leva direto para a lista de questões
  };

  // Função chamada quando o usuário clica no botão "Sair"
  const handleLogout = () => {
    // Limpa os dados salvos e reseta os estados para voltar à tela de Login
    removeStorageItem('makal_jwt_token');
    removeStorageItem('makal_username');
    removeStorageItem('makal_role');
    setToken(null);
    setUsername('');
    setRole('aluno');
    setSelectedQuest(null);
    setScreen('list');
  };

  // Desenha a tela inicial ("Home") com a mensagem de boas-vindas igual à do site
  const renderHome = () => (
    <View style={styles.homeContainer}>
      <Text style={styles.heroTitle}>
        Estude com Inteligência.{'\n'}Passe com Confiança.
      </Text>
      <Text style={styles.heroSubtitle}>
        Transformando questões reais de vestibulares em aprendizado ativo com flashcards dinâmicos, organizados por matéria e nível de dificuldade.
      </Text>
      <TouchableOpacity
        style={styles.heroBtn}
        onPress={() => setScreen('list')}
      >
        <Text style={styles.heroBtnText}>Explorar Questões</Text>
      </TouchableOpacity>
    </View>
  );

  // Decide o que mostrar na tela principal
  const renderContent = () => {
    // Se não tiver token, o usuário ainda não fez login -> mostra a LoginScreen
    if (!token) {
      return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }

    // Se já está logado, mostra a barra superior (menu) + a tela escolhida abaixo
    return (
      <View style={styles.appShell}>
        {/* Barra superior arredondada com o nome do app e botões de navegação */}
        <View style={styles.topbarWrapper}>
          <View style={styles.topbar}>
            {/* Clicar na logo leva para a Home */}
            <TouchableOpacity onPress={() => setScreen('home')}>
              <Text style={styles.brand}>MAKAL QUEST</Text>
            </TouchableOpacity>

            <View style={styles.menu}>
              {/* Botão Home (fica destacado se screen === 'home') */}
              <TouchableOpacity
                style={[styles.menuBtn, screen === 'home' && styles.menuBtnActive]}
                onPress={() => setScreen('home')}
              >
                <Text style={[styles.menuText, screen === 'home' && styles.menuTextActive]}>
                  Home
                </Text>
              </TouchableOpacity>

              {/* Botão Questões (fica destacado nas telas de lista, detalhe ou formulário) */}
              <TouchableOpacity
                style={[
                  styles.menuBtn,
                  (screen === 'list' || screen === 'detail' || screen === 'form') && styles.menuBtnActive,
                ]}
                onPress={() => {
                  setSelectedQuest(null);
                  setScreen('list');
                }}
              >
                <Text
                  style={[
                    styles.menuText,
                    (screen === 'list' || screen === 'detail' || screen === 'form') && styles.menuTextActive,
                  ]}
                >
                  Questões
                </Text>
              </TouchableOpacity>

              {/* Botão Sair (faz logout) */}
              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutText}>Sair</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Troca o conteúdo abaixo do menu de acordo com o valor de "screen" */}
        {screen === 'home' ? (
          renderHome()
        ) : screen === 'detail' && selectedQuest ? (
          // Tela com o enunciado completo e resposta da questão clicada
          <QuestDetailScreen
            quest={selectedQuest}
            role={role}
            token={token}
            onBack={() => {
              setSelectedQuest(null);
              setScreen('list');
            }}
            onDeleted={() => {
              // Após excluir uma questão, volta para a lista e força recarregar (listKey + 1)
              setSelectedQuest(null);
              setListKey((k) => k + 1);
              setScreen('list');
            }}
          />
        ) : screen === 'form' ? (
          // Tela de formulário para o admin cadastrar um novo card de estudo
          <QuestFormScreen
            token={token}
            onCancel={() => setScreen('list')}
            onSaved={() => {
              // Após salvar, volta para a lista e força recarregar para aparecer o novo card
              setSelectedQuest(null);
              setListKey((k) => k + 1);
              setScreen('list');
            }}
          />
        ) : (
          // Tela padrão quando logado: lista de todas as questões
          <QuestListScreen
            key={listKey}
            username={username}
            role={role}
            onSelectQuest={(quest) => {
              setSelectedQuest(quest);
              setScreen('detail');
            }}
            onNewQuest={() => {
              setSelectedQuest(null);
              setScreen('form');
            }}
          />
        )}
      </View>
    );
  };

  return (
    // SafeAreaView garante que nada fique cortado nas bordas da tela do celular
    <SafeAreaView style={styles.safeArea}>
      {/* StatusBar dark deixa os ícones do relógio e bateria escuros no fundo branco */}
      <StatusBar style="dark" />
      {renderContent()}
    </SafeAreaView>
  );
}

// Estilos visuais deste arquivo (usando Flexbox e cores do tema Makal)
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  appShell: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  topbarWrapper: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: '#ffffff',
  },
  topbar: {
    backgroundColor: '#ffffff',
    borderRadius: 40,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  brand: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#64b6ac',
  },
  menu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  menuBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  menuBtnActive: {
    backgroundColor: '#64b6ac',
  },
  menuText: {
    color: '#5d737e',
    fontSize: 13,
    fontWeight: '600',
  },
  menuTextActive: {
    color: '#ffffff',
  },
  logoutBtn: {
    backgroundColor: '#64b6ac',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  homeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#ffffff',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#64b6ac',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 18,
  },
  heroSubtitle: {
    fontSize: 15,
    color: '#5d737e',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  heroBtn: {
    backgroundColor: '#00826e',
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 10,
  },
  heroBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
