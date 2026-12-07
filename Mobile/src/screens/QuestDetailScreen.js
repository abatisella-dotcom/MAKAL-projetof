// Tela de detalhes da questão selecionada (fica em: mobile/src/screens/QuestDetailScreen.js).
// Mostra o enunciado completo, etiquetas (badges), a resposta escondida (flashcard) e o botão de excluir para o admin.
import React, { useState } from 'react';
// ScrollView permite rolar a tela para cima e para baixo caso o texto da questão seja grande
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { apiFetch } from '../config/api';

// Recebe do App.js:
// - quest: objeto com todos os dados da questão clicada
// - role e token: perfil do usuário e chave JWT para autorizar exclusão
// - onBack: volta para a lista sem alterar nada
// - onDeleted: volta para a lista e manda recarregar porque a questão foi apagada
export default function QuestDetailScreen({ quest, role, token, onBack, onDeleted }) {
  // Controla se a resposta do especialista está visível ou escondida (efeito flashcard)
  const [mostrarResposta, setMostrarResposta] = useState(false);
  // Controla o estado de carregamento enquanto exclui a questão
  const [deleting, setDeleting] = useState(false);
  const [erro, setErro] = useState('');
  const isAdmin = role === 'admin';

  // Apaga a questão na API enviando o token JWT do admin no cabeçalho Authorization
  const handleDelete = async () => {
    setErro('');
    setDeleting(true);
    try {
      await apiFetch(`/perguntas/${quest.id_pergunta}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      // Avisa o App.js que excluiu com sucesso para voltar e atualizar a lista
      onDeleted();
    } catch (error) {
      setErro(error.message || 'Erro ao excluir questão.');
      setDeleting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* ScrollView permite rolar o conteúdo todo da tela */}
      <ScrollView contentContainerStyle={styles.content}>
        {/* Botão para voltar para a lista de questões */}
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>← Voltar</Text>
        </TouchableOpacity>

        {/* Caixa vermelha de erro caso a exclusão falhe */}
        {erro ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{erro}</Text>
          </View>
        ) : null}

        {/* Cartão principal com os detalhes da questão */}
        <View style={styles.cardDetalhe}>
          {/* Linha de etiquetas (badges) com vestibular, matéria, dificuldade e BNCC */}
          <View style={styles.badgesRow}>
            <View style={styles.badgePrimary}>
              <Text style={styles.badgePrimaryText}>
                {quest.nome_vest || 'Vestibular'} - {quest.ano_prova || 'Ano'}
              </Text>
            </View>
            <View style={styles.badgeConteudo}>
              <Text style={styles.badgeConteudoText}>{quest.nome_conteudo || 'Conteúdo'}</Text>
            </View>
            <View style={styles.badgeNivel}>
              <Text style={styles.badgeNivelText}>{quest.dificuldade || 'Nível'}</Text>
            </View>
            {quest.bncc ? (
              <View style={styles.badgePrimary}>
                <Text style={styles.badgePrimaryText}>BNCC: {quest.bncc}</Text>
              </View>
            ) : null}
          </View>

          {/* Texto completo da pergunta */}
          <Text style={styles.sectionTitle}>Pergunta:</Text>
          <Text style={styles.enunciado}>{quest.enunciado}</Text>

          {/* Área da resposta (estilo flashcard: usuário tenta responder antes de clicar para ver) */}
          <View style={styles.respostaSection}>
            <TouchableOpacity
              style={styles.toggleBtn}
              // Inverte o valor: se estava falso vira verdadeiro, se estava verdadeiro vira falso
              onPress={() => setMostrarResposta((prev) => !prev)}
            >
              <Text style={styles.toggleBtnText}>
                {mostrarResposta ? 'Ocultar Resposta' : 'Ver Resposta do Especialista'}
              </Text>
            </TouchableOpacity>

            {/* Só exibe o comentário e o material complementar quando mostrarResposta for true */}
            {mostrarResposta ? (
              <View style={styles.answerCard}>
                <Text style={styles.answerTitle}>Comentário do Especialista:</Text>
                <Text style={styles.answerText}>
                  {quest.comentario || 'Nenhum comentário cadastrado para esta questão.'}
                </Text>

                {/* Se existir material de apoio cadastrado, mostra em uma caixinha abaixo */}
                {quest.material_apoio ? (
                  <View style={styles.materialBox}>
                    <Text style={styles.materialTitle}>Conteúdo Complementar:</Text>
                    <Text style={styles.materialText}>{quest.material_apoio}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>

          {/* Botão de excluir pergunta: aparece SOMENTE se o usuário for admin */}
          {isAdmin ? (
            <View style={styles.deleteArea}>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.deleteText}>Excluir pergunta</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

// Estilos visuais da tela de detalhes
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  backBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#e0e0e0',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  backText: {
    color: '#333333',
    fontSize: 14,
    fontWeight: '700',
  },
  cardDetalhe: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderTopWidth: 6,
    borderTopColor: '#00a78b',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
  },
  badgePrimary: {
    backgroundColor: '#f0f4ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgePrimaryText: {
    color: '#1a4bba',
    fontSize: 12,
    fontWeight: '700',
  },
  badgeConteudo: {
    backgroundColor: '#e6ffed',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeConteudoText: {
    color: '#1b5e20',
    fontSize: 12,
    fontWeight: '700',
  },
  badgeNivel: {
    backgroundColor: '#fff3e0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeNivelText: {
    color: '#e65100',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionTitle: {
    color: '#038782',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 8,
  },
  enunciado: {
    color: '#444444',
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 22,
  },
  respostaSection: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#eeeeee',
  },
  toggleBtn: {
    backgroundColor: '#005f4a',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  toggleBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  answerCard: {
    marginTop: 16,
  },
  answerTitle: {
    color: '#2e7d32',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  answerText: {
    color: '#333333',
    fontSize: 14,
    lineHeight: 22,
  },
  materialBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#cccccc',
  },
  materialTitle: {
    color: '#1a4bba',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  materialText: {
    color: '#333333',
    fontSize: 13,
    lineHeight: 20,
  },
  deleteArea: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  deleteBtn: {
    backgroundColor: '#c62828',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  deleteText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  errorBox: {
    backgroundColor: '#fdecea',
    borderWidth: 1,
    borderColor: '#e74c3c',
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },
  errorText: {
    color: '#c0392b',
    fontSize: 13,
    fontWeight: '600',
  },
});
