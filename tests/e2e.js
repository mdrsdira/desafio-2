/**
 * Teste no navegador real (Chromium + Playwright).
 * Abre o index.html direto do disco, testa a checklist do docs/PROMPT.md
 * e salva capturas em tests/screenshots/ (fora do git).
 *
 * Rode com: npm run test:e2e   (precisa do pacote "playwright")
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const SHOTS = path.resolve(__dirname, 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

let passed = 0;
let failed = 0;
async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failed++;
    console.log(`  ✗ ${name}\n      ${err.message}`);
  }
}
function expect(cond, msg) { if (!cond) throw new Error(msg); }

async function openPage(browser, viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, locale: 'pt-BR' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800); // animações de entrada
  return { page, errors, context };
}

const errorText = (page, id) => page.locator(`#${id}-erro`).innerText();
const isInvalid = (page, id) => page.locator(`#${id}`).getAttribute('aria-invalid');

async function typeAndBlur(page, id, value) {
  await page.fill(`#${id}`, '');
  await page.type(`#${id}`, value, { delay: 5 });
  await page.locator(`#${id}`).blur();
  await page.waitForTimeout(300);
}

async function errorIsBelow(page, id) {
  const input = await page.locator(`#${id}`).boundingBox();
  const err = await page.locator(`#${id}-erro`).boundingBox();
  const gap = err.y - (input.y + input.height);
  return gap >= 0 && gap < 16;
}

(async () => {
  const browser = await chromium.launch();

  console.log('\nDesktop 1440px');
  const { page, errors, context } = await openPage(browser, { width: 1440, height: 900 });
  await page.screenshot({ path: path.join(SHOTS, '01-desktop.png') });

  await check('página carrega sem erros no console', async () => {
    expect(errors.length === 0, errors.join(' | '));
  });

  await check('textos e campos iguais ao Figma', async () => {
    expect(await page.getByRole('heading', { level: 1, name: 'Formulário de inscrição' }).count() === 1, 'título');
    expect(await page.getByText('Preencha os dados abaixo para fazer sua inscrição no Programa Trilhas.').count() === 1, 'subtítulo');
    expect(await page.getByText('Informações do participante').count() === 1, 'seção');
    const labels = await page.locator('.field__label').allInnerTexts();
    const expected = ['Nome completo', 'Data de nascimento', 'CPF', 'Sexo', 'E-mail', 'Telefone'];
    expect(JSON.stringify(labels) === JSON.stringify(expected), `ordem dos campos: ${labels.join(', ')}`);
    expect(await page.getByText('Termos e Condições').count() === 1, 'link termos');
    expect(await page.getByText('Política de Privacidade').count() === 1, 'link política');
    expect(await page.getByRole('button', { name: 'Cancelar' }).count() === 1, 'Cancelar');
    expect(await page.getByRole('button', { name: 'Fazer inscrição' }).count() === 1, 'Fazer inscrição');
  });

  await check('cores do Figma: painel azul e botão laranja', async () => {
    const blue = await page.locator('.art-side').evaluate((el) => getComputedStyle(el).backgroundColor);
    const orange = await page.locator('.actions .btn--primary').evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(blue === 'rgb(37, 52, 159)', `azul ${blue}`);
    expect(orange === 'rgb(206, 70, 38)', `laranja ${orange}`);
  });

  await check('layout em duas colunas (form à esquerda, ilustração à direita)', async () => {
    const f = await page.locator('.form-side').boundingBox();
    const a = await page.locator('.art-side').boundingBox();
    expect(f.x < a.x && Math.abs(f.width - a.width) < 2, `form ${f.width} / arte ${a.width}`);
    const img = await page.locator('.art-side__img').evaluate((i) => i.complete && i.naturalWidth > 0);
    expect(img, 'ilustração não carregou');
  });

  await check('não acusa erro enquanto digita pela primeira vez', async () => {
    await page.fill('#email', '');
    await page.type('#email', 'nome', { delay: 5 });
    expect(await isInvalid(page, 'email') === null, 'acusou erro cedo demais');
    await page.fill('#email', '');
    await page.locator('#email').blur();
  });

  // Telefone ---------------------------------------------------------------
  await check('telefone "9888" (exemplo do enunciado) mostra erro abaixo do campo', async () => {
    await typeAndBlur(page, 'telefone', '9888');
    expect(await isInvalid(page, 'telefone') === 'true', 'aria-invalid não foi marcado');
    const msg = await errorText(page, 'telefone');
    expect(/Insira um número de telefone válido/.test(msg), `mensagem: "${msg}"`);
    expect(await errorIsBelow(page, 'telefone'), 'erro não está logo abaixo do campo');
    expect((await page.locator('#telefone').getAttribute('aria-describedby')) === 'telefone-erro', 'aria-describedby');
    const border = await page.locator('#telefone').evaluate((el) => getComputedStyle(el).borderColor);
    expect(border === 'rgb(173, 69, 60)', `borda ${border}`);
  });

  await check('telefone com letra mostra erro na hora', async () => {
    await page.fill('#telefone', '');
    await page.type('#telefone', '11a', { delay: 5 });
    await page.waitForTimeout(100);
    expect(/letras/.test(await errorText(page, 'telefone')), 'não avisou sobre letras');
  });

  await check('telefone: erro some ao corrigir e máscara formata', async () => {
    await page.fill('#telefone', '');
    await page.type('#telefone', '98988887777', { delay: 5 });
    await page.waitForTimeout(100);
    expect(await page.inputValue('#telefone') === '(98) 98888-7777', `máscara: ${await page.inputValue('#telefone')}`);
    expect(await isInvalid(page, 'telefone') === null, 'erro não sumiu');
    expect(await page.locator('#telefone').getAttribute('aria-describedby') === null, 'aria-describedby ficou sobrando');
  });

  await check('telefone com DDD inexistente', async () => {
    await typeAndBlur(page, 'telefone', '2098765432');
    expect(/DDD 20/.test(await errorText(page, 'telefone')), await errorText(page, 'telefone'));
  });

  // E-mail -----------------------------------------------------------------
  for (const [value, re] of [['nome@', /domínio/], ['nomeemail.com', /@/], ['nome@email', /válido/]]) {
    await check(`e-mail "${value}" é recusado`, async () => {
      await typeAndBlur(page, 'email', value);
      expect(re.test(await errorText(page, 'email')), await errorText(page, 'email'));
    });
  }
  await check('e-mail válido é aceito', async () => {
    await typeAndBlur(page, 'email', 'maria.silva@email.com');
    expect(await isInvalid(page, 'email') === null, await errorText(page, 'email'));
  });

  // CPF --------------------------------------------------------------------
  await check('CPF com verificador errado é recusado', async () => {
    await typeAndBlur(page, 'cpf', '11144477736');
    expect(await page.inputValue('#cpf') === '111.444.777-36', 'máscara do CPF');
    expect(/inválido/.test(await errorText(page, 'cpf')), await errorText(page, 'cpf'));
  });
  await check('CPF do exemplo do Figma (123.456.789-00) é recusado', async () => {
    await typeAndBlur(page, 'cpf', '12345678900');
    expect(/inválido/.test(await errorText(page, 'cpf')), await errorText(page, 'cpf'));
  });
  await check('CPF com todos os dígitos iguais é recusado', async () => {
    await typeAndBlur(page, 'cpf', '11111111111');
    expect(/iguais/.test(await errorText(page, 'cpf')), await errorText(page, 'cpf'));
  });
  await check('CPF com letra é recusado', async () => {
    await typeAndBlur(page, 'cpf', '123abc');
    expect(/letras/.test(await errorText(page, 'cpf')), await errorText(page, 'cpf'));
  });
  await check('CPF válido é aceito', async () => {
    await typeAndBlur(page, 'cpf', '52998224725');
    expect(await isInvalid(page, 'cpf') === null, await errorText(page, 'cpf'));
  });

  // Data -------------------------------------------------------------------
  await check('data 31/02 é recusada', async () => {
    await typeAndBlur(page, 'nascimento', '31022005');
    expect(await page.inputValue('#nascimento') === '31/02/2005', 'máscara da data');
    expect(/não existe/.test(await errorText(page, 'nascimento')), await errorText(page, 'nascimento'));
  });
  await check('data no futuro é recusada', async () => {
    const y = new Date().getFullYear() + 1;
    await typeAndBlur(page, 'nascimento', `0101${y}`);
    expect(/futuro/.test(await errorText(page, 'nascimento')), await errorText(page, 'nascimento'));
  });
  await check('29/02/2000 (bissexto) é aceita', async () => {
    await typeAndBlur(page, 'nascimento', '29022000');
    expect(await isInvalid(page, 'nascimento') === null, await errorText(page, 'nascimento'));
  });

  // Mesmo estado de erro mostrado no Figma (e-mail e telefone)
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.waitForTimeout(150);
  await typeAndBlur(page, 'nome', 'Maria Silva');
  await typeAndBlur(page, 'nascimento', '06052000');
  await typeAndBlur(page, 'cpf', '52998224725');
  await page.selectOption('#sexo', 'Feminino');
  await typeAndBlur(page, 'email', 'mariasilva@gmail');
  await typeAndBlur(page, 'telefone', '9888');
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, '02-desktop-estado-do-figma.png') });

  // Envio com erros --------------------------------------------------------
  await check('enviar vazio foca o primeiro erro e mostra aviso', async () => {
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await page.waitForTimeout(150);
    expect(await page.locator('[aria-invalid="true"]').count() === 0, 'Cancelar não limpou os erros');
    await page.getByRole('button', { name: 'Fazer inscrição' }).click();
    await page.waitForTimeout(500);
    const focused = await page.evaluate(() => document.activeElement.id);
    expect(focused === 'nome', `foco em #${focused}`);
    const toast = await page.locator('[data-toast-text]').innerText();
    expect(/6 campos/.test(toast), `aviso: "${toast}"`);
    expect(await page.locator('[aria-invalid="true"]').count() === 6, 'esperava 6 campos com aria-invalid');
  });
  await page.screenshot({ path: path.join(SHOTS, '03-desktop-envio-vazio.png') });

  // Envio válido -----------------------------------------------------------
  await check('formulário válido abre a confirmação', async () => {
    await typeAndBlur(page, 'nome', 'Maria Silva');
    await typeAndBlur(page, 'nascimento', '06052000');
    await typeAndBlur(page, 'cpf', '52998224725');
    await page.selectOption('#sexo', 'Feminino');
    await typeAndBlur(page, 'email', 'maria.silva@email.com');
    await typeAndBlur(page, 'telefone', '98988887777');
    await page.locator('label.check').click({ position: { x: 5, y: 8 } });
    await page.waitForTimeout(200);
    expect(await page.locator('#termos').isChecked(), 'checkbox não marcou');
    await page.getByRole('button', { name: 'Fazer inscrição' }).click();
    await page.waitForTimeout(800);
    expect(await page.locator('#sucesso').evaluate((d) => d.open), 'modal não abriu');
    expect(await page.locator('[data-success-name]').innerText() === 'Maria', 'nome no modal');
  });
  await page.screenshot({ path: path.join(SHOTS, '04-confirmacao.png') });

  await check('concluir limpa o formulário', async () => {
    await page.getByRole('button', { name: 'Concluir' }).click();
    await page.waitForTimeout(300);
    expect(await page.inputValue('#nome') === '', 'nome não foi limpo');
  });

  await check('nenhum erro no console durante todo o fluxo', async () => {
    expect(errors.length === 0, errors.join(' | '));
  });
  await context.close();

  // Mobile -----------------------------------------------------------------
  console.log('\nMobile 390px');
  const m = await openPage(browser, { width: 390, height: 844 });
  await m.page.screenshot({ path: path.join(SHOTS, '05-mobile.png') });

  await check('mobile: sem rolagem horizontal', async () => {
    const overflow = await m.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow <= 0, `transborda ${overflow}px`);
  });
  await check('mobile: faixa azul com logos acima do formulário', async () => {
    const a = await m.page.locator('.art-side').boundingBox();
    const f = await m.page.locator('.form-side').boundingBox();
    expect(a.y < f.y && a.height < 120, `faixa em y=${a.y}, altura ${a.height}`);
  });
  await check('mobile: erro abaixo do campo', async () => {
    await typeAndBlur(m.page, 'telefone', '9888');
    expect(await errorIsBelow(m.page, 'telefone'), 'erro fora do lugar');
  });
  await m.page.getByRole('button', { name: 'Fazer inscrição' }).click();
  await m.page.waitForTimeout(900);
  await m.page.screenshot({ path: path.join(SHOTS, '06-mobile-erros.png') });
  await check('mobile: sem erros no console', async () => {
    expect(m.errors.length === 0, m.errors.join(' | '));
  });
  await m.context.close();

  await browser.close();
  console.log(`\n${passed} passaram, ${failed} falharam\n`);
  process.exit(failed ? 1 : 0);
})();
