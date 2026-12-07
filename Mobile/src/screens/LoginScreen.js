// Tela de Login do aplicativo mobile (fica em: mobile/src/screens/LoginScreen.js).
// É a primeira tela que aparece quando o usuário ainda não está autenticado.
import React, { useState } from 'react';
// Componentes visuais do React Native usados nesta tela:
// - View: caixa organizadora (tipo <div>)
// - Text: mostra textos na tela
// - TextInput: campo para o usuário digitar texto ou senha
// - TouchableOpacity: botão clicável
// - ActivityIndicator: bolinha girando para mostrar que está carregando
// - KeyboardAvoidingView: empurra a tela para cima quando o teclado abre (para não tampar os campos)
// - Platform: identifica se o celular é Android ('android') ou iPhone ('ios')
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

// Recebe a função "onLoginSuccess" do App.js para avisar quando o login der certo.
export default function LoginScreen({ onLoginSuccess }) {
  // Estados que guardam o que o usuário digita e o status do login:
  const [username, setUsername] = useState(''); // Texto digitado no campo de usuário
  const [password, setPassword] = useState(''); // Texto digitado no campo de senha
  const [loading, setLoading] = useState(false); // true enquanto espera a resposta da API
  const [erro, setErro] = useState(''); // Mensagem de erro para mostrar na tela se algo falhar

  // Função executada quando o usuário clica no botão "Entrar na Plataforma"
  const handleLogin = async () => {
    setErro(''); // Limpa qualquer erro antigo

    // Validação simples: .trim() remove espaços vazios das pontas
    if (!username.trim() || !password.trim()) {
      setErro('Preencha o usuário e a senha para entrar.');
      return; // Para a função aqui e não chama a API
    }

    setLoading(true); // Ativa a bolinha de carregamento
    try {
      // Envia usuário e senha para a rota POST /login da API
      const data = await apiFetch('/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      });

      // Se a API confirmou a autenticação (auth: true) e devolveu o token JWT
      if (data && data.auth && data.token) {
        const user = data.username || username.trim();
        const role = data.role || 'aluno'; // Se não vier o perfil, assume 'aluno'

        // Salva os dados da sessão para manter o usuário logado
        setStorageItem('makal_jwt_token', data.token);
        setStorageItem('makal_username', user);
        setStorageItem('makal_role', role);

        // Avisa o App.js que o login deu certo para trocar para a tela de questões
        onLoginSuccess(user, data.token, role);
      } else {
        setErro((data && data.message) || 'Usuário ou senha incorretos.');
      }
    } catch (error) {
      // Se der falha de internet ou erro do servidor, mostra a mensagem na tela
      setErro(error.message || 'Erro de conexão ao autenticar.');
    } finally {
      // Desativa a bolinha de carregamento no final (dando certo ou errado)
      setLoading(false);
    }
  };

  return (
    // KeyboardAvoidingView evita que o teclado do iPhone cubra o botão de entrar
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Cartão branco central com borda verde no topo */}
      <View style={styles.card}>
        <Text style={styles.brand}>MAKAL QUEST</Text>
        <Text style={styles.subtitle}>Estude com Inteligência.</Text>

        {/* Campo de Nome de Usuário */}
        <Text style={styles.label}>Nome de usuário</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: admin ou aluno"
          placeholderTextColor="#94a3b8"
          value={username}
          onChangeText={setUsername} // Atualiza o estado "username" a cada letra digitada
          autoCapitalize="none" // Não coloca a primeira letra maiúscula automaticamente
          editable={!loading} // Trava o campo enquanto está carregando
        />

        {/* Campo de Senha */}
        <Text style={styles.label}>Senha de acesso</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite sua senha"
          placeholderTextColor="#94a3b8"
          value={password}
          onChangeText={setPassword}
          secureTextEntry // Esconde os caracteres com bolinhas (***)
          editable={!loading}
        />

        {/* Só mostra a caixinha vermelha de erro se existir texto em "erro" */}
        {erro ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{erro}</Text>
          </View>
        ) : null}

        {/* Botão de Entrar */}
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading} // Evita cliques repetidos enquanto está carregando
        >
          {loading ? (
            // Se estiver carregando, mostra a bolinha girando dentro do botão
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Entrar na Plataforma</Text>
          )}
        </TouchableOpacity>

        {/* Mostra no rodapé do card qual endereço de API está sendo usado */}
        <Text style={styles.apiInfo} numberOfLines={1}>
          {API_URL}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

// Estilos visuais da tela de Login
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
