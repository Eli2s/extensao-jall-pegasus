// background.js - Service Worker
// Gerencia o estado central da automação (State Store)

// Listener para mensagens dos Content Scripts e Popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Background recebeu mensagem:", request);

  if (request.action === "SAVE_JALL_DATA") {
    const data = request.payload;
    
    // Salvar no storage local (persistente)
    chrome.storage.local.set({ 'jallData': data }, () => {
      console.log("Dados do Jall salvos com sucesso.", data);
      sendResponse({ status: "success", count: Object.keys(data).length });
    });
    return true; // Indica resposta assíncrona
  }

  if (request.action === "GET_JALL_DATA") {
    // Recuperar dados para o Pegasus
    chrome.storage.local.get(['jallData'], (result) => {
      console.log("Enviando dados para Pegasus:", result.jallData);
      sendResponse({ data: result.jallData || {} });
    });
    return true;
  }

  if (request.action === "CLEAR_DATA") {
    chrome.storage.local.remove(['jallData'], () => {
      sendResponse({ status: "cleared" });
    });
    return true;
  }
});
