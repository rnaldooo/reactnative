# Cifras (musc1)

App Expo (SDK 58) para ler uma pasta de arquivos `.txt` com cifras no celular.

## O que faz
- **Escolher pasta**: abre o seletor de pastas do Android; o app lembra a pasta (`config-cifras.json` na pasta interna do app).
- **Lista**: todos os `.txt` da pasta e subpastas (até 3 níveis), com busca sem acentos. Puxe para baixo para atualizar.
- **Cifra / Letra**: "Letra" esconde linhas de acordes, tablaturas e acordes `[entre colchetes]`.
- **Tom**: `− ½ tom` / `+ ½ tom`, troca ♯/♭, `Original`, e `Gravar` (regrava o arquivo no tom atual).
- **Editar**: edita o texto original e salva (sempre em UTF-8; arquivos ANSI/Windows-1252 são lidos corretamente).
- Tamanho da fonte `A−` / `A+`.

## Formato dos .txt
Linha de acordes acima da letra, em fonte monoespaçada:
```
Tom: G
Intro: G D Em C

G        D/F#     Em
Noite feliz, noite feliz
```
Também aceita acordes no meio da letra: `[C]Noite [G/B]feliz`.

## Como rodar
1. Apague `node_modules` (se existir) e o arquivo antigo `yarn.lock`.
2. `npm install`
3. `npx expo start` e abra no app **Expo Go** do celular (precisa ser a versão do Expo Go para SDK 58).

## Arquivos
- `src/lib/chords.ts` – detecção de acordes, transposição, modo letra
- `src/lib/decode.ts` – leitura UTF-8 / Windows-1252
- `src/lib/storage.ts` – pasta, lista, leitura e gravação (expo-file-system)
- `src/screens/Inicial|Musicas|Cifras` – telas
- `_backup_original/` – cópia dos arquivos que existiam antes desta versão
