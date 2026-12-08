// Tela que lista e filtra as questões vindas do banco (fica em: mobile/src/screens/QuestListScreen.js).
import React, { useState, useEffect, useCallback } from 'react';
// Componentes visuais do React Native:
// - FlatList: lista otimizada que só desenha na tela os cards que estão visíveis (melhor desempenho)
// - RefreshControl: permite "puxar a tela para baixo" para atualizar a lista
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { apiFetch } from '../config/api';

// Recebe do App.js:
// - username e role: quem está logado e qual o perfil ('admin' ou 'aluno')
// - onSelectQuest: função para abrir a tela de detalhes quando clicar em um card
// - onNewQuest: função para abrir o formulário de novo card (apenas admin)
export default function QuestListScreen({
  username,
  role,
  onSelectQuest,
  onNewQuest,
}) {
  // Estados da tela:
  const [questoes, setQuestoes] = useState([]); // Lista completa vinda da API
  const [loading, setLoading] = useState(true); // Loading inicial da tela
  const [refreshing, setRefreshing] = useState(false); // Loading ao puxar a lista para baixo
  const [erro, setErro] = useState(''); // Mensagem de erro se falhar a conexão
  const [busca, setBusca] = useState(''); // Texto digitado na barra de pesquisa
  const isAdmin = role === 'admin'; // Verdadeiro se o usuário for administrador

  // Busca todas as questões na API (/perguntas/completa).
  // useCallback evita que a função seja recriada sem necessidade a cada atualização da tela.
  const carregarQuestoes = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true); // Mostra o ícone de atualizar no topo da lista
    } else {
      setLoading(true); // Mostra a tela inteira carregando
    }
    setErro('');

    try {
      const data = await apiFetch('/perguntas/completa');
      // Garante que "questoes" seja sempre uma lista (array), mesmo se vier algo inesperado
      setQuestoes(Array.isArray(data) ? data : []);
    } catch (error) {
      setErro(error.message || 'Não foi possível carregar as questões.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Roda automaticamente quando a tela abre para buscar as questões pela primeira vez
  useEffect(() => {
    carregarQuestoes(false);
  }, [carregarQuestoes]);

  // Filtra a lista de questões em tempo real conforme o usuário digita na busca.
  // Procura o texto no enunciado, nome do vestibular, matéria ou dificuldade.
  const questoesFiltradas = questoes.filter((item) => {
    if (!busca.trim()) return true; // Se a busca está vazia, mostra todas
    const termo = busca.toLowerCase();
    return (
      (item.enunciado && item.enunciado.toLowerCase().includes(termo)) ||
      (item.nome_vest && item.nome_vest.toLowerCase().includes(termo)) ||
      (item.nome_conteudo && item.nome_conteudo.toLowerCase().includes(termo)) ||
      (item.dificuldade && item.dificuldade.toLowerCase().includes(termo))
    );
  });

  // Função que desenha cada card individual dentro da FlatList
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onSelectQuest(item)} // Abre os detalhes desta questão ao tocar
      activeOpacity={0.85}
    >
      {/* Topo verde do card com o nome da matéria/conteúdo */}
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitulo}>{item.nome_conteudo || 'CONTEÚDO'}</Text>
      </View>

      {/* Meio branco do card com resumo do enunciado (limitado a 3 linhas) */}
      <View style={styles.cardBody}>
        <Text style={styles.enunciado} numberOfLines={3}>
          {item.enunciado}
        </Text>
        <View style={styles.verBtn}>
          <Text style={styles.verBtnText}>Ver questão</Text>
        </View>
      </View>

      {/* Rodapé do card com o vestibular e o ano da prova */}
      <View style={styles.cardFooter}>
        <Text style={styles.footerText}>{item.nome_vest || 'Vestibular'}</Text>
        <Text style={styles.footerText}>{item.ano_prova || 'Ano'}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Cabeçalho fixo com título, usuário logado, campo de busca e botões */}
      <View style={styles.controls}>
        <Text style={styles.pageTitle}>Nossas Questões</Text>
        <Text style={styles.userInfo}>
          Logado como {username} ({isAdmin ? 'admin' : 'aluno'})
        </Text>

        {/* Barra de pesquisa */}
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por vestibular, matéria ou pergunta..."
          placeholderTextColor="#94a3b8"
          value={busca}
          onChangeText={setBusca}
        />

        {/* Linha de botões: "+ Novo Card" (só para admin) e "Atualizar" */}
        <View style={styles.actionRow}>
          {isAdmin ? (
            <TouchableOpacity style={styles.newBtn} onPress={onNewQuest}>
              <Text style={styles.newBtnText}>+ Novo Card de Estudo</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity
            style={[styles.refreshBtn, !isAdmin && { flex: 1 }]}
            onPress={() => carregarQuestoes(true)}
          >
            <Text style={styles.refreshBtnText}>Atualizar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Mostra: 1) carregando, OU 2) tela de erro, OU 3) a lista de cards */}
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#00826e" />
          <Text style={styles.loadingText}>Carregando questões...</Text>
        </View>
      ) : erro ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorTitle}>Ops! Erro de conexão</Text>
          <Text style={styles.errorMsg}>{erro}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => carregarQuestoes(false)}
          >
            <Text style={styles.retryBtnText}>Tentar Novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={questoesFiltradas} // Dados já filtrados pela busca
          keyExtractor={(item, idx) => String(item.id_pergunta ?? idx)} // ID único de cada item
          renderItem={renderItem} // Como desenhar cada item
          contentContainerStyle={styles.listContent}
          // Permite puxar a lista para baixo para recarregar os dados
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => carregarQuestoes(true)}
              tintColor="#00826e"
              colors={['#00826e']}
            />
          }
          // Mensagem exibida quando a lista filtrada fica vazia
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.emptyText}>
                Nenhuma questão encontrada para essa busca.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

// Estilos visuais da tela de listagem
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  controls: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#186f64',
    textAlign: 'center',
  },
  userInfo: {
    fontSize: 12,
    color: '#5d737e',
    textAlign: 'center',
    marginTop: -6,
  },
  searchInput: {
    backgroundColor: '#ffffff',
    color: '#333333',
    borderWidth: 2,
    borderColor: '#cccccc',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  newBtn: {
    flex: 1,
    backgroundColor: '#00826e',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  newBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  refreshBtn: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  refreshBtnText: {
    color: '#444444',
    fontWeight: '700',
    fontSize: 13,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#64b6ac',
    borderRadius: 18,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#64b6ac',
  },
  cardTitulo: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  cardBody: {
    backgroundColor: '#ffffff',
    padding: 16,
  },
  enunciado: {
    color: '#333333',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  verBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#00826e',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  verBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#52a399',
  },
  footerText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#5d737e',
    marginTop: 12,
    fontSize: 14,
  },
  errorTitle: {
    color: '#c0392b',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  errorMsg: {
    color: '#555555',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: '#00826e',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 8,
  },
  retryBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  emptyText: {
    color: '#5d737e',
    fontSize: 14,
    textAlign: 'center',
  },
});
