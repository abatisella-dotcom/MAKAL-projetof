import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import COLORS from '../../colors';
export default function TopBar({ username, onPressBrand, onLogout }) {
return (
<View style={styles.wrapper}>
<View style={styles.topbar}>
<TouchableOpacity onPress={onPressBrand} activeOpacity={0.8}>
<Text style={styles.brand}>MAKAL QUEST</Text>
</TouchableOpacity>
<View style={styles.rightArea}>
{username ? <Text style={styles.userTag} numberOfLines={1}>{username}</Text> : null}
<TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
<Text style={styles.logoutText}>Sair</Text>
</TouchableOpacity>
</View>
</View>
</View>
);
}
const styles = StyleSheet.create({
wrapper: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 6, backgroundColor: COLORS.background },
topbar: {
backgroundColor: COLORS.background, borderRadius: 40, paddingHorizontal: 16, paddingVertical: 10,
flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
borderWidth: 1, borderColor: COLORS.border, elevation: 4,
shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 8,
},
brand: { fontSize: 17, fontWeight: '800', letterSpacing: 1, color: COLORS.primary },
rightArea: { flexDirection: 'row', alignItems: 'center', gap: 10 },
userTag: { fontSize: 12, color: COLORS.secondaryText, fontWeight: '600', maxWidth: 90 },
logoutBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
logoutText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
});