import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import COLORS from '../../colors';
const TABS = [
{ key: 'home', label: 'Home' },
{ key: 'list', label: 'Questões' },
{ key: 'sobre', label: 'Sobre' },
{ key: 'equipe', label: 'Equipe' },
];
export default function BottomNav({ currentScreen, onNavigate }) {
const isTabActive = (tabKey) => {
if (tabKey === 'list') {
return currentScreen === 'list' || currentScreen === 'detail' || currentScreen === 'form';
}
return currentScreen === tabKey;
};
return (
<View style={styles.container}>
{TABS.map((tab) => {
const active = isTabActive(tab.key);
return (
<TouchableOpacity
key={tab.key}
style={[styles.tabBtn, active && styles.tabBtnActive]}
onPress={() => onNavigate(tab.key)}
activeOpacity={0.8}
>
<Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
</TouchableOpacity>
);
})}
</View>
);
}
const styles = StyleSheet.create({
container: {
flexDirection: 'row', backgroundColor: COLORS.background, borderTopWidth: 1,
borderTopColor: COLORS.border, paddingHorizontal: 8, paddingVertical: 8, gap: 6,
},
tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
tabBtnActive: { backgroundColor: COLORS.primary },
tabText: { fontSize: 13, fontWeight: '600', color: COLORS.secondaryText },
tabTextActive: { color: '#ffffff', fontWeight: '700' },
});