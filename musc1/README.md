# Cifras (musc1)

App Android feito com **React Native + Expo (SDK 58)** para ler, transpor e projetar cifras guardadas em arquivos `.txt` no próprio celular. Pensado para o ministério de louvor da igreja: o músico usa a cifra, e a mesma música pode ir para o telão em modo projeção.

## Telas

### Início
Logo, **Livro de Músicas** e **Configurações** (também pela engrenagem no canto). Mostra a versão do app.

### Configurações
- **Escolher / Trocar pasta**: abre o seletor de pastas do Android. O app lembra a pasta escolhida (fica salvo em `config-cifras.json`, na área interna do app).
- Mostra quantos arquivos `.txt` foram encontrados.
- **Esquecer esta pasta**: apaga essa escolha.

### Livro de Músicas
- Lista todos os `.txt` da pasta e das subpastas (até 3 níveis), em ordem alfabética.
- **Busca sem acentos** pelo título. Se o título não bater, procura **dentro da letra** e mostra o trecho encontrado.
- Puxe a lista para baixo para atualizar.

### Cifra
- **Cifra / Letra**: o modo "Letra" esconde as linhas de acordes, as tablaturas e os acordes `[entre colchetes]`.
- **Tom**: `− ½ tom` / `+ ½ tom`, troca entre ♯ e ♭, `Original`, e `Gravar`, que regrava o arquivo no tom atual.
- **Editar**: edita o texto e salva. Sempre grava em UTF-8, e arquivos antigos em ANSI/Windows-1252 são lidos corretamente.
- **A− / A+**: tamanho da fonte.
- **Projetar**: abre a tela de projeção com a letra da música.

### Projeção (telão)
Tela para ligar o celular no projetor ou na TV e mostrar a letra para a igreja.
- **Fundo preto e letra branca**, sem os acordes.
- A letra é dividida em **slides**: uma estrofe por slide. Estrofes longas são quebradas em blocos de até 4 linhas, em partes de tamanho parecido.
- A **fonte se ajusta sozinha** para ficar o maior possível sem quebrar as linhas. Funciona em pé ou deitado e respeita o recorte da câmera.
- **Toque na metade direita** para avançar e **na metade esquerda** para voltar.
- O título e o número do slide (ex.: `3/8`) aparecem no topo e somem depois de 3 segundos. Um toque mostra de novo.
- A **tela não apaga** durante a projeção.
- Para sair, toque em **✕ Sair** ou use o botão voltar do Android.

## Formato dos `.txt`
A linha de acordes fica acima da letra, em fonte monoespaçada:
```
Tom: G
Intro: G D Em C

G        D/F#     Em
Noite feliz, noite feliz
```
O app também aceita acordes no meio da letra: `[C]Noite [G/B]feliz`.

As cifras **não ficam neste repositório**. Elas ficam numa pasta do celular, escolhida em Configurações.

## Como rodar
1. `npm install`
2. `npx expo start` e abra no app **Expo Go** do celular (precisa ser a versão do Expo Go para SDK 58).

## Gerar o APK
O build é feito no EAS (Expo Application Services), com o perfil `preview` do `eas.json`, que gera um `.apk` para instalar direto no celular:
```
npm install -g eas-cli
eas build -p android --profile preview
```

## Estrutura
```
App.tsx                  navegação entre as telas
src/lib/chords.ts        detecção de acordes, transposição, modo letra
src/lib/decode.ts        leitura UTF-8 / Windows-1252
src/lib/slides.ts        divisão da letra em slides e busca por trecho
src/lib/storage.ts       pasta, lista, leitura e gravação (expo-file-system)
src/screens/             Inicial, Configuracoes, Musicas, Cifras, Projetor
src/components/          MenuButton
```
