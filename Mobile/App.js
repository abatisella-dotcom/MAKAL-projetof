// componente principal do aplicativo expo (fica em mobile/app.js)
import React, { useState, useEffect } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import LoginScreen from './src/screens/LoginScreen';
import QuestListScreen from './src/screens/QuestListScreen';
import QuestDetailScreen from './src/screens/QuestDetailScreen';
import QuestFormScreen from './src/screens/QuestFormScreen';
import { getStorageItem, removeStorageItem } from './src/utils/storage';

// controla qual tela esta aberta (login, lista, detalhes ou formulario)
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

  const renderContent = () => {
    if (!token) {
      return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }

    if (screen === 'detail' && selectedQuest) {
      return (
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
      );
    }

    if (screen === 'form') {
      return (
        <QuestFormScreen
          token={token}
          onCancel={() => setScreen('list')}
          onSaved={() => {
            setSelectedQuest(null);
            setListKey((k) => k + 1);
            setScreen('list');
          }}
        />
      );
    }

    return (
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
        onLogout={handleLogout}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      {renderContent()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
});
