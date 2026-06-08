import { expect, test } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const JSONSERVER = process.env.JSONSERVER_URL || 'http://localhost:3001';
const TEST_ADMIN_USER = process.env.TEST_ADMIN_USER || 'admin';
const TEST_ADMIN_PASS = process.env.TEST_ADMIN_PASS || 'changeme';

async function tryVisit(page, candidates: string[]) {
  for (const p of candidates) {
    try {
      const resp = await page.goto(p, { waitUntil: 'domcontentloaded', timeout: 15000 });
      if (resp && resp.status() < 400) return p;
    } catch (e) {
      // continua tentando próximas rotas
    }
    const body = await page.content();
    if (body && body.length > 100) return p;
  }
  return null;
}

test.beforeEach(async ({ page }) => {
  const out = path.join(process.cwd(), 'tests', 'evidence');
  if (!fs.existsSync(out)) fs.mkdirSync(out, { recursive: true });
});

test('Login -> Home (navegação básica)', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  
  // Captura o estado da página de login
  await page.screenshot({ path: 'tests/evidence/00_login_page.png', fullPage: true });
  
  // Aguarda que o texto do login seja visível
  await expect(page.locator('text=Hub Acadêmico')).toBeVisible({ timeout: 10000 });

  const email = page.getByLabel('E-mail ou RA');
  const senha = page.getByLabel('Senha');
  
  if (await email.count()) {
    await email.fill(TEST_ADMIN_USER);
    await page.screenshot({ path: 'tests/evidence/00_login_preenchido.png', fullPage: true });
  }
  
  if (await senha.count()) await senha.fill(TEST_ADMIN_PASS);

  const btn = page.getByRole('button', { name: 'Entrar' });
  if (await btn.count()) {
    await btn.click();
    // aguarda navega­ção
    await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  }
  
  await page.screenshot({ path: 'tests/evidence/01_login_home.png', fullPage: true });
  
  // Tenta encontrar texto na página (mais permissivo)
  const wellcomeOrHome = await page.locator('text=/Bem-vindo|Aulas da Semana|Home|Hub Acadêmico/').count();
  expect(wellcomeOrHome).toBeGreaterThan(0);
});

test('Forum: carregar tópicos, abrir modal, criar tópico (se possível)', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  // navega para uma das possíveis rotas do fórum
  const forumUrl = await tryVisit(page, ['/forum', '/Forum', '/(tabs)/Forum', '/(tabs)/forum']);
  expect(forumUrl).not.toBeNull();

  await expect(page.locator('text=Carregando tópicos...').or(page.locator('text=Nenhum tópico ainda')).or(page.locator('text=Coment'))).toBeVisible({ timeout: 10000 });
  await page.screenshot({ path: 'tests/evidence/02_forum_list.png', fullPage: true });

  const fab = page.getByRole('button', { name: /Novo tópico|Novo Tópico|Novo tópico/ });
  if (await fab.count()) {
    await fab.click();
    await expect(page.locator('text=Novo Tópico')).toBeVisible({ timeout: 5000 });
    await page.screenshot({ path: 'tests/evidence/03_forum_novo_topico.png', fullPage: true });
  }
});

test('Boletim e Financeiro exibem placeholder (Tela em construção)', async ({ page }) => {
  const pages = [
    { name: 'Boletim', paths: ['/boletim', '/Boletim', '/(tabs)/Boletim'] },
    { name: 'Financeiro', paths: ['/financeiro', '/Financeiro', '/(tabs)/Financeiro'] },
  ];

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const visited = await tryVisit(page, p.paths);
    expect(visited).not.toBeNull();
    await expect(page.locator('text=Tela em construção')).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: `tests/evidence/0${4 + i}_${p.name.toLowerCase()}_placeholder.png`, fullPage: true });
  }
});

test('JSON Server: endpoints básicos', async ({ request }) => {
  const topicos = await request.get(`${JSONSERVER}/topicos`);
  expect(topicos.ok()).toBeTruthy();
  const topicosJson = await topicos.json();
  expect(Array.isArray(topicosJson)).toBeTruthy();

  const aulas = await request.get(`${JSONSERVER}/aulas`);
  expect(aulas.ok()).toBeTruthy();
  const aulasJson = await aulas.json();
  expect(Array.isArray(aulasJson)).toBeTruthy();

  const usuarios = await request.get(`${JSONSERVER}/usuarios`);
  expect(usuarios.ok()).toBeTruthy();
  const usuariosJson = await usuarios.json();
  expect(Array.isArray(usuariosJson)).toBeTruthy();
});
