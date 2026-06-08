import Constants from 'expo-constants';

export const BASE_URL =
  (Constants.manifest && (Constants.manifest as any).extra?.API_BASE_URL) ||
  'https://capsize-vendor-unboxed.ngrok-free.dev'; // ← sua URL do ngrok (fallback)

export type Comentario = {
  id: string;
  autor: string;
  texto: string;
  data: string;
};

export type Topico = {
  id: string;
  titulo: string;
  autor: string;
  data: string;
  descricao: string;
  comentarios: Comentario[];
};

export async function getTopicos(): Promise<Topico[]> {
  const res = await fetch(`${BASE_URL}/topicos`);
  if (!res.ok) throw new Error('Erro ao buscar tópicos');
  return res.json();
}

export async function getTopico(id: string): Promise<Topico> {
  const res = await fetch(`${BASE_URL}/topicos/${id}`);
  if (!res.ok) throw new Error('Tópico não encontrado');
  return res.json();
}

export async function criarTopico(
  titulo: string,
  descricao: string,
  autor: string
): Promise<Topico> {
  const novoTopico: Omit<Topico, 'id'> = {
    titulo,
    descricao,
    autor,
    data: new Date().toLocaleDateString('pt-BR'),
    comentarios: [],
  };

  const res = await fetch(`${BASE_URL}/topicos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(novoTopico),
  });

  if (!res.ok) throw new Error('Erro ao criar tópico');
  return res.json();
}

export async function adicionarComentario(
  topicoId: string,
  texto: string,
  autor: string
): Promise<Topico> {
  const topico = await getTopico(topicoId);

  const novoComentario: Comentario = {
    id: `c${Date.now()}`,
    autor,
    texto,
    data: new Date().toLocaleDateString('pt-BR'),
  };

  const res = await fetch(`${BASE_URL}/topicos/${topicoId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      comentarios: [...topico.comentarios, novoComentario],
    }),
  });

  if (!res.ok) throw new Error('Erro ao adicionar comentário');
  return res.json();
}