// Testes das máscaras — rode com: npm test
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/masks.js');

describe('Máscaras', () => {
  test('telefone fixo', () => assert.equal(M.formatPhone('1133334444'), '(11) 3333-4444'));
  test('telefone celular', () => assert.equal(M.formatPhone('98988887777'), '(98) 98888-7777'));
  test('telefone parcial', () => assert.equal(M.formatPhone('119'), '(11) 9'));
  test('telefone com letra fica como digitado', () => assert.equal(M.formatPhone('11a'), '11a'));
  test('telefone com 12 dígitos não é cortado', () => assert.equal(M.formatPhone('119876543210'), '119876543210'));
  test('CPF completo', () => assert.equal(M.formatCPF('52998224725'), '529.982.247-25'));
  test('CPF parcial', () => assert.equal(M.formatCPF('5299'), '529.9'));
  test('CPF com letra fica como digitado', () => assert.equal(M.formatCPF('529x'), '529x'));
  test('data completa', () => assert.equal(M.formatDate('15082004'), '15/08/2004'));
  test('data parcial', () => assert.equal(M.formatDate('150'), '15/0'));
  test('CEP', () => assert.equal(M.formatCEP('65000000'), '65000-000'));
  test('reformatar é idempotente', () => {
    assert.equal(M.formatPhone('(11) 98765-4321'), '(11) 98765-4321');
    assert.equal(M.formatCPF('529.982.247-25'), '529.982.247-25');
  });
});
