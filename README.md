# Programa Trilhas · Formulário de inscrição

Página de inscrição construída a partir do design do Figma do desafio, com
validação de **telefone, e-mail, CPF e data de nascimento** em JavaScript.
HTML, CSS e JavaScript puros: sem frameworks e sem build, basta abrir o
`index.html` no navegador.

![Página no desktop](docs/preview-desktop.jpg)

| Validação em ação | Mobile |
|---|---|
| ![Mensagens de erro abaixo dos campos](docs/preview-validacao.jpg) | ![Versão mobile](docs/preview-mobile.jpg) |

## Como rodar

Dê dois cliques no `index.html`, ou rode um servidor local:

```bash
npx serve .
```

## Layout (Figma)

- Duas colunas: formulário à esquerda, painel azul (`#25349F`) com
  ilustração e logos à direita. O painel fica fixo enquanto o formulário rola.
- Campos na ordem do Figma: nome completo, data de nascimento, CPF, sexo,
  e-mail e telefone; aceite dos termos; botões **Cancelar** e
  **Fazer inscrição**.
- Fonte Poppins, botões e links laranja, erro com borda e texto vermelhos
  logo abaixo do campo.
- No celular, o painel azul vira uma faixa com os logos e os botões ficam
  fixos no rodapé.

Cores, fonte, raios e alturas ficam em variáveis no topo do `css/style.css`
(seção **Tokens**).

## Regras de validação

| Campo | O que é conferido |
|---|---|
| **Telefone** | DDD + número, 10 ou 11 dígitos, sem letras. O DDD precisa existir e celular de 11 dígitos começa com 9. |
| **E-mail** | Formato `nome@dominio.com`, sem espaços, com um único `@`. |
| **CPF** | 11 números, sem letras, não pode ser todo igual (111.111.111-11) e os **dois dígitos verificadores** são calculados. |
| **Data de nascimento** | `dd/mm/aaaa`, data que existe (31/02 não; 29/02 só em ano bissexto) e que não está no futuro. |

Extras: nome e sobrenome, e aceite dos termos.

### Como o CPF é validado

1. Multiplica os 9 primeiros dígitos pelos pesos 10, 9, … 2 e soma.
2. Calcula o resto da soma por 11: se for menor que 2, o dígito é 0; senão, é `11 − resto`.
3. Repete com os 10 primeiros dígitos e pesos 11 … 2 para achar o 2º dígito.
4. Os dois dígitos calculados precisam ser iguais aos digitados.

## Experiência

- **Erro no momento certo:** nada de erro enquanto a pessoa digita pela
  primeira vez. A validação acontece ao sair do campo; depois do primeiro aviso,
  o campo é revalidado a cada tecla e a mensagem some assim que é corrigido.
- **Letras em campo numérico** geram aviso na hora. A máscara formata
  `(98) 98888-7777`, `529.982.247-25` e `15/08/2004`, mas nunca apaga letras
  em silêncio.
- **Ao enviar com erros:** foca o primeiro campo errado e mostra quantos faltam.
- **Envio correto:** abre uma confirmação; "Cancelar" limpa o formulário.
- **Acessível:** labels reais, `aria-invalid` e `aria-describedby` só enquanto
  há erro, foco visível, contraste AA e respeito a `prefers-reduced-motion`.

## Estrutura

```
index.html                 estrutura da página
css/style.css              tokens, layout, campos, erros, botões e responsivo
js/validators.js           regras de validação (funções puras, sem DOM)
js/masks.js                máscaras de digitação
js/app.js                  liga validação e máscaras à página
assets/                    ilustração, logo e favicon
tests/                     testes unitários e teste no navegador
tools/gerar-ilustracao.py  gera a ilustração isométrica em SVG
docs/PROMPT.md             prompt de execução e checklist de aceite
```

## Testes

```bash
npm test            # 59 testes unitários (Node 18+)
npm run test:e2e    # 29 verificações no Chromium (precisa do pacote playwright)
```

## Referências

- [Baymard: Inline form validation](https://baymard.com/blog/inline-form-validation)
- [Smashing Magazine: A complete guide to live validation UX](https://smashingmagazine.com/2022/09/inline-validation-web-forms-ux/)
- [W3C ARIA21: aria-invalid para indicar erro](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21)
- [WebAIM: Usable and accessible form validation](https://webaim.org/techniques/formvalidation/)
- [Dígito verificador do CPF](https://valorfinal.com.br/guia/digito-verificador-do-cpf)

## Dupla

| Integrante | GitHub |
|---|---|
| Paulo Victor Pimenta | `@usuario` |
| Indira Medeiros | `@usuario` |
