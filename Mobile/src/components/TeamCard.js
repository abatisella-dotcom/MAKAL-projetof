import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import COLORS from '../../colors';
export default function TeamCard({ titulo, conteudo, capa }) {
return (
<View style={styles.card}>
<View style={styles.info}>
<Text style={styles.titulo}>{titulo}</Text>
{conteudo ? <Text style={styles.conteudo}>{conteudo}</Text> : null}
</View>
<View style={styles.imageWrapper}>
<Image source={capa} style={styles.image} resizeMode="cover" />
</View>
</View>
);
}
const styles = StyleSheet.create({
card: {
width: '48%',
minWidth: 145,
backgroundColor: COLORS.background,
borderRadius: 18,
overflow: 'hidden',
borderWidth: 1,
borderColor: COLORS.border,
elevation: 4,
shadowColor: '#000',
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 0.14,
shadowRadius: 8,
marginBottom: 14,
},
info: { paddingHorizontal: 10, paddingVertical: 12, alignItems: 'center' },
titulo: { fontSize: 18, fontWeight: '800', color: COLORS.primary, textAlign: 'center', letterSpacing: 0.8
},
conteudo: { fontSize: 11, color: COLORS.secondaryText, textTransform: 'uppercase', marginTop: 3,
fontWeight: '600' },
imageWrapper: { width: '100%', height: 175, backgroundColor: COLORS.surfaceLight },
image: { width: '100%', height: '100%' },
});