import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import COLORS from '../../colors';
import Footer from '../components/Footer';
export default function SobreScreen({ onGoQuest, onGoEquipe }) {
return (
<ScrollView style={styles.container} contentContainerStyle={styles.content}>
<View style={styles.card}>
<Text style={styles.titulo}>Sobre a MAKALGROUP</Text>
<Text style={styles.textoPrincipal}>
A MAKALGROUP é dedicada a transformar a educação e a retenção de aprendizado por meio de
metodologias cientificamente comprovadas, como a recuperação ativa utilizando flashcards dinâmicos e
inteligentes.
</Text>
<Text style={styles.textoSecundario}>
Nosso objetivo é guiar você a estudar com mais inteligência e menos esforço mecânico,
potencializando os seus resultados em testes, vestibulares e na vida profissional.
</Text>
<View style={styles.actionsRow}>
{onGoQuest ? (
<TouchableOpacity style={styles.primaryBtn} onPress={onGoQuest}>
<Text style={styles.primaryBtnText}>Ver Questões</Text>
</TouchableOpacity>
) : null}
{onGoEquipe ? (
<TouchableOpacity style={styles.secondaryBtn} onPress={onGoEquipe}>
<Text style={styles.secondaryBtnText}>Conhecer Equipe</Text>
</TouchableOpacity>
) : null}
</View>
</View>
<Footer />
</ScrollView>
);
}
const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: COLORS.background },
content: { padding: 20, paddingBottom: 32 },
card: {
backgroundColor: COLORS.background, borderRadius: 18, padding: 22,
borderWidth: 1, borderColor: COLORS.border, borderTopWidth: 6, borderTopColor: COLORS.primary,
elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08,
shadowRadius: 10,
},
titulo: { fontSize: 28, fontWeight: '800', color: COLORS.primary, marginBottom: 16, textAlign: 'center' },
textoPrincipal: { fontSize: 16, lineHeight: 26, color: '#222222', marginBottom: 14 },
textoSecundario: { fontSize: 15, lineHeight: 24, color: '#282828', marginBottom: 20 },
actionsRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
primaryBtn: { flex: 1, minWidth: 130, backgroundColor: COLORS.primaryDark, paddingVertical: 12, borderRadius: 10,
alignItems: 'center' },
primaryBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
secondaryBtn: { flex: 1, minWidth: 130, backgroundColor: COLORS.surfaceLight, borderWidth: 1, borderColor: COLORS.primary,
paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
secondaryBtnText: { color: COLORS.primaryDeep, fontWeight: '700', fontSize: 14 },
});