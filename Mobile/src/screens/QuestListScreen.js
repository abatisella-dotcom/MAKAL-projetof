// tela que lista e filtra as questoes do supabase (fica em mobile/src/screens/questlistscreen.js)
import React, { useState, useEffect, useCallback } from 'react';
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

// busca as questoes na api e mostra botao de criar apenas para admin
export default function QuestListScreen({
  username,
  role,
  onSelectQuest,
  onNewQuest,
  onLogout,
}) {
  const [questoes, setQuestoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const isAdmin = role === 'admin';

  // carrega a view completa de questoes da api na vercel
  const carregarQuestoes = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErro('');

    try {
      const data = await apiFetch('/perguntas/completa');
      setQuestoes(Array.isArray(data) ? data : []);
    } catch (error) {
      setErro(error.message || 'Não foi possível carregar as questões.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    carregarQuestoes(false);
  }, [carregarQuestoes]);

  const questoesFiltradas = questoes.filter((item) => {
    if (!busca.trim()) return true;
    const termo = busca.toLowerCase();
    return (
      (item.enunciado && item.enunciado.toLowerCase().includes(termo)) ||
      (item.nome_vest && item.nome_vest.toLowerCase().includes(termo)) ||
      (item.nome_conteudo && item.nome_conteudo.toLowerCase().includes(termo)) ||
      (item.dificuldade && item.dificuldade.toLowerCase().includes(termo))
    );
  });

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onSelectQuest(item)}
      activeOpacity={0.8}
    >
      <View style={styles.badgesRow}>
        <View style={styles.badgePrimary}>
          <Text style={styles.badgeText}>
            {item.nome_vest || 'Vestibular'} {item.ano_prova || ''}
          </Text>
        </View>
        <View style={styles.badgeSecondary}>
          <Text style={styles.badgeText}>{item.nome_conteudo || 'Geral'}</Text>
        </View>
        <View style={styles.badgeLevel}>
          <Text style={styles.badgeLevelText}>{item.dificuldade || 'Nível'}</Text>
        </View>
      </View>

      <Text style={styles.enunciado} numberOfLines={3}>
        {item.enunciado}
      </Text>

      <Text style={styles.verMais}>Toque para ver detalhes e resposta →</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Hub do Conhecimento</Text>
          <Text style={styles.headerSubtitle}>
            Olá, {username} ({isAdmin ? 'admin' : 'aluno'})
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.controls}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por enunciado, vestibular ou matéria..."
          placeholderTextColor="#64748b"
          value={busca}
          onChangeText={setBusca}
        />
        <View style={styles.actionRow}>
          {isAdmin ? (
            <TouchableOpacity style={styles.newBtn} onPress={onNewQuest}>
              <Text style={styles.newBtnText}>+ Novo Card</Text>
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

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#38bdf8" />
          <Text style={styles.loadingText}>Carregando questões da nuvem...</Text>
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
          data={questoesFiltradas}
          keyExtractor={(item, idx) => String(item.id_pergunta || idx)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => carregarQuestoes(true)}
              tintColor="#38bdf8"
            />
          }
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  headerTitle: {
    color: '#38bdf8',
    fontSize: 18,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  logoutBtn: {
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  logoutText: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '600',
  },
  controls: {
    padding: 14,
    gap: 10,
  },
  searchInput: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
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
    backgroundColor: '#0284c7',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  newBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  refreshBtn: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#38bdf8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  refreshBtnText: {
    color: '#38bdf8',
    fontWeight: '700',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  badgePrimary: {
    backgroundColor: '#0369a1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeSecondary: {
    backgroundColor: '#4338ca',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeLevel: {
    backgroundColor: '#334155',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: '#f8fafc',
    fontSize: 11,
    fontWeight: '700',
  },
  badgeLevelText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '600',
  },
  enunciado: {
    color: '#f1f5f9',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 10,
  },
  verMais: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '600',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#94a3b8',
    marginTop: 12,
    fontSize: 14,
  },
  errorTitle: {
    color: '#f87171',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  errorMsg: {
    color: '#cbd5e1',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 10,
  },
  retryBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: 14,
    textAlign: 'center',
  },
});
