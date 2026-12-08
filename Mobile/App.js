// Componente principal do aplicativo Expo (fica em: Mobile/App.js).
// Ele funciona como o "gerente" do app: controla quem está logado e qual tela aparece.
import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  StyleSheet,
  Platform,
  StatusBar as RNStatusBar,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

// Importa as telas e componentes de navegação do aplicativo
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import SobreScreen from './src/screens/SobreScreen';
import EquipeScreen from './src/screens/EquipeScreen';
import QuestListScreen from './src/screens/QuestListScreen';
import QuestDetailScreen from './src/screens/QuestDetailScreen';
import QuestFormScreen from './src/screens/QuestFormScreen';
import TopBar from './src/components/TopBar';
import BottomNav from './src/components/BottomNav';

// Funções para ler e apagar os dados salvos da sessão (login)
import { getStorageItem, removeStorageItem } from './src/utils/storage';

export default function App() {
  const [token, setToken] = useState(null);
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('aluno');
  const [screen, setScreen] = useState('list');
  const [selectedQuest, setSelectedQuest] = useState(null);
  const [listKey, setListKey] = useState(0);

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

  const handleNavigate = (nextScreen) => {
    setSelectedQuest(null);
    setScreen(nextScreen);
  };

  const renderScreen = () => {
    if (screen === 'home') {
      return <HomeScreen onExplore={() => handleNavigate('list')} />;
    }

    if (screen === 'sobre') {
      return (
        <SobreScreen
          onGoQuest={() => handleNavigate('list')}
          onGoEquipe={() => handleNavigate('equipe')}
        />
      );
    }

    if (screen === 'equipe') {
      return <EquipeScreen />;
    }

    if (screen === 'detail' && selectedQuest) {
      return (
        <QuestDetailScreen
          quest={selectedQuest}
          role={role}
          token={token}
          onBack={() => handleNavigate('list')}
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
          onCancel={() => handleNavigate('list')}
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
      />
    );
  };

  const renderContent = () => {
    if (!token) {
      return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }

    return (
      <View style={styles.appShell}>
        <TopBar
          username={username}
          onPressBrand={() => handleNavigate('home')}
          onLogout={handleLogout}
        />

        <View style={styles.screenBody}>{renderScreen()}</View>

        <BottomNav currentScreen={screen} onNavigate={handleNavigate} />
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
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 0,
  },
  appShell: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  screenBody: {
    flex: 1,
  },
});
