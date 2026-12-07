// tela de detalhes da questao selecionada (fica em mobile/src/screens/questdetailscreen.js)
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { apiFetch } from '../config/api';

// mostra enunciado, resposta do especialista e botao de excluir (so para admin)
export default function QuestDetailScreen({ quest, role, token, onBack, onDeleted }) {
  const [mostrarResposta, setMostrarResposta] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [erro, setErro] = useState('');
  const isAdmin = role === 'admin';

  // apaga a questao na api mandando o token jwt do admin
  const handleDelete = async () => {
    setErro('');
    setDeleting(true);
    try {
      await apiFetch(`/perguntas/${quest.id_pergunta}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      onDeleted();
    } catch (error) {
      setErro(error.message || 'Erro ao excluir questão.');
      setDeleting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>← Voltar</Text>
        </TouchableOpacity>
        {isAdmin ? (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDelete}
            disabled={deleting}
          >
            {deleting ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.deleteText}>Excluir</Text>
            )}
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {erro ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{erro}</Text>
          </View>
        ) : null}

        <View style={styles.badgesRow}>
          <View style={styles.badgePrimary}>
            <Text style={styles.badgeText}>
              {quest.nome_vest || 'Vestibular'} - {quest.ano_prova || 'Ano'}
            </Text>
          </View>
          <View style={styles.badgeSecondary}>
            <Text style={styles.badgeText}>{quest.nome_conteudo || 'Conteúdo'}</Text>
          </View>
          <View style={styles.badgeLevel}>
            <Text style={styles.badgeText}>{quest.dificuldade || 'Nível'}</Text>
          </View>
          {quest.bncc ? (
            <View style={styles.badgeBncc}>
              <Text style={styles.badgeText}>BNCC: {quest.bncc}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Enunciado da Questão</Text>
          <Text style={styles.enunciado}>{quest.enunciado}</Text>
        </View>

        <TouchableOpacity
          style={styles.toggleBtn}
          onPress={() => setMostrarResposta((prev) => !prev)}
        >
          <Text style={styles.toggleBtnText}>
            {mostrarResposta ? 'Ocultar Resposta' : 'Ver Resposta do Especialista'}
          </Text>
        </TouchableOpacity>

        {mostrarResposta ? (
          <View style={styles.answerCard}>
            <Text style={styles.answerTitle}>Comentário do Especialista</Text>
            <Text style={styles.answerText}>
              {quest.comentario || 'Nenhum comentário cadastrado para esta questão.'}
            </Text>

            {quest.material_apoio ? (
              <View style={styles.materialBox}>
                <Text style={styles.materialTitle}>Material de Apoio</Text>
                <Text style={styles.materialText}>{quest.material_apoio}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  backText: {
    color: '#38bdf8',
    fontSize: 15,
    fontWeight: '700',
  },
  deleteBtn: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  deleteText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  badgePrimary: {
    backgroundColor: '#0369a1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeSecondary: {
    backgroundColor: '#4338ca',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeLevel: {
    backgroundColor: '#334155',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeBncc: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  enunciado: {
    color: '#f8fafc',
    fontSize: 16,
    lineHeight: 24,
  },
  toggleBtn: {
    backgroundColor: '#0284c7',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  toggleBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  answerCard: {
    backgroundColor: '#172554',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1d4ed8',
  },
  answerTitle: {
    color: '#93c5fd',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  answerText: {
    color: '#f8fafc',
    fontSize: 15,
    lineHeight: 22,
  },
  materialBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1e40af',
  },
  materialTitle: {
    color: '#93c5fd',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  materialText: {
    color: '#e2e8f0',
    fontSize: 14,
    lineHeight: 20,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 13,
  },
});
