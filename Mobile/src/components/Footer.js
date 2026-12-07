import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import COLORS from '../../colors';
export default function Footer() {
return (
<View style={styles.footer}>
<Text style={styles.text}>© MAKALGROUP. Todos os direitos reservados.</Text>
</View>
);
}
const styles = StyleSheet.create({
footer: {
backgroundColor: COLORS.primary,
paddingVertical: 18,
paddingHorizontal: 16,
alignItems: 'center',
justifyContent: 'center',
marginTop: 24,
borderRadius: 12,
},
text: { color: '#ffffff', fontSize: 13, fontWeight: '500', textAlign: 'center' },
});