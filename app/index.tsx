import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Button, Surface, Text, TextInput } from 'react-native-paper';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Erro', 'Por favor, insira o e-mail e a senha.');
      return;
    }

    const API_BASE_URL =
      (Constants.manifest && (Constants.manifest as any).extra?.API_BASE_URL) ||
      'http://localhost:3001';

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      if (!res.ok) {
        Alert.alert('Acesso Negado', 'E-mail ou senha incorretos.');
        return;
      }

      const data = await res.json();
      const token = data?.accessToken || data?.token;
      if (!token) {
        Alert.alert('Erro', 'Resposta de autenticação inválida.');
        return;
      }

      await SecureStore.setItemAsync('accessToken', token);
      router.replace('/(tabs)/' as any);
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Erro no login');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <Surface style={styles.loginCard} elevation={2}>
        <Text variant="headlineMedium" style={styles.title}>Hub Acadêmico</Text>
        <Text style={styles.subtitle}>Acesse sua conta universitária</Text>

        <TextInput
          label="E-mail ou RA"
          value={email}
          onChangeText={setEmail}
          mode="outlined"
          style={styles.input}
          keyboardType="email-address"
        />

        <TextInput
          label="Senha"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
          mode="outlined"
          style={styles.input}
        />

        <Button
          mode="contained"
          onPress={handleLogin}
          style={styles.button}
          contentStyle={{ height: 50 }}
        >
          Entrar
        </Button>

        <Button onPress={() => {}} textColor="#666">
          Esqueci minha senha
        </Button>
      </Surface>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  loginCard: {
    padding: 25,
    borderRadius: 15,
    backgroundColor: '#fff',
  },
  title: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#003366',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 10,
    borderRadius: 8,
    backgroundColor: '#003366',
  },
});