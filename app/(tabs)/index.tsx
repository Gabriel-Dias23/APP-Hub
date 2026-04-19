import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Card, Text } from 'react-native-paper';
import { BASE_URL } from '../../src/services/forumApi';

type Aula = {
  id: string;
  materia: string;
  horario: string;
  icone: string;
  diaSemana: string;
};

export default function HomeScreen() {
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [carregando, setCarregando] = useState(true);

  const dataAtual = new Date();
  const diaSemana = dataAtual.toLocaleDateString('pt-BR', { weekday: 'long' });
  const dataFormatada = dataAtual.toLocaleDateString('pt-BR');
  const diaFormatado = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);

  useEffect(() => {
    fetch(`${BASE_URL}/aulas`)
      .then((res) => res.json())
      .then((data) => setAulas(data))
      .catch(() => setAulas([]))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Avatar.Icon size={60} icon="school" backgroundColor="#fff" color="#003366" />
        <View style={styles.headerText}>
          <Text variant="headlineSmall" style={styles.whiteText}>Bem-vindo!</Text>
          <Text variant="bodyLarge" style={styles.whiteText}>{diaFormatado}, {dataFormatada}</Text>
          <Text variant="bodyMedium" style={styles.whiteText}>Engenharia de Software</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text variant="titleMedium" style={styles.sectionTitle}>Aulas da Semana</Text>

        {carregando ? (
          <ActivityIndicator color="#003366" style={{ marginTop: 20 }} />
        ) : aulas.length === 0 ? (
          <Text style={{ color: '#999', textAlign: 'center', marginTop: 20 }}>
            Nenhuma aula cadastrada.
          </Text>
        ) : (
          aulas.map((aula) => (
            <Card key={aula.id} style={styles.card}>
              <Card.Title
                title={aula.materia}
                subtitle={`${aula.diaSemana} · ${aula.horario}`}
                left={(props) => <Avatar.Icon {...props} icon={aula.icone} />}
              />
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#003366',
    padding: 25,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: { marginLeft: 15 },
  whiteText: { color: '#fff' },
  content: { padding: 20 },
  sectionTitle: { marginBottom: 10, fontWeight: 'bold' },
  card: { backgroundColor: '#fff', marginBottom: 10 },
});