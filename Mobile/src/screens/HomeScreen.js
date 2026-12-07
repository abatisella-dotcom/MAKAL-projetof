import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import COLORS from '../../colors';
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
</ScrollView>
);
}
const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: COLORS.background },
content: { padding: 20, paddingBottom: 32 },
heroBox: { alignItems: 'center', paddingVertical: 16 },
heroTitle: { fontSize: 28, fontWeight: '800', color: COLORS.primary, textAlign: 'center', lineHeight: 35,
marginBottom: 14 },
heroSubtitle: { fontSize: 15, color: COLORS.secondaryText, textAlign: 'center', lineHeight: 22,
marginBottom: 22 },
heroBtn: { backgroundColor: COLORS.primaryDark, paddingHorizontal: 24, paddingVertical: 13, borderRadius:
10 },
heroBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
});