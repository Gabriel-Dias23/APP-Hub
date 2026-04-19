import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ActivityIndicator,
  Avatar,
  Button,
  Card,
  Chip,
  Divider,
  FAB,
  IconButton,
  Surface,
  Text,
  TextInput,
} from 'react-native-paper';
import {
  Topico,
  adicionarComentario,
  criarTopico,
  getTopicos,
} from '../../src/services/forumApi';

// ─── Usuário logado (hardcoded por enquanto, troque depois pelo contexto de auth) ───
const USUARIO_LOGADO = 'Você';

export default function ForumScreen() {
  const [topicos, setTopicos] = useState<Topico[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  // Modal: Novo Tópico
  const [modalNovoTopico, setModalNovoTopico] = useState(false);
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novaDescricao, setNovaDescricao] = useState('');
  const [salvando, setSalvando] = useState(false);

  // Modal: Ver Tópico + Comentários
  const [topicoSelecionado, setTopicoSelecionado] = useState<Topico | null>(null);
  const [novoComentario, setNovoComentario] = useState('');
  const [enviandoComentario, setEnviandoComentario] = useState(false);

  // ──────────────────────────────────────────────
  // Carrega tópicos do json-server
  // ──────────────────────────────────────────────
  const carregarTopicos = useCallback(async () => {
    try {
      setErro(null);
      setCarregando(true);
      const dados = await getTopicos();
      setTopicos(dados);
    } catch {
      setErro('Não foi possível conectar ao servidor.\nVerifique se o json-server está rodando.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarTopicos();
  }, [carregarTopicos]);

  // ──────────────────────────────────────────────
  // Criar novo tópico
  // ──────────────────────────────────────────────
  const handleCriarTopico = async () => {
    if (!novoTitulo.trim() || !novaDescricao.trim()) {
      Alert.alert('Atenção', 'Preencha o título e a descrição.');
      return;
    }
    try {
      setSalvando(true);
      const criado = await criarTopico(novoTitulo.trim(), novaDescricao.trim(), USUARIO_LOGADO);
      setTopicos((prev) => [criado, ...prev]);
      setModalNovoTopico(false);
      setNovoTitulo('');
      setNovaDescricao('');
    } catch {
      Alert.alert('Erro', 'Não foi possível criar o tópico. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  // ──────────────────────────────────────────────
  // Adicionar comentário
  // ──────────────────────────────────────────────
  const handleEnviarComentario = async () => {
    if (!topicoSelecionado || !novoComentario.trim()) return;
    try {
      setEnviandoComentario(true);
      const atualizado = await adicionarComentario(
        topicoSelecionado.id,
        novoComentario.trim(),
        USUARIO_LOGADO
      );
      // Atualiza o tópico na lista e no modal
      setTopicoSelecionado(atualizado);
      setTopicos((prev) =>
        prev.map((t) => (t.id === atualizado.id ? atualizado : t))
      );
      setNovoComentario('');
    } catch {
      Alert.alert('Erro', 'Não foi possível enviar o comentário.');
    } finally {
      setEnviandoComentario(false);
    }
  };

  // ──────────────────────────────────────────────
  // Renderização: Estado de erro
  // ──────────────────────────────────────────────
  if (erro) {
    return (
      <View style={styles.centrado}>
        <Avatar.Icon icon="wifi-off" size={64} style={{ backgroundColor: '#ffebee' }} color="#d32f2f" />
        <Text style={styles.erroTexto}>{erro}</Text>
        <Button mode="contained" onPress={carregarTopicos} style={{ marginTop: 16, backgroundColor: '#003366' }}>
          Tentar novamente
        </Button>
      </View>
    );
  }

  // ──────────────────────────────────────────────
  // Renderização: Carregando
  // ──────────────────────────────────────────────
  if (carregando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#003366" />
        <Text style={{ marginTop: 12, color: '#666' }}>Carregando tópicos...</Text>
      </View>
    );
  }

  // ──────────────────────────────────────────────
  // Render principal
  // ──────────────────────────────────────────────
  return (
    <View style={styles.container}>
      {/* Lista de tópicos */}
      <FlatList
        data={topicos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 12, paddingBottom: 80 }}
        ListEmptyComponent={
          <View style={styles.centrado}>
            <Text style={{ color: '#999', marginTop: 40 }}>
              Nenhum tópico ainda. Seja o primeiro a perguntar! 🎓
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setTopicoSelecionado(item)} activeOpacity={0.85}>
            <Card style={styles.card}>
              <Card.Title
                title={item.titulo}
                subtitle={`Por: ${item.autor} · ${item.data}`}
                left={(props) => (
                  <Avatar.Icon {...props} icon="forum" backgroundColor="#e3f0ff" color="#003366" />
                )}
              />
              <Card.Content>
                <Text variant="bodyMedium" numberOfLines={2} style={{ color: '#444' }}>
                  {item.descricao}
                </Text>
                <View style={styles.chipRow}>
                  <Chip icon="comment-outline" compact style={styles.chip}>
                    {item.comentarios.length} comentário{item.comentarios.length !== 1 ? 's' : ''}
                  </Chip>
                </View>
              </Card.Content>
            </Card>
          </TouchableOpacity>
        )}
      />

      {/* FAB - Novo tópico */}
      <FAB
        icon="plus"
        style={styles.fab}
        color="#fff"
        label="Novo tópico"
        onPress={() => setModalNovoTopico(true)}
      />

      {/* ──── Modal: Criar Novo Tópico ──── */}
      <Modal
        visible={modalNovoTopico}
        animationType="slide"
        transparent
        onRequestClose={() => setModalNovoTopico(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%' }}
          >
            <Surface style={styles.modalCard} elevation={4}>
              <View style={styles.modalHeader}>
                <Text variant="titleLarge" style={styles.modalTitulo}>Novo Tópico</Text>
                <IconButton icon="close" onPress={() => setModalNovoTopico(false)} />
              </View>

              <TextInput
                label="Título"
                value={novoTitulo}
                onChangeText={setNovoTitulo}
                mode="outlined"
                style={styles.inputModal}
                maxLength={100}
              />

              <TextInput
                label="Descrição / Dúvida"
                value={novaDescricao}
                onChangeText={setNovaDescricao}
                mode="outlined"
                multiline
                numberOfLines={4}
                style={[styles.inputModal, { minHeight: 100 }]}
              />

              <Button
                mode="contained"
                onPress={handleCriarTopico}
                loading={salvando}
                disabled={salvando}
                style={{ backgroundColor: '#003366', marginTop: 8 }}
                contentStyle={{ height: 48 }}
              >
                Publicar Tópico
              </Button>
            </Surface>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* ──── Modal: Ver Tópico + Comentários ──── */}
      <Modal
        visible={!!topicoSelecionado}
        animationType="slide"
        transparent
        onRequestClose={() => setTopicoSelecionado(null)}
      >
        <View style={styles.modalOverlay}>
          <Surface style={[styles.modalCard, styles.modalGrande]} elevation={4}>
            {/* Cabeçalho */}
            <View style={styles.modalHeader}>
              <Text variant="titleMedium" style={[styles.modalTitulo, { flex: 1 }]} numberOfLines={2}>
                {topicoSelecionado?.titulo}
              </Text>
              <IconButton icon="close" onPress={() => setTopicoSelecionado(null)} />
            </View>

            <Text style={styles.metaTexto}>
              Por: {topicoSelecionado?.autor} · {topicoSelecionado?.data}
            </Text>

            <Text style={styles.descricaoTexto}>{topicoSelecionado?.descricao}</Text>

            <Divider style={{ marginVertical: 12 }} />

            <Text variant="labelLarge" style={{ color: '#003366', marginBottom: 8 }}>
              💬 Comentários ({topicoSelecionado?.comentarios.length})
            </Text>

            {/* Lista de comentários */}
            <ScrollView style={styles.comentariosScroll}>
              {topicoSelecionado?.comentarios.length === 0 && (
                <Text style={{ color: '#999', textAlign: 'center', paddingVertical: 16 }}>
                  Nenhum comentário ainda. Seja o primeiro!
                </Text>
              )}
              {topicoSelecionado?.comentarios.map((c) => (
                <View key={c.id} style={styles.comentarioItem}>
                  <Avatar.Text size={32} label={c.autor.charAt(0).toUpperCase()} style={{ backgroundColor: '#003366' }} />
                  <View style={styles.comentarioTextoContainer}>
                    <Text style={styles.comentarioAutor}>{c.autor}</Text>
                    <Text style={styles.comentarioTexto}>{c.texto}</Text>
                    <Text style={styles.comentarioData}>{c.data}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>

            <Divider style={{ marginVertical: 8 }} />

            {/* Input novo comentário */}
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <View style={styles.comentarioInputRow}>
                <TextInput
                  label="Escreva um comentário..."
                  value={novoComentario}
                  onChangeText={setNovoComentario}
                  mode="outlined"
                  style={{ flex: 1 }}
                  dense
                />
                <IconButton
                  icon="send"
                  mode="contained"
                  containerColor="#003366"
                  iconColor="#fff"
                  size={22}
                  onPress={handleEnviarComentario}
                  disabled={enviandoComentario || !novoComentario.trim()}
                  loading={enviandoComentario}
                />
              </View>
            </KeyboardAvoidingView>
          </Surface>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  centrado: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { marginBottom: 12, borderRadius: 12 },
  chipRow: { flexDirection: 'row', marginTop: 8, gap: 8 },
  chip: { backgroundColor: '#e3f0ff' },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#003366',
  },
  erroTexto: {
    color: '#d32f2f',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
  },

  // Modais
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: '#fff',
  },
  modalGrande: {
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitulo: {
    fontWeight: 'bold',
    color: '#003366',
  },
  inputModal: {
    marginBottom: 12,
  },
  metaTexto: {
    color: '#888',
    fontSize: 12,
    marginBottom: 8,
  },
  descricaoTexto: {
    color: '#333',
    lineHeight: 22,
  },
  comentariosScroll: {
    maxHeight: 260,
  },
  comentarioItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 10,
  },
  comentarioTextoContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 10,
  },
  comentarioAutor: {
    fontWeight: 'bold',
    color: '#003366',
    fontSize: 13,
  },
  comentarioTexto: {
    color: '#333',
    marginTop: 2,
    lineHeight: 20,
  },
  comentarioData: {
    color: '#aaa',
    fontSize: 11,
    marginTop: 4,
  },
  comentarioInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});