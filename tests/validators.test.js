// Testes unitários dos validadores — rode com: node --test tests/
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const V = require('../js/validators.js');

const valid = (r) => assert.equal(r.valid, true, `esperava válido, veio: ${r.message}`);
const invalid = (r, pattern) => {
  assert.equal(r.valid, false, 'esperava inválido');
  if (pattern) assert.match(r.message, pattern);
};

describe('Telefone', () => {
  test('aceita fixo com 10 dígitos', () => valid(V.validatePhone('(11) 3333-4444')));
  test('aceita celular com 11 dígitos', () => valid(V.validatePhone('(98) 98888-7777')));
  test('aceita só números', () => valid(V.validatePhone('11987654321')));
  test('rejeita vazio', () => invalid(V.validatePhone(''), /Informe/));
  test('rejeita letras', () => invalid(V.validatePhone('11 9888a-7777'), /letras/));
  test('rejeita curto (exemplo do enunciado: 9888)', () => invalid(V.validatePhone('9888'), /válido/));
  test('rejeita 12 dígitos', () => invalid(V.validatePhone('119876543210'), /a mais/));
  test('rejeita DDD inexistente', () => invalid(V.validatePhone('(20) 98765-4321'), /DDD 20/));
  test('rejeita celular de 11 dígitos sem 9', () => invalid(V.validatePhone('11887654321'), /começar com 9/));
  test('rejeita símbolos estranhos', () => invalid(V.validatePhone('11#98765432'), /apenas números/));
});

describe('E-mail', () => {
  test('aceita nome@email.com', () => valid(V.validateEmail('nome@email.com')));
  test('aceita subdomínio e +tag', () => valid(V.validateEmail('ana.souza+trilhas@mail.gov.br')));
  test('rejeita vazio', () => invalid(V.validateEmail(''), /Informe/));
  test('rejeita sem @', () => invalid(V.validateEmail('nome.email.com'), /@/));
  test('rejeita sem domínio', () => invalid(V.validateEmail('nome@'), /domínio/));
  test('rejeita sem nome', () => invalid(V.validateEmail('@email.com'), /antes do @/));
  test('rejeita sem TLD', () => invalid(V.validateEmail('nome@email'), /válido/));
  test('rejeita espaço', () => invalid(V.validateEmail('no me@email.com'), /espaços/));
  test('rejeita dois @', () => invalid(V.validateEmail('a@b@c.com'), /apenas um @/));
  test('rejeita pontos seguidos', () => invalid(V.validateEmail('a..b@email.com')));
});

describe('CPF', () => {
  test('aceita 111.444.777-35', () => valid(V.validateCPF('111.444.777-35')));
  test('aceita 123.456.789-09', () => valid(V.validateCPF('123.456.789-09')));
  test('aceita 52998224725 sem máscara', () => valid(V.validateCPF('52998224725')));
  test('rejeita vazio', () => invalid(V.validateCPF(''), /Informe/));
  test('rejeita letras', () => invalid(V.validateCPF('123.456.78a-09'), /letras/));
  test('rejeita 10 dígitos', () => invalid(V.validateCPF('1234567890'), /11 números/));
  test('rejeita todos iguais', () => invalid(V.validateCPF('111.111.111-11'), /iguais/));
  test('rejeita 1º verificador errado', () => invalid(V.validateCPF('111.444.777-45'), /inválido/));
  test('rejeita 2º verificador errado', () => invalid(V.validateCPF('111.444.777-36'), /inválido/));
  test('alterar qualquer dígito invalida', () => {
    const base = '52998224725';
    for (let i = 0; i < 11; i++) {
      const changed = base.slice(0, i) + ((Number(base[i]) + 1) % 10) + base.slice(i + 1);
      assert.equal(V.validateCPF(changed).valid, false, `aceitou ${changed}`);
    }
  });
});

describe('Data de nascimento', () => {
  const today = new Date(2026, 11, 5); // 05/12/2026

  test('aceita data comum', () => valid(V.validateBirthDate('15/08/2004', today)));
  test('aceita 29/02 em ano bissexto', () => valid(V.validateBirthDate('29/02/2000', today)));
  test('aceita hoje', () => valid(V.validateBirthDate('05/12/2026', today)));
  test('rejeita vazio', () => invalid(V.validateBirthDate('', today), /Informe/));
  test('rejeita 31/02 (exemplo do enunciado)', () => invalid(V.validateBirthDate('31/02/2005', today), /não existe/));
  test('rejeita 29/02 em ano não bissexto', () => invalid(V.validateBirthDate('29/02/2001', today), /bissexto/));
  test('rejeita 1900 como bissexto', () => invalid(V.validateBirthDate('29/02/1900', today), /bissexto/));
  test('rejeita 31/04', () => invalid(V.validateBirthDate('31/04/2000', today), /não tem dia 31/));
  test('rejeita mês 13', () => invalid(V.validateBirthDate('10/13/2000', today), /mês 13/));
  test('rejeita dia 00', () => invalid(V.validateBirthDate('00/05/2000', today), /não existe/));
  test('rejeita amanhã', () => invalid(V.validateBirthDate('06/12/2026', today), /futuro/));
  test('rejeita ano futuro', () => invalid(V.validateBirthDate('01/01/2030', today), /futuro/));
  test('rejeita formato incompleto', () => invalid(V.validateBirthDate('15/08/04', today), /dd\/mm\/aaaa/));
  test('rejeita antes de 1900', () => invalid(V.validateBirthDate('01/01/1899', today), /1900/));
});

describe('Nome completo (extra)', () => {
  test('aceita nome e sobrenome', () => valid(V.validateFullName('Ana Beatriz Souza')));
  test('rejeita só um nome', () => invalid(V.validateFullName('Ana'), /sobrenome/));
  test('rejeita números', () => invalid(V.validateFullName('Ana 2'), /números/));
});
