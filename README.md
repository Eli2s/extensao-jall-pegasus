# Jall2Pegasus — Automação de recebimento e custódia

Extensão do Chrome (Manifest V3) que leva os objetos monitorados no **Jall** para a baixa e a
custódia no **Pegasus (FlashPegasus)**, sem redigitação.

## Como funciona

1. No Jall (`old.jall.com.br`, tela de monitoração courier), um painel flutuante extrai os itens
   selecionados. Regra: o que **não** está como "ENTREGA" é tratado como **DEVOLVIDO**.
2. As listas extraídas ficam guardadas na extensão (`chrome.storage`).
3. No Pegasus (telas de criar/baixar lista e adicionar objeto à custódia), o script de conteúdo
   preenche os dados guardados.

O popup mostra o estado atual, quantas listas estão na memória e atalhos para abrir o Jall, abrir o
Pegasus e limpar a memória.

## Arquivos

| Arquivo              | Função                                                     |
|----------------------|------------------------------------------------------------|
| `manifest.json`      | Permissões, domínios e scripts de conteúdo                 |
| `background.js`      | Guarda, lê e limpa os dados extraídos                      |
| `content_jall.js`    | Painel de extração no Jall                                 |
| `content_pegasus.js` | Preenchimento no Pegasus — **⚠️ ausente no repositório**    |
| `popup.html/.js`     | Janela da extensão                                         |

> ⚠️ O `manifest.json` referencia `content_pegasus.js`, mas esse arquivo não foi versionado. Sem ele o
> Chrome recusa carregar a extensão. Envie o arquivo para o repositório a partir da cópia que está
> instalada no seu navegador.

## Instalação

1. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e selecione esta pasta.
