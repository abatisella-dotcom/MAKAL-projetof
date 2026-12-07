// componente principal do aplicativo expo (fica em mobile/app.js)
import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import LoginScreen from './src/screens/LoginScreen';
import QuestListScreen from './src/screens/QuestListScreen';
import QuestDetailScreen from './src/screens/QuestDetailScreen';
import QuestFormScreen from './src/screens/QuestFormScreen';
import { getStorageItem, removeStorageItem } from './src/utils/storage';

// controla qual tela esta aberta (login, home, questoes, detalhes ou formulario)
export default function App() {
  const [token, setToken] = useState(null);
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('aluno');
  const [screen, setScreen] = useState('list');
  const [selectedQuest, setSelectedQuest] = useState(null);
  const [listKey, setListKey] = useState(0);

  // carrega a sessao salva ao abrir o app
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

  const handleLoginSuccess = (user, jwt, userRole) => {
    setUsername(user);
    setToken(jwt);
    setRole(userRole || 'aluno');
    setScreen('list');
  };

  const handleLogout = () => {
    removeStorageItem('makal_jwt_token');
    removeStorageItem('makal_username');
    removeStorageItem('makal_role');
    setToken(null);
    setUsername('');
    setRole('aluno');
    setSelectedQuest(null);
    setScreen('list');
  };

  // tela inicial igual ao banner do site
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

  const renderContent = () => {
    if (!token) {
      return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }

    return (
      <View style={styles.appShell}>
        {/* barra superior arredondada igual a do site */}
        <View style={styles.topbarWrapper}>
          <View style={styles.topbar}>
            <TouchableOpacity onPress={() => setScreen('home')}>
              <Text style={styles.brand}>MAKAL QUEST</Text>
            </TouchableOpacity>

            <View style={styles.menu}>
              <TouchableOpacity
                style={[styles.menuBtn, screen === 'home' && styles.menuBtnActive]}
                onPress={() => setScreen('home')}
              >
                <Text style={[styles.menuText, screen === 'home' && styles.menuTextActive]}>
                  Home
                </Text>
              </TouchableOpacity>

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

              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutText}>Sair</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {screen === 'home' ? (
          renderHome()
        ) : screen === 'detail' && selectedQuest ? (
          <QuestDetailScreen
            quest={selectedQuest}
            role={role}
            token={token}
            onBack={() => {
              setSelectedQuest(null);
              setScreen('list');
            }}
            onDeleted={() => {
              setSelectedQuest(null);
              setListKey((k) => k + 1);
              setScreen('list');
            }}
          />
        ) : screen === 'form' ? (
          <QuestFormScreen
            token={token}
            onCancel={() => setScreen('list')}
            onSaved={() => {
              setSelectedQuest(null);
              setListKey((k) => k + 1);
              setScreen('list');
            }}
          />
        ) : (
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
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      {renderContent()}
    </SafeAreaView>
  );
}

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
