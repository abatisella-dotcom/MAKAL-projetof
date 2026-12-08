# Plano de alterações do Mobile — 20 commits

> Este arquivo é só um guia. **Não precisa commitar este `.md`.**
> Faça os commits **na ordem**. Em cada um: faça a alteração, teste com `npx expo start` (dentro de `Mobile/`) e rode:
> `git add <arquivos do commit>` e depois `git commit -m "<mensagem sugerida>"`.

## O que muda no app (resumo)

1. **Mesmas abas do site**: Home, Questões, **Sobre**, **Nossa Equipe** e Sair.
2. **Menu lateral** (abre pela esquerda com o botão ☰) no lugar da barra do topo, que ficaria apertada com 5 abas.
3. **Footer** "© MAKALGROUP" fixo no fim da tela, igual ao do site.
4. Correções de coisas que estavam ruins (login que se perdia ao fechar o app, token expirado, excluir sem confirmar, filtros mais fracos que os do site, bugs no SQL e no `database.js`).

## Visão geral dos commits

| # | Mensagem sugerida | Arquivos |
|---|---|---|
| 1 | `fix(backend): remove caractere solto que quebrava o database.js` | `BACKEND/src/config/database.js` |
| 2 | `fix(supabase): comenta a primeira linha do schema.sql` | `supabase/schema.sql` |
| 3 | `chore(mobile): ajusta app.json (tema claro, ids do app)` | `Mobile/app.json` |
| 4 | `refactor(mobile): cria tema de cores e aplica no login` | `Mobile/src/theme/colors.js`, `Mobile/src/screens/LoginScreen.js` |
| 5 | `feat(mobile): URL da API configurável por variável de ambiente` | `Mobile/src/config/api.js`, `Mobile/.env.example` |
| 6 | `fix(mobile): mantém o login salvo no celular com AsyncStorage` | `Mobile/package.json`, `Mobile/package-lock.json`, `Mobile/src/utils/storage.js`, `Mobile/App.js` |
| 7 | `fix(mobile): desloga automaticamente quando o token expira` | `Mobile/src/config/api.js`, `Mobile/App.js` |
| 8 | `feat(mobile): adiciona footer MAKALGROUP` | `Mobile/src/components/Footer.js`, `Mobile/App.js` |
| 9 | `feat(mobile): troca barra do topo por menu lateral` | `Mobile/src/components/SideMenu.js`, `Mobile/App.js` |
| 10 | `refactor(mobile): move a Home para tela própria com flashcards` | `Mobile/src/screens/HomeScreen.js`, `Mobile/App.js` |
| 11 | `feat(mobile): adiciona aba Sobre` | `Mobile/src/screens/SobreScreen.js`, `Mobile/src/components/SideMenu.js`, `Mobile/App.js` |
| 12 | `feat(mobile): adiciona aba Nossa Equipe` | `Mobile/assets/imgs/*`, `Mobile/src/screens/EquipeScreen.js`, `Mobile/src/components/SideMenu.js`, `Mobile/App.js` |
| 13 | `feat(mobile): botão voltar do Android navega entre as telas` | `Mobile/App.js` |
| 14 | `feat(mobile): filtros por vestibular, ano, BNCC e dificuldade` | `Mobile/src/screens/QuestListScreen.js` |
| 15 | `feat(mobile): mostra dificuldade no card e contador de resultados` | `Mobile/src/screens/QuestListScreen.js` |
| 16 | `fix(mobile): pede confirmação antes de excluir pergunta` | `Mobile/src/screens/QuestDetailScreen.js` |
| 17 | `feat(mobile): mostra relação com o ENEM no detalhe da questão` | `Mobile/src/screens/QuestDetailScreen.js` |
| 18 | `fix(mobile): valida ano 1900–2100 e melhora o teclado no formulário` | `Mobile/src/screens/QuestFormScreen.js` |
| 19 | `fix(mobile): usa safe-area-context (SafeAreaView do RN não funciona no Android)` | `Mobile/package.json`, `Mobile/package-lock.json`, `Mobile/App.js`, `Mobile/src/components/SideMenu.js` |
| 20 | `docs(mobile): atualiza README com telas, estrutura e variável de ambiente` | `Mobile/README.md` |

---

## Commit 1 — Corrigir `database.js` (backend)

**Arquivo:** `BACKEND/src/config/database.js`

No último commit existia uma linha com `+` solta logo depois do `require('pg')`. Isso é erro de sintaxe e derruba o backend inteiro. **Na cópia do projeto essa linha já foi removida**, então só falta commitar.

Deve ficar assim (sem a linha `+`):

```js
const { Pool } = require('pg');

const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
```

---

## Commit 2 — Corrigir `schema.sql`

**Arquivo:** `supabase/schema.sql` (linha 1)

A linha 1 está sem o `--`, então o Supabase dá erro ao rodar o script.

Trocar:

```sql
============================================================
```

por:

```sql
-- ============================================================
```

---

## Commit 3 — Ajustar `app.json`

**Arquivo:** `Mobile/app.json`

O app tem fundo branco, mas estava configurado como `"dark"`. Também faltam os identificadores do app, necessários para gerar APK/IPA depois. Substituir o conteúdo por:

```json
{
  "expo": {
    "name": "MAKAL Quest",
    "slug": "makal-mobile",
    "version": "1.0.0",
    "orientation": "portrait",
    "userInterfaceStyle": "light",
    "backgroundColor": "#ffffff",
    "scheme": "makal",
    "newArchEnabled": true,
    "android": { "package": "com.makalgroup.quest" },
    "ios": { "bundleIdentifier": "com.makalgroup.quest" },
    "web": { "bundler": "metro" }
  }
}
```

---

## Commit 4 — Tema de cores

**Arquivos:** `Mobile/src/theme/colors.js` (novo) e `Mobile/src/screens/LoginScreen.js`

As mesmas cores estavam repetidas em todos os arquivos. Criar `Mobile/src/theme/colors.js`:

```js
// Cores do tema MAKAL (iguais às do site). Mude aqui e muda no app inteiro.
export const colors = {
  primary: '#64b6ac',
  primaryDark: '#00826e',
  primaryDeep: '#005f4a',
  title: '#186f64',
  text: '#5d737e',
  textDark: '#333333',
  border: '#e2e8f0',
  muted: '#94a3b8',
  surface: '#f8fafc',
  white: '#ffffff',
  danger: '#c62828',
  errorBg: '#fdecea',
  errorBorder: '#e74c3c',
  errorText: '#c0392b',
};
```

Em `LoginScreen.js`: adicionar `import { colors } from '../theme/colors';` e trocar as cores fixas dos estilos e props:

| Antes | Depois |
|---|---|
| `'#64b6ac'` | `colors.primary` |
| `'#00826e'` | `colors.primaryDark` |
| `'#5d737e'` | `colors.text` |
| `'#94a3b8'` | `colors.muted` |
| `'#e2e8f0'` | `colors.border` |
| `'#ffffff'` | `colors.white` |
| `'#fdecea'` / `'#e74c3c'` / `'#c0392b'` | `colors.errorBg` / `colors.errorBorder` / `colors.errorText` |

> Os arquivos novos dos próximos commits já usam `colors`. Nos arquivos existentes, quando você mexer neles, aproveite para trocar as cores do mesmo jeito.

---

## Commit 5 — URL da API por variável de ambiente

**Arquivos:** `Mobile/src/config/api.js` e `Mobile/.env.example` (novo)

Hoje a URL de produção está escrita no código, então não dá para testar com um backend local sem editar o arquivo.

Em `api.js`, trocar a linha do `API_URL`:

```js
// Usa a variável EXPO_PUBLIC_API_URL se existir; senão usa a API da Vercel.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://makal-projetof.vercel.app';
```

Criar `Mobile/.env.example`:

```
# Copie para .env e ajuste se quiser testar com o backend local
EXPO_PUBLIC_API_URL=https://makal-projetof.vercel.app
```

(O `.env` real já é ignorado pelo `.gitignore`.)

---

## Commit 6 — Login persistente no celular

**Arquivos:** `Mobile/package.json`, `Mobile/package-lock.json`, `Mobile/src/utils/storage.js`, `Mobile/App.js`

**Problema:** no celular o login só ficava na memória, então ao fechar o app o usuário tinha que logar de novo.

1. Instalar (dentro de `Mobile/`): `npx expo install @react-native-async-storage/async-storage`
2. Substituir `Mobile/src/utils/storage.js` por:

```js
// Guarda dados da sessão (token, usuário, perfil).
// Web: localStorage. Celular: AsyncStorage (fica salvo mesmo fechando o app).
// A leitura continua síncrona porque usamos uma cópia em memória.
import AsyncStorage from '@react-native-async-storage/async-storage';

const memoryStore = {};

// Chame UMA vez ao abrir o app, antes de ler qualquer coisa.
export async function initStorage(keys) {
  try {
    const pares = await AsyncStorage.multiGet(keys);
    pares.forEach(([chave, valor]) => {
      if (valor !== null) memoryStore[chave] = valor;
    });
  } catch {
    // se falhar, o app continua só com a memória
  }
}

export function getStorageItem(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // usa a memória abaixo
  }
  return memoryStore[key] || null;
}

export function setStorageItem(key, value) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // ignora
  }
  memoryStore[key] = value;
  AsyncStorage.setItem(key, value).catch(() => {});
}

export function removeStorageItem(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignora
  }
  delete memoryStore[key];
  AsyncStorage.removeItem(key).catch(() => {});
}
```

3. Em `App.js`:
   - Importar `ActivityIndicator` de `react-native` e `initStorage` de `./src/utils/storage`.
   - Criar o estado `const [pronto, setPronto] = useState(false);`
   - Trocar o `useEffect` que carrega a sessão por:

```js
useEffect(() => {
  const chaves = ['makal_jwt_token', 'makal_username', 'makal_role'];
  initStorage(chaves).then(() => {
    const savedToken = getStorageItem('makal_jwt_token');
    if (savedToken) {
      setToken(savedToken);
      setUsername(getStorageItem('makal_username') || 'Usuário');
      setRole(getStorageItem('makal_role') || 'aluno');
    }
    setPronto(true); // só mostra o app depois de ler o que estava salvo
  });
}, []);
```

   - No `return` principal, antes do `SafeAreaView`, adicionar:

```js
if (!pronto) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#00826e" />
    </View>
  );
}
```

---

## Commit 7 — Deslogar quando o token expira

**Arquivos:** `Mobile/src/config/api.js` e `Mobile/App.js`

**Problema:** se o token JWT expira, criar/excluir card só mostra erro e o usuário não entende por quê.

Em `api.js`, antes de `apiFetch`, adicionar:

```js
// A tela principal registra aqui o que fazer quando o token for recusado (401)
let onUnauthorized = null;
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}
```

Dentro do `if (!response.ok) { ... }`, antes do `throw new Error(msg);`:

```js
// 401 em chamada que enviou token = sessão expirada. (No login não há token, então não entra aqui.)
if (response.status === 401 && options.headers && options.headers.Authorization && onUnauthorized) {
  onUnauthorized();
}
```

Em `App.js`: importar `{ setUnauthorizedHandler }` de `./src/config/api` e, logo depois da função `handleLogout`, adicionar:

```js
useEffect(() => {
  setUnauthorizedHandler(handleLogout);
}, []);
```

---

## Commit 8 — Footer

**Arquivos:** `Mobile/src/components/Footer.js` (novo) e `Mobile/App.js`

Criar `Mobile/src/components/Footer.js`:

```js
// Rodapé do app (igual ao do site)
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function Footer() {
  return (
    <View style={styles.footer}>
      <Text style={styles.texto}>© MAKALGROUP. Todos os direitos reservados.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: { color: colors.white, fontSize: 12 },
});
```

Em `App.js`: `import Footer from './src/components/Footer';` e, dentro do `<View style={styles.appShell}>`, **logo depois** de todo o bloco `{screen === 'home' ? ... : (<QuestListScreen ... />)}`, adicionar:

```jsx
<Footer />
```

---

## Commit 9 — Menu lateral

**Arquivos:** `Mobile/src/components/SideMenu.js` (novo) e `Mobile/App.js`

Criar `Mobile/src/components/SideMenu.js`:

```js
// Menu lateral: abre pela esquerda e cobre o resto da tela com um fundo escuro.
import React from 'react';
import { Modal, View, Text, Pressable, SafeAreaView, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

// Cada aba do app. "id" é o mesmo valor usado no estado "screen" do App.js.
const ITENS = [
  { id: 'home', rotulo: 'Home' },
  { id: 'list', rotulo: 'Questões' },
];

export default function SideMenu({ visible, atual, username, onClose, onNavigate, onLogout }) {
  // "Questões" fica marcado também nas telas de detalhe e formulário
  const ativo = (id) =>
    id === 'list' ? ['list', 'detail', 'form'].includes(atual) : atual === id;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <SafeAreaView style={styles.panel}>
          <Text style={styles.brand}>MAKAL QUEST</Text>
          <Text style={styles.user}>Olá, {username}</Text>

          {ITENS.map((item) => (
            <Pressable
              key={item.id}
              style={[styles.item, ativo(item.id) && styles.itemAtivo]}
              onPress={() => onNavigate(item.id)}
            >
              <Text style={[styles.itemTexto, ativo(item.id) && styles.itemTextoAtivo]}>
                {item.rotulo}
              </Text>
            </Pressable>
          ))}

          <View style={{ flex: 1 }} />

          <Pressable style={styles.sair} onPress={onLogout}>
            <Text style={styles.sairTexto}>Sair</Text>
          </Pressable>
        </SafeAreaView>

        {/* Tocar na área escura fecha o menu */}
        <Pressable style={styles.backdrop} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row' },
  panel: { width: 270, backgroundColor: colors.white, padding: 20 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  brand: { fontSize: 20, fontWeight: '800', letterSpacing: 1, color: colors.primary },
  user: { fontSize: 12, color: colors.text, marginTop: 4, marginBottom: 24 },
  item: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10, marginBottom: 6 },
  itemAtivo: { backgroundColor: colors.primary },
  itemTexto: { fontSize: 16, fontWeight: '600', color: colors.text },
  itemTextoAtivo: { color: colors.white },
  sair: { backgroundColor: colors.primaryDark, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  sairTexto: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
```

Em `App.js`:

1. `import SideMenu from './src/components/SideMenu';`
2. Novo estado: `const [menuAberto, setMenuAberto] = useState(false);`
3. Nova função (junto das outras `handle...`):

```js
// Troca de aba: limpa a questão aberta, muda a tela e fecha o menu
const navegar = (destino) => {
  setSelectedQuest(null);
  setScreen(destino);
  setMenuAberto(false);
};
```

4. Substituir **todo** o bloco `<View style={styles.topbarWrapper}> ... </View>` por:

```jsx
<View style={styles.topbarWrapper}>
  <View style={styles.topbar}>
    <TouchableOpacity
      style={styles.hamburger}
      onPress={() => setMenuAberto(true)}
      accessibilityLabel="Abrir menu"
    >
      <Text style={styles.hamburgerText}>☰</Text>
    </TouchableOpacity>

    <TouchableOpacity onPress={() => navegar('home')}>
      <Text style={styles.brand}>MAKAL QUEST</Text>
    </TouchableOpacity>

    {/* espaço vazio do mesmo tamanho do botão, para a logo ficar centralizada */}
    <View style={{ width: 40 }} />
  </View>
</View>

<SideMenu
  visible={menuAberto}
  atual={screen}
  username={username}
  onClose={() => setMenuAberto(false)}
  onNavigate={navegar}
  onLogout={() => {
    setMenuAberto(false);
    handleLogout();
  }}
/>
```

5. No `StyleSheet`: **apagar** `menu`, `menuBtn`, `menuBtnActive`, `menuText`, `menuTextActive`, `logoutBtn`, `logoutText` e **adicionar**:

```js
hamburger: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
hamburgerText: { fontSize: 24, color: '#64b6ac', fontWeight: '800' },
```

---

## Commit 10 — Home como tela própria (com os flashcards do site)

**Arquivos:** `Mobile/src/screens/HomeScreen.js` (novo) e `Mobile/App.js`

A Home do app só tinha o banner. O site também tem a seção "Por que usar flashcards?". Criar `Mobile/src/screens/HomeScreen.js`:

```js
// Tela Home: banner + explicação sobre flashcards (mesmo conteúdo do site)
import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

const MOTIVOS = [
  'Estudos na área da Psicologia Cognitiva mostram que a recuperação ativa da informação fortalece as conexões neurais e melhora significativamente a retenção a longo prazo.',
  'Uma pesquisa conduzida por Henry L. Roediger III e Jeffrey D. Karpicke, da Washington University in St. Louis, demonstrou que estudantes que praticaram a recuperação ativa do conteúdo tiveram desempenho muito superior em testes posteriores, em comparação com aqueles que apenas releram o material.',
  'Esse fenômeno é conhecido como “efeito do teste”: quanto mais você pratica lembrar uma informação, mais forte ela se torna na memória.',
];

export default function HomeScreen({ onExplorar }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heroTitle}>
        Estude com Inteligência.{'\n'}Passe com Confiança.
      </Text>
      <Text style={styles.heroSubtitle}>
        Transformando questões reais de vestibulares em aprendizado ativo com flashcards dinâmicos, organizados por matéria e nível de dificuldade.
      </Text>
      <TouchableOpacity style={styles.heroBtn} onPress={onExplorar}>
        <Text style={styles.heroBtnText}>Explorar Questões</Text>
      </TouchableOpacity>

      <Text style={styles.secaoTitulo}>Por que usar flashcards?</Text>
      {MOTIVOS.map((texto) => (
        <View key={texto} style={styles.card}>
          <Text style={styles.cardTexto}>{texto}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, alignItems: 'center' },
  heroTitle: { fontSize: 28, fontWeight: '800', color: colors.primary, textAlign: 'center', lineHeight: 36, marginBottom: 18 },
  heroSubtitle: { fontSize: 15, color: colors.text, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  heroBtn: { backgroundColor: colors.primaryDark, paddingHorizontal: 24, paddingVertical: 13, borderRadius: 10 },
  heroBtnText: { color: colors.white, fontSize: 15, fontWeight: '700' },
  secaoTitulo: { fontSize: 22, fontWeight: '800', color: '#00474c', textAlign: 'center', marginTop: 36, marginBottom: 18 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  cardTexto: { fontSize: 14, color: '#2a2a2a', textAlign: 'center', lineHeight: 21 },
});
```

Em `App.js`:
- `import HomeScreen from './src/screens/HomeScreen';`
- **Apagar** a função `renderHome` inteira e os estilos `homeContainer`, `heroTitle`, `heroSubtitle`, `heroBtn`, `heroBtnText`.
- Trocar `renderHome()` por `<HomeScreen onExplorar={() => navegar('list')} />`.

---

## Commit 11 — Aba "Sobre"

**Arquivos:** `Mobile/src/screens/SobreScreen.js` (novo), `Mobile/src/components/SideMenu.js`, `Mobile/App.js`

Criar `Mobile/src/screens/SobreScreen.js`:

```js
// Tela "Sobre a MAKALGROUP" (mesmo texto do site)
import React from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function SobreScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Sobre a MAKALGROUP</Text>
      <Text style={styles.principal}>
        A MAKALGROUP é dedicada a transformar a educação e a retenção de aprendizado por meio de metodologias cientificamente comprovadas, como a recuperação ativa utilizando flashcards dinâmicos e inteligentes.
      </Text>
      <Text style={styles.secundario}>
        Nosso objetivo é guiar você a estudar com mais inteligência e menos esforço mecânico, potencializando os seus resultados em testes, vestibulares e na vida profissional.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24 },
  titulo: { fontSize: 30, fontWeight: '800', color: colors.primary, marginBottom: 18 },
  principal: { fontSize: 16, lineHeight: 26, color: '#222222' },
  secundario: { fontSize: 15, lineHeight: 24, color: '#282828', marginTop: 16 },
});
```

Em `SideMenu.js`, adicionar ao array `ITENS` (depois de Questões):

```js
{ id: 'sobre', rotulo: 'Sobre' },
```

Em `App.js`: `import SobreScreen from './src/screens/SobreScreen';` e, na cadeia de `screen === ...`, logo depois do ramo do `home`, adicionar:

```jsx
) : screen === 'sobre' ? (
  <SobreScreen />
```

---

## Commit 12 — Aba "Nossa Equipe"

**Arquivos:** `Mobile/assets/imgs/*` (novos), `Mobile/src/screens/EquipeScreen.js` (novo), `Mobile/src/components/SideMenu.js`, `Mobile/App.js`

1. Copiar as fotos do site (na raiz do projeto):

```powershell
New-Item -ItemType Directory -Force Mobile\assets\imgs
Copy-Item frontend\src\assets\imgs\anabe.png, frontend\src\assets\imgs\eu.png, frontend\src\assets\imgs\manso.jpg, frontend\src\assets\imgs\alice.png, frontend\src\assets\imgs\mariaLuisa.png Mobile\assets\imgs\
```

2. Criar `Mobile/src/screens/EquipeScreen.js`:

```js
// Tela "Nossa Equipe" (mesmas pessoas e fotos do site)
import React from 'react';
import { ScrollView, View, Text, Image, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

const EQUIPE = [
  { id: 1, nome: 'AnaBê', foto: require('../../assets/imgs/anabe.png') },
  { id: 2, nome: 'Ana Koso', foto: require('../../assets/imgs/eu.png') },
  { id: 3, nome: 'Maria Manso', foto: require('../../assets/imgs/manso.jpg') },
  { id: 4, nome: 'Maria Alice', foto: require('../../assets/imgs/alice.png') },
  { id: 5, nome: 'Maria Dias', foto: require('../../assets/imgs/mariaLuisa.png') },
];

export default function EquipeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Nossas Representantes</Text>
      <View style={styles.grade}>
        {EQUIPE.map((pessoa) => (
          <View key={pessoa.id} style={styles.card}>
            <Image source={pessoa.foto} style={styles.foto} resizeMode="cover" />
            <Text style={styles.nome}>{pessoa.nome}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  titulo: { fontSize: 28, fontWeight: '800', color: colors.primary, textAlign: 'center', marginBottom: 20 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 },
  card: {
    width: '47%',
    backgroundColor: colors.white,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  foto: { width: '100%', height: 150 },
  nome: { textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.primary, paddingVertical: 12 },
});
```

3. `SideMenu.js` — adicionar ao `ITENS` (depois de Sobre): `{ id: 'equipe', rotulo: 'Nossa Equipe' },`
4. `App.js` — `import EquipeScreen from './src/screens/EquipeScreen';` e na cadeia, depois do ramo `sobre`:

```jsx
) : screen === 'equipe' ? (
  <EquipeScreen />
```

---

## Commit 13 — Botão "voltar" do Android

**Arquivo:** `Mobile/App.js`

**Problema:** no Android, apertar "voltar" fecha o app em vez de voltar de tela. Importar `BackHandler` de `react-native` e adicionar (junto dos outros `useEffect`):

```js
// Botão voltar do Android: fecha o menu, volta de detalhe/formulário ou volta à lista
useEffect(() => {
  if (!token) return undefined;

  const sub = BackHandler.addEventListener('hardwareBackPress', () => {
    if (menuAberto) {
      setMenuAberto(false);
      return true; // true = nós tratamos, o app não fecha
    }
    if (screen === 'detail' || screen === 'form') {
      setSelectedQuest(null);
      setScreen('list');
      return true;
    }
    if (screen !== 'list') {
      setScreen('list');
      return true;
    }
    return false; // já está na lista: comportamento normal (sair do app)
  });

  return () => sub.remove();
}, [token, screen, menuAberto]);
```

---

## Commit 14 — Filtros iguais aos do site

**Arquivo:** `Mobile/src/screens/QuestListScreen.js`

O site filtra por vestibular, ano, conteúdo, pergunta e BNCC. O app só tinha uma busca de texto.

1. Trocar `const [busca, setBusca] = useState('');` por:

```js
const [filtros, setFiltros] = useState({
  busca: '', vestibular: '', ano: '', bncc: '', dificuldade: '',
});
const [mostrarFiltros, setMostrarFiltros] = useState(false);

const alterarFiltro = (campo, valor) =>
  setFiltros((anterior) => ({ ...anterior, [campo]: valor }));

const limparFiltros = () =>
  setFiltros({ busca: '', vestibular: '', ano: '', bncc: '', dificuldade: '' });
```

2. Trocar **todo** o `const questoesFiltradas = ...` por:

```js
// true se o termo estiver vazio ou aparecer dentro do valor (sem diferenciar maiúscula)
const contem = (valor, termo) =>
  !termo.trim() ||
  (valor != null && String(valor).toLowerCase().includes(termo.trim().toLowerCase()));

const questoesFiltradas = questoes.filter(
  (item) =>
    (contem(item.enunciado, filtros.busca) || contem(item.nome_conteudo, filtros.busca)) &&
    contem(item.nome_vest, filtros.vestibular) &&
    contem(item.ano_prova, filtros.ano) &&
    contem(item.bncc, filtros.bncc) &&
    (!filtros.dificuldade || item.dificuldade === filtros.dificuldade)
);
```

3. No JSX, o `TextInput` de busca passa a usar `value={filtros.busca}` e `onChangeText={(t) => alterarFiltro('busca', t)}`. Logo **abaixo** dele adicionar:

```jsx
<TouchableOpacity onPress={() => setMostrarFiltros((v) => !v)}>
  <Text style={styles.filtroLink}>
    {mostrarFiltros ? '▲ Esconder filtros' : '▼ Mais filtros'}
  </Text>
</TouchableOpacity>

{mostrarFiltros ? (
  <View style={{ gap: 10 }}>
    <TextInput style={styles.searchInput} placeholder="Vestibular (ex: ENEM)"
      placeholderTextColor="#94a3b8" value={filtros.vestibular}
      onChangeText={(t) => alterarFiltro('vestibular', t)} />
    <TextInput style={styles.searchInput} placeholder="Ano (ex: 2024)"
      placeholderTextColor="#94a3b8" value={filtros.ano} keyboardType="numeric"
      onChangeText={(t) => alterarFiltro('ano', t)} />
    <TextInput style={styles.searchInput} placeholder="Código BNCC"
      placeholderTextColor="#94a3b8" value={filtros.bncc}
      onChangeText={(t) => alterarFiltro('bncc', t)} />

    <View style={styles.chipsRow}>
      {['Fácil', 'Média', 'Difícil'].map((nivel) => (
        <TouchableOpacity key={nivel}
          style={[styles.chip, filtros.dificuldade === nivel && styles.chipAtivo]}
          // tocar de novo no nível selecionado desmarca
          onPress={() => alterarFiltro('dificuldade', filtros.dificuldade === nivel ? '' : nivel)}>
          <Text style={[styles.chipTexto, filtros.dificuldade === nivel && styles.chipTextoAtivo]}>
            {nivel}
          </Text>
        </TouchableOpacity>
      ))}
    </View>

    <TouchableOpacity onPress={limparFiltros}>
      <Text style={styles.filtroLink}>Limpar filtros</Text>
    </TouchableOpacity>
  </View>
) : null}
```

4. Novos estilos:

```js
filtroLink: { color: '#00826e', fontWeight: '700', fontSize: 13, textAlign: 'center' },
chipsRow: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
chip: { backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#cbd5e1', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
chipAtivo: { backgroundColor: '#64b6ac', borderColor: '#00826e' },
chipTexto: { color: '#475569', fontSize: 13, fontWeight: '700' },
chipTextoAtivo: { color: '#ffffff' },
```

---

## Commit 15 — Dificuldade no card e contador

**Arquivo:** `Mobile/src/screens/QuestListScreen.js`

1. No `renderItem`, o rodapé do card (`cardFooter`) passa a ter três textos:

```jsx
<View style={styles.cardFooter}>
  <Text style={styles.footerText}>{item.nome_vest || 'Vestibular'}</Text>
  <Text style={styles.footerText}>{item.dificuldade || 'Nível'}</Text>
  <Text style={styles.footerText}>{item.ano_prova || 'Ano'}</Text>
</View>
```

2. Abaixo do bloco de filtros (dentro do `controls`), adicionar o contador:

```jsx
<Text style={styles.contador}>
  {questoesFiltradas.length} {questoesFiltradas.length === 1 ? 'questão encontrada' : 'questões encontradas'}
</Text>
```

3. Novo estilo: `contador: { fontSize: 12, color: '#5d737e', textAlign: 'center' },`

---

## Commit 16 — Confirmar antes de excluir

**Arquivo:** `Mobile/src/screens/QuestDetailScreen.js`

**Problema:** o botão excluía na hora, sem perguntar (o site pergunta). Atenção: `Alert.alert` **não funciona na web**, por isso o `if`.

1. Importar `Alert` e `Platform` de `react-native`.
2. Depois da função `handleDelete`, adicionar:

```js
// Pergunta antes de apagar (no navegador usa window.confirm; no celular usa Alert)
const confirmarExclusao = () => {
  const mensagem = 'Tem certeza que quer excluir essa pergunta? Não dá pra desfazer.';

  if (Platform.OS === 'web') {
    if (window.confirm(mensagem)) handleDelete();
    return;
  }

  Alert.alert('Excluir pergunta', mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Excluir', style: 'destructive', onPress: handleDelete },
  ]);
};
```

3. No botão de excluir, trocar `onPress={handleDelete}` por `onPress={confirmarExclusao}`.

---

## Commit 17 — Relação com o ENEM no detalhe

**Arquivo:** `Mobile/src/screens/QuestDetailScreen.js`

O formulário e o banco guardam `rel_enem`, mas o app nunca mostrava. Dentro do `badgesRow`, logo depois do badge do BNCC, adicionar:

```jsx
{quest.rel_enem ? (
  <View style={styles.badgePrimary}>
    <Text style={styles.badgePrimaryText}>ENEM: {quest.rel_enem}</Text>
  </View>
) : null}
```

---

## Commit 18 — Validação do formulário

**Arquivo:** `Mobile/src/screens/QuestFormScreen.js`

**Problemas:** (a) o banco só aceita ano entre 1900 e 2100 (`CHECK` no `schema.sql`), mas o app aceitava qualquer número e o erro só aparecia depois, vindo do servidor; (b) com o teclado aberto, o primeiro toque em um botão só fechava o teclado; (c) o teclado cobria os campos de baixo.

1. Na função `validar`, trocar o `if` do ano por:

```js
const ano = parseInt(anoProva, 10);
if (isNaN(ano) || ano < 1900 || ano > 2100) {
  novosErros.anoProva = 'Informe um ano entre 1900 e 2100.';
}
```

2. No `<ScrollView contentContainerStyle={styles.form}>` adicionar a propriedade `keyboardShouldPersistTaps="handled"`.
3. Importar `KeyboardAvoidingView` e `Platform` de `react-native` e envolver o `<ScrollView>` (somente ele, não a barra do topo):

```jsx
<KeyboardAvoidingView
  style={{ flex: 1 }}
  behavior={Platform.OS === 'ios' ? 'padding' : undefined}
>
  <ScrollView ...> ... </ScrollView>
</KeyboardAvoidingView>
```

---

## Commit 19 — SafeAreaView correto

**Arquivos:** `Mobile/package.json`, `Mobile/package-lock.json`, `Mobile/App.js`, `Mobile/src/components/SideMenu.js`

**Problema:** o `SafeAreaView` do React Native está obsoleto e **só funciona no iOS** — no Android o conteúdo pode ficar embaixo da barra de status.

1. `npx expo install react-native-safe-area-context`
2. Em `App.js`: remover `SafeAreaView` do import de `react-native` e adicionar:

```js
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
```

   e no `return` final do `App` envolver tudo com o provider:

```jsx
return (
  <SafeAreaProvider>
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      {renderContent()}
    </SafeAreaView>
  </SafeAreaProvider>
);
```

3. Em `SideMenu.js`: tirar `SafeAreaView` do import de `react-native` e adicionar `import { SafeAreaView } from 'react-native-safe-area-context';`.

---

## Commit 20 — README do Mobile

**Arquivo:** `Mobile/README.md`

Substituir por (salvar como UTF-8):

````markdown
# MAKAL Quest Mobile (Expo)

Aplicativo mobile do **Hub do Conhecimento**, feito com **React Native + Expo**, conectado à API em produção (`https://makal-projetof.vercel.app`).

## Como rodar

```bash
npm install
npx expo start
```

- Pressione **`w`** no terminal (ou rode `npm run web`) para abrir no navegador.
- Ou escaneie o QR Code no aplicativo **Expo Go** no celular.

## Variável de ambiente (opcional)

Copie `.env.example` para `.env` e ajuste `EXPO_PUBLIC_API_URL` para usar outro backend (ex.: local). Sem isso, usa a API da Vercel.

## Telas (menu lateral ☰)

| Aba | Arquivo |
|---|---|
| Login | `src/screens/LoginScreen.js` |
| Home | `src/screens/HomeScreen.js` |
| Questões (lista, filtros) | `src/screens/QuestListScreen.js` |
| Detalhe da questão | `src/screens/QuestDetailScreen.js` |
| Novo card (somente admin) | `src/screens/QuestFormScreen.js` |
| Sobre | `src/screens/SobreScreen.js` |
| Nossa Equipe | `src/screens/EquipeScreen.js` |

## Estrutura

```
Mobile/
├── App.js                  # controla login e troca de telas
├── assets/imgs/            # fotos da equipe
└── src/
    ├── components/         # Footer.js, SideMenu.js
    ├── config/api.js       # chamadas à API
    ├── screens/            # telas
    ├── theme/colors.js     # cores do tema
    └── utils/storage.js    # guarda a sessão (login)
```
````

---

## Checklist final (antes de mandar o último commit)

- [ ] `npx expo start` abre sem erros e o login funciona.
- [ ] O menu ☰ mostra: Home, Questões, Sobre, Nossa Equipe e Sair.
- [ ] O footer aparece no fim de todas as telas logadas.
- [ ] Fechar e abrir o app mantém o usuário logado.
- [ ] Como admin: criar e excluir (com confirmação) um card funciona.
- [ ] Os filtros da lista funcionam e o contador atualiza.
