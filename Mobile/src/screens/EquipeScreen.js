import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import COLORS from '../../colors';
import { EQUIPE_MEMBROS } from '../data/equipeData';
import TeamCard from '../components/TeamCard';
import Footer from '../components/Footer';
export default function EquipeScreen() {
return (
<ScrollView style={styles.container} contentContainerStyle={styles.content}>
<Text style={styles.titulo}>Nossas Representantes</Text>
<Text style={styles.subtitulo}>
Conheça as integrantes responsáveis pelo projeto MAKAL Quest.
</Text>
<View style={styles.grid}>
{EQUIPE_MEMBROS.map((membro) => (
<TeamCard
key={membro.id}
titulo={membro.titulo}
conteudo={membro.conteudo}
capa={membro.capa}
/>
))}
</View>
<Footer />
</ScrollView>
);
}
const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: COLORS.background },
content: { padding: 16, paddingBottom: 32 },
titulo: { fontSize: 28, fontWeight: '800', color: COLORS.primary, textAlign: 'center', marginTop: 6,
marginBottom: 6 },
subtitulo: { fontSize: 14, color: COLORS.secondaryText, textAlign: 'center', marginBottom: 18 },
grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
});