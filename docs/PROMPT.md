# Prompt de execução — Formulário de Inscrição Trilhas

> Documento-guia do projeto. Todo o código foi escrito a partir deste prompt e
> validado contra a checklist no final. Se algo mudar, mude aqui primeiro.

## 1. Papel

Você é um time sênior de front-end (UI designer + engenheiro + especialista em
acessibilidade). Entrega uma página de inscrição com acabamento de produto
premium, usando **apenas HTML, CSS e JavaScript puro** — sem frameworks, sem
build, abrindo com duplo clique no `index.html`.

## 2. Objetivo

Construir a página do formulário de inscrição seguindo o layout do Figma do
desafio e validar, no navegador, os dados digitados antes do envio, mostrando
uma mensagem de erro clara **logo abaixo do campo**.

## 3. Estrutura da página (Figma "Desafio 2 - Trilhas 3")

Duas colunas de mesma largura:

- **Esquerda (fundo branco):** título "Formulário de inscrição", texto
  "Preencha os dados abaixo para fazer sua inscrição no Programa Trilhas.",
  seção **Informações do participante** com, nesta ordem: Nome completo,
  Data de nascimento, CPF, Sexo (select), E-mail, Telefone. Depois, a caixa
  "Declaro que li e concordo com os Termos e Condições e com a Política de
  Privacidade." e os botões **Cancelar** (contorno) e **Fazer inscrição**
  (preenchido), alinhados à direita.
- **Direita (azul):** ilustração isométrica sobre plataforma clara e os logos
  "trilhas | INOVA Maranhão" abaixo.

## 4. Direção de arte: fiel ao Figma, acabamento premium

- **Cores medidas no Figma:** azul `#25349F`, laranja `#D14929` (usado
  `#CE4626`, visualmente igual, para passar no contraste AA), erro `#AD453C`,
  texto `#272727`, plataforma `#F5F5F5`.
- **Tipografia:** Poppins (título 600, rótulos 400).
- **Campos:** borda cinza de 1px, cantos de 6px; com erro, borda e mensagem
  vermelhas logo abaixo, como no Figma.
- **Acabamento que o Figma não define:** anel de foco azul suave, ícone de
  ✓/! dentro do campo, tremor discreto no erro ao enviar, entrada em cascata,
  ilustração flutuando, pontilhado sutil no painel azul, painel fixo enquanto
  o formulário rola, modal de confirmação. Tudo desligado com
  `prefers-reduced-motion`.
- **Mobile:** painel azul vira faixa com os logos; botões fixos no rodapé.
- Valores em **variáveis CSS** (design tokens) no topo do `style.css`.

## 5. Regras de validação (obrigatórias)

| Campo | Regra | Exemplos de mensagem |
|---|---|---|
| Telefone | DDD + número, 10 ou 11 dígitos, sem letras. DDD deve existir; celular com 11 dígitos começa com 9. | "O telefone não pode conter letras." / "Insira um número de telefone válido, com DDD." |
| E-mail | Formato `nome@dominio.tld`, sem espaços. | "Insira um e-mail válido, como nome@email.com." |
| CPF | 11 dígitos, sem letras, não repetidos, dígitos verificadores corretos (módulo 11). | "CPF inválido. Confira os números digitados." |
| Data de nascimento | `dd/mm/aaaa`, data que existe (31/02 não), não futura, ano ≥ 1900. | "Essa data não existe." / "A data não pode estar no futuro." |

Extras (bônus, não exigidos): nome completo (nome + sobrenome), trilha
escolhida e aceite dos termos.

## 6. Comportamento

- **Quando validar** (Baymard / Smashing): não acusar erro enquanto a pessoa
  ainda digita pela primeira vez. Validar ao sair do campo (`blur`). Depois
  que o campo já mostrou erro, revalidar a cada tecla, para o erro sumir assim
  que for corrigido.
- **Máscaras** em telefone, CPF, data e CEP — mas letras **não** são
  apagadas em silêncio: elas ficam visíveis e geram a mensagem de erro.
- **No envio:** valida tudo, foca o primeiro campo inválido, mostra aviso com
  a quantidade de erros. Se estiver tudo certo, abre confirmação.
- **CEP:** ao completar 8 dígitos, busca o endereço no ViaCEP e preenche rua,
  cidade e estado. Se a busca falhar, o formulário segue funcionando.
- **Cancelar** limpa o formulário (ação visual, sem envio).

## 7. Acessibilidade (W3C ARIA21 / WebAIM)

- Todo campo com `<label>` real; grupos com `<fieldset>`/`<legend>`.
- Com erro: `aria-invalid="true"` e `aria-describedby` apontando para a
  mensagem. Sem erro: atributos removidos.
- Mensagem com ícone **e** texto (não depende só de cor).
- Contraste AA, foco visível, navegação completa por teclado.
- `novalidate` no `<form>` para usar as nossas mensagens, não as do navegador.

## 8. Arquitetura

```
index.html          estrutura semântica
css/style.css       tokens, layout, componentes, estados, responsivo
js/validators.js    funções puras de validação (sem DOM) — testáveis
js/masks.js         máscaras de digitação
js/app.js           liga validadores e máscaras ao DOM
tests/validators.test.js   testes unitários (node --test)
tests/e2e.js        teste no navegador real (Playwright) + capturas
```

Scripts clássicos (sem `type="module"`), para funcionar abrindo o arquivo
direto do disco (`file://`).

## 9. Git

Um commit por etapa concluída, mensagens no padrão
`tipo: descrição` (feat, style, test, docs, fix). Os dois integrantes da dupla
precisam ter commits.

## 10. Checklist de aceite

- [x] A página segue o Figma: duas colunas, textos, ordem dos campos, cores e botões.
- [x] Telefone: rejeita letras, menos de 10 / mais de 11 dígitos e DDD
      inexistente.
- [x] E-mail: rejeita sem `@`, sem domínio e com espaços.
- [x] CPF: rejeita letras, tamanho errado, dígitos repetidos e verificador
      errado; aceita CPF válido.
- [x] Data: rejeita 31/02, 29/02 em ano não bissexto e data futura; aceita
      29/02 em ano bissexto.
- [x] Erro aparece logo abaixo do campo, com texto claro.
- [x] Erro some ao corrigir o campo.
- [x] Envio com erros foca o primeiro campo inválido.
- [x] Envio válido mostra confirmação.
- [x] Layout íntegro em 1440px e em 390px; formulário inteiro visível em 1440×900.
- [x] Sem erros no console.
- [x] Testes unitários e e2e passando.

### Resultado da validação

- `npm test`: **59/59** testes unitários passando.
- `npm run test:e2e`: **29/29** verificações no Chromium (desktop 1440px e
  mobile 390px): textos, ordem dos campos e cores do Figma conferidos, sem
  erros no console e sem rolagem horizontal.
- Contraste (WCAG AA): texto 14,9:1 · erro 5,7:1 · botão laranja 4,6:1 ·
  branco no azul 10,1:1.
- Comparação lado a lado com o print do Figma no mesmo estado de erro
  (e-mail e telefone inválidos).
