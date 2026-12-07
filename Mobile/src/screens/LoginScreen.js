// tela de login do aplicativo mobile (fica em mobile/src/screens/loginscreen.js)
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { apiFetch, API_URL } from '../config/api';
import { setStorageItem } from '../utils/storage';

// envia usuario e senha para /login e salva token e perfil (admin ou aluno)
export default function LoginScreen({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const handleLogin = async () => {
    setErro('');

    if (!username.trim() || !password.trim()) {
      setErro('Preencha o usuário e a senha para entrar.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch('/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (data && data.auth && data.token) {
        const user = data.username || username.trim();
        const role = data.role || 'aluno';
        setStorageItem('makal_jwt_token', data.token);
        setStorageItem('makal_username', user);
        setStorageItem('makal_role', role);
        onLoginSuccess(user, data.token, role);
      } else {
        setErro((data && data.message) || 'Usuário ou senha incorretos.');
      }
    } catch (error) {
      setErro(error.message || 'Erro de conexão ao autenticar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.brand}>MAKAL QUEST</Text>
        <Text style={styles.subtitle}>Estude com Inteligência.</Text>

        <Text style={styles.label}>Nome de usuário</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: admin ou aluno"
          placeholderTextColor="#94a3b8"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          editable={!loading}
        />

        <Text style={styles.label}>Senha de acesso</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite sua senha"
          placeholderTextColor="#94a3b8"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!loading}
        />

        {erro ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{erro}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Entrar na Plataforma</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.apiInfo} numberOfLines={1}>
          {API_URL}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderTopWidth: 6,
    borderTopColor: '#64b6ac',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  brand: {
    fontSize: 28,
    fontWeight: '800',
    color: '#64b6ac',
    textAlign: 'center',
    letterSpacing: 1.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#5d737e',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
    fontWeight: '500',
  },
  label: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#f8fafc',
    color: '#1e293b',
    borderWidth: 2,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    marginBottom: 16,
  },
  errorBox: {
    backgroundColor: '#fdecea',
    borderWidth: 1,
    borderColor: '#e74c3c',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
  },
  errorText: {
    color: '#c0392b',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#00826e',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  apiInfo: {
    marginTop: 18,
    fontSize: 11,
    color: '#94a3b8',
    textAlign: 'center',
  },
});
