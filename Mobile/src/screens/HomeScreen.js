import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import COLORS from '../../colors';
import Footer from '../components/Footer';

const FLASHCARD_BENEFITS = [
  'Estudos na área da Psicologia Cognitiva mostram que a recuperação ativa da informação fortalece as conexões neurais e melhora significativamente a retenção a longo prazo.',
  'Uma pesquisa conduzida por Henry L. Roediger III e Jeffrey D. Karpicke, da Washington University in St. Louis, demonstrou que estudantes que praticaram a recuperação ativa do conteúdo tiveram desempenho muito superior em testes posteriores, em comparação com aqueles que apenas releram o material.',
  'Esse fenômeno é conhecido como “efeito do teste”: quanto mais você pratica lembrar uma informação, mais forte ela se torna na memória.',
];

export default function HomeScreen({ onExplore }) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroBox}>
        <Text style={styles.heroTitle}>
          Estude com Inteligência.{'\n'}Passe com Confiança.
        </Text>
        <Text style={styles.heroSubtitle}>
          Transformando questões reais de vestibulares em aprendizado ativo com flashcards dinâmicos,
          organizados por matéria e nível de dificuldade.
        </Text>
        <TouchableOpacity style={styles.heroBtn} onPress={onExplore} activeOpacity={0.85}>
          <Text style={styles.heroBtnText}>Explorar Questões</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Por que usar flashcards?</Text>
      <View style={styles.cardsColumn}>
        {FLASHCARD_BENEFITS.map((texto, index) => (
          <View key={index} style={styles.infoCard}>
            <Text style={styles.infoCardText}>{texto}</Text>
          </View>
        ))}
      </View>

      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  heroBox: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
    lineHeight: 35,
    marginBottom: 14,
  },
  heroSubtitle: {
    fontSize: 15,
    color: COLORS.secondaryText,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 22,
  },
  heroBtn: {
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 10,
  },
  heroBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.headingDark,
    textAlign: 'center',
    marginTop: 18,
    marginBottom: 16,
  },
  cardsColumn: {
    gap: 14,
  },
  infoCard: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  infoCardText: {
    fontSize: 14,
    color: '#2a2a2a',
    textAlign: 'center',
    lineHeight: 21,
  },
});
