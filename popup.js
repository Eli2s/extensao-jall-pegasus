document.addEventListener('DOMContentLoaded', () => {
    const statusText = document.getElementById('statusText');
    const listCount = document.getElementById('listCount');
    const dataInfo = document.getElementById('dataInfo');
    const btnClear = document.getElementById('btnClear');
    const btnOpenJall = document.getElementById('btnOpenJall');
    const btnOpenPegasus = document.getElementById('btnOpenPegasus');
    const msg = document.getElementById('msg');

    // Verificar dados armazenados ao abrir
    function checkStorage() {
        chrome.storage.local.get(['jallData'], (result) => {
            const data = result.jallData || {};
            const count = Object.keys(data).length;

            if (count > 0) {
                statusText.textContent = 'Dados prontos para uso';
                statusText.style.color = 'green';
                listCount.textContent = count;
                dataInfo.classList.remove('hidden');
            } else {
                statusText.textContent = 'Nenhum dado capturado';
                statusText.style.color = '#666';
                dataInfo.classList.add('hidden');
            }
        });
    }

    checkStorage();

    // Botão Limpar
    btnClear.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: "CLEAR_DATA" }, () => {
            msg.textContent = "Memória limpa!";
            checkStorage();
            setTimeout(() => msg.textContent = "", 2000);
        });
    });

    // Navegação rápida
    btnOpenJall.addEventListener('click', () => {
        chrome.tabs.create({ url: 'https://old.jall.com.br/web/monitoracao_courier_lista.do' });
    });

    btnOpenPegasus.addEventListener('click', () => {
        chrome.tabs.create({ url: 'https://pegasus.flashpegasus.com.br/FlashPegasus/pages/listas/baixarLista.xhtml' });
    });
});
