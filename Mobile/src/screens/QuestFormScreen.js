// formulario para criar novo card de estudo (fica em mobile/src/screens/questformscreen.js)
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { apiFetch } from '../config/api';

const DIFICULDADES = ['Fácil', 'Média', 'Difícil'];

// valida os campos obrigatorios e envia para post /perguntas/completa com o token do admin
export default function QuestFormScreen({ token, onCancel, onSaved }) {
  const [nomeConteudo, setNomeConteudo] = useState('');
  const [nomeVest, setNomeVest] = useState('');
  const [anoProva, setAnoProva] = useState(String(new Date().getFullYear()));
  const [dificuldade, setDificuldade] = useState('Média');
  const [enunciado, setEnunciado] = useState('');
  const [comentario, setComentario] = useState('');
  const [materialApoio, setMaterialApoio] = useState('');
  const [bncc, setBncc] = useState('');
  const [relEnem, setRelEnem] = useState('');

  const [saving, setSaving] = useState(false);
  const [erros, setErros] = useState({});
  const [apiErro, setApiErro] = useState('');

  // confere os campos antes de enviar para o backend
  const validar = () => {
    const novosErros = {};
    if (!nomeConteudo.trim()) novosErros.nomeConteudo = 'Informe o conteúdo.';
    if (!nomeVest.trim()) novosErros.nomeVest = 'Informe o vestibular (máx. 10 letras).';
    if (!anoProva.trim() || isNaN(parseInt(anoProva, 10))) {
      novosErros.anoProva = 'Informe um ano válido.';
    }
    if (!enunciado.trim() || enunciado.trim().length < 10) {
      novosErros.enunciado = 'O enunciado deve ter pelo menos 10 caracteres.';
    }
    if (!comentario.trim()) novosErros.comentario = 'A resposta/comentário é obrigatória.';
    if (!bncc.trim()) novosErros.bncc = 'O código BNCC é obrigatório (máx. 10 letras).';

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  const handleSave = async () => {
    setApiErro('');
    if (!validar()) return;

    setSaving(true);
    try {
      await apiFetch('/perguntas/completa', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: JSON.stringify({
          nome_conteudo: nomeConteudo.trim(),
          nome_vest: nomeVest.trim(),
          ano_prova: parseInt(anoProva, 10),
          dificuldade,
          enunciado: enunciado.trim(),
          comentario: comentario.trim(),
          material_apoio: materialApoio.trim(),
          bncc: bncc.trim(),
          rel_enem: relEnem.trim(),
        }),
      });
      onSaved();
    } catch (error) {
      setApiErro(error.message || 'Falha ao salvar o card.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onCancel}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Novo Card de Estudo</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form}>
        {apiErro ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{apiErro}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Conteúdo / Matéria *</Text>
        <TextInput
          style={[styles.input, erros.nomeConteudo && styles.inputError]}
          placeholder="Ex: Realismo, Modernismo..."
          placeholderTextColor="#64748b"
          value={nomeConteudo}
          onChangeText={setNomeConteudo}
          editable={!saving}
        />
        {erros.nomeConteudo ? <Text style={styles.fieldError}>{erros.nomeConteudo}</Text> : null}

        <Text style={styles.label}>Vestibular * (máx. 10 caracteres)</Text>
        <TextInput
          style={[styles.input, erros.nomeVest && styles.inputError]}
          placeholder="Ex: ENEM, FUVEST"
          placeholderTextColor="#64748b"
          value={nomeVest}
          onChangeText={setNomeVest}
          maxLength={10}
          editable={!saving}
        />
        {erros.nomeVest ? <Text style={styles.fieldError}>{erros.nomeVest}</Text> : null}

        <Text style={styles.label}>Ano da Prova *</Text>
        <TextInput
          style={[styles.input, erros.anoProva && styles.inputError]}
          placeholder="Ex: 2024"
          placeholderTextColor="#64748b"
          value={anoProva}
          onChangeText={setAnoProva}
          keyboardType="numeric"
          maxLength={4}
          editable={!saving}
        />
        {erros.anoProva ? <Text style={styles.fieldError}>{erros.anoProva}</Text> : null}

        <Text style={styles.label}>Dificuldade *</Text>
        <View style={styles.chipsRow}>
          {DIFICULDADES.map((nivel) => (
            <TouchableOpacity
              key={nivel}
              style={[styles.chip, dificuldade === nivel && styles.chipSelected]}
              onPress={() => setDificuldade(nivel)}
            >
              <Text style={[styles.chipText, dificuldade === nivel && styles.chipTextSelected]}>
                {nivel}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Enunciado da Questão *</Text>
        <TextInput
          style={[styles.textArea, erros.enunciado && styles.inputError]}
          placeholder="Digite o enunciado completo..."
          placeholderTextColor="#64748b"
          value={enunciado}
          onChangeText={setEnunciado}
          multiline
          numberOfLines={4}
          editable={!saving}
        />
        {erros.enunciado ? <Text style={styles.fieldError}>{erros.enunciado}</Text> : null}

        <Text style={styles.label}>Resposta / Comentário *</Text>
        <TextInput
          style={[styles.textArea, erros.comentario && styles.inputError]}
          placeholder="Digite a explicação do especialista..."
          placeholderTextColor="#64748b"
          value={comentario}
          onChangeText={setComentario}
          multiline
          numberOfLines={3}
          editable={!saving}
        />
        {erros.comentario ? <Text style={styles.fieldError}>{erros.comentario}</Text> : null}

        <Text style={styles.label}>Código BNCC * (máx. 10 caracteres)</Text>
        <TextInput
          style={[styles.input, erros.bncc && styles.inputError]}
          placeholder="Ex: EM13LP01"
          placeholderTextColor="#64748b"
          value={bncc}
          onChangeText={setBncc}
          maxLength={10}
          editable={!saving}
        />
        {erros.bncc ? <Text style={styles.fieldError}>{erros.bncc}</Text> : null}

        <Text style={styles.label}>Material de Apoio (opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Link ou resumo extra..."
          placeholderTextColor="#64748b"
          value={materialApoio}
          onChangeText={setMaterialApoio}
          editable={!saving}
        />

        <Text style={styles.label}>Relação ENEM (opcional, máx. 10 caracteres)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 5"
          placeholderTextColor="#64748b"
          value={relEnem}
          onChangeText={setRelEnem}
          maxLength={10}
          editable={!saving}
        />

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <Text style={styles.saveBtnText}>Salvar Card</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  cancelText: {
    color: '#94a3b8',
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '700',
  },
  form: {
    padding: 16,
    paddingBottom: 36,
  },
  label: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  textArea: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    minHeight: 85,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  fieldError: {
    color: '#fca5a5',
    fontSize: 12,
    marginTop: 4,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  chipSelected: {
    backgroundColor: '#0284c7',
    borderColor: '#38bdf8',
  },
  chipText: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#ffffff',
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: '#0284c7',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 24,
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
