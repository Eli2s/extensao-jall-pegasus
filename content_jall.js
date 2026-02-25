// content_jall.js
// Injetado em old.jall.com.br
// v6.0 - Logic: IF NOT "ENTREGA" THEN "DEVOLVIDO"

console.log("Jall2Pegasus: Content Script Jall carregado v6 (Simplificado).");

function createFloatingPanel() {
    if (document.getElementById("j2p-panel")) return;
    const panel = document.createElement("div");
    panel.id = "j2p-panel";
    panel.style.cssText = "position: fixed; top: 10px; right: 10px; background: white; padding: 0; border: 2px solid #dc3545; border-radius: 8px; z-index: 9999; box-shadow: 0 4px 6px rgba(0,0,0,0.1); font-family: sans-serif; width: 300px; display: flex; flex-direction: column;";
    const header = document.createElement("div");
    header.style.cssText = "background: #dc3545; color: white; padding: 10px; cursor: move; border-top-left-radius: 6px; border-top-right-radius: 6px; font-weight: bold; display: flex; justify-content: space-between; align-items: center; user-select: none;";
    header.innerHTML = `<span>Jall Extractor (V6)</span><button id="j2p-btnMinimize" style="background:none; border:none; color:white; cursor:pointer; font-size:18px; line-height:1;" title="Expandir">+</button>`;
    const body = document.createElement("div");
    body.id = "j2p-body";
    body.style.padding = "15px";
    body.style.display = "none";
    const status = document.createElement("div");
    status.id = "j2p-status";
    status.innerText = "Lógica: !ENTREGA = DEVOLVIMENTO";
    status.style.cssText = "font-size:12px; margin-bottom:10px; color:#555; max-height:200px; overflow-y:auto; border:1px solid #eee; padding:5px;";
    const btnExtract = document.createElement("button");
    btnExtract.innerText = "Extrair Selecionados";
    btnExtract.style.cssText = "background: #28a745; color: white; border: none; padding: 10px; border-radius: 4px; cursor: pointer; width: 100%; font-weight: bold;";
    btnExtract.onclick = runExtraction;
    body.appendChild(status);
    body.appendChild(btnExtract);
    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);
    makeDraggable(panel, header);
    document.getElementById("j2p-btnMinimize").addEventListener("click", () => {
        const bodyEl = document.getElementById("j2p-body");
        const btn = document.getElementById("j2p-btnMinimize");
        if (bodyEl.style.display === "none") { bodyEl.style.display = "block"; btn.innerText = "−"; btn.title = "Minimizar"; }
        else { bodyEl.style.display = "none"; btn.innerText = "+"; btn.title = "Expandir"; }
    });
}

function makeDraggable(el, handle) {
    let isDragging = false, startX, startY, initialLeft, initialTop;
    handle.onmousedown = function (e) {
        if (e.target.tagName === 'BUTTON') return;
        e.preventDefault(); isDragging = true;
        startX = e.clientX; startY = e.clientY;
        const rect = el.getBoundingClientRect(); initialLeft = rect.left; initialTop = rect.top;
        el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.left = initialLeft + "px"; el.style.top = initialTop + "px";
        handle.style.cursor = "grabbing";
    };
    document.addEventListener('mouseup', () => { isDragging = false; handle.style.cursor = "move"; });
    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        el.style.top = (initialTop + (e.clientY - startY)) + "px";
        el.style.left = (initialLeft + (e.clientX - startX)) + "px";
    });
}

function updateStatus(msg, type = "normal") {
    const el = document.getElementById("j2p-status");
    if (el) {
        if (type !== 'replace') el.innerHTML += `<div style="margin-bottom:2px; border-bottom:1px dashed #ccc;">${msg}</div>`;
        else el.innerHTML = msg;
        el.scrollTop = el.scrollHeight;
    }
}

function injectCheckboxes() {
    if (document.querySelector(".j2p-checkbox")) return;
    const tables = Array.from(document.querySelectorAll("table"));
    let targetTable = tables.find(t => t.innerText.includes("Imei") && t.innerText.includes("Courier"));
    if (!targetTable) {
        const sorted = [...tables].sort((a, b) => b.querySelectorAll("tr").length - a.querySelectorAll("tr").length);
        if (sorted.length > 0 && sorted[0].querySelectorAll("tr").length > 3) targetTable = sorted[0];
    }
    if (!targetTable) { updateStatus("Tabela não encontrada.", "error"); return; }
    const rows = targetTable.querySelectorAll("tr");
    rows.forEach((tr) => {
        if (tr.style.display === "none") return;
        const text = tr.innerText.toLowerCase();
        if (tr.querySelector("th") || (text.includes("lista") && text.includes("imei"))) {
            if (!tr.querySelector(".j2p-header")) {
                const th = document.createElement("th");
                th.innerText = "SEL"; th.className = "j2p-header"; th.style.backgroundColor = "#ffcccc";
                tr.insertBefore(th, tr.children[0]);
            }
        } else {
            if (tr.querySelectorAll("td").length < 4) return;
            if (tr.querySelector(".j2p-checkbox")) return;
            const td = document.createElement("td");
            const cb = document.createElement("input");
            cb.type = "checkbox"; cb.className = "j2p-checkbox"; cb.style.transform = "scale(1.3)";
            td.appendChild(cb);
            tr.insertBefore(td, tr.children[0]);
            tr.addEventListener("click", (e) => { if (e.target !== cb && e.target.tagName !== "A") cb.checked = !cb.checked; });
        }
    });
}

async function fetchDetails(url) {
    try {
        const res = await fetch(url);
        const text = await res.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, "text/html");
        const tables = Array.from(doc.querySelectorAll("table"));
        const detailTable = tables.sort((a, b) => b.querySelectorAll("tr").length - a.querySelectorAll("tr").length)[0];
        if (!detailTable) return { entregues: [], devolvidos: [], log: "Sem tabela" };
        const rows = detailTable.querySelectorAll("tr");
        const entregues = [];
        const devolvidos = [];
        let rowCount = 0;
        let motivoColumnIndex = -1;
        const headerRow = detailTable.querySelector("tr");
        if (headerRow) {
            headerRow.querySelectorAll("th").forEach((th, index) => {
                const thText = th.innerText.toLowerCase().trim();
                if (thText.includes("motivo") || thText.includes("devolução") || thText.includes("parentesc")) motivoColumnIndex = index;
            });
        }
        if (motivoColumnIndex === -1) {
            for (const tr of rows) {
                const cells = tr.querySelectorAll("td, th");
                for (let i = 0; i < cells.length; i++) {
                    const cellText = cells[i].innerText.toLowerCase().trim();
                    if (cellText.includes("motivo") || cellText.includes("devolução") || cellText.includes("parentesc")) {
                        motivoColumnIndex = i; break;
                    }
                }
                if (motivoColumnIndex !== -1) break;
            }
        }
        rows.forEach(tr => {
            if (tr.querySelector("th")) return;
            const rowText = tr.innerText.toLowerCase();
            if (rowText.includes("tipo baixa") || rowText.includes("hawb") && rowText.includes("cliente")) return;
            const fullText = tr.innerText.trim();
            if (!fullText) return;
            const hawbMatch = fullText.match(/\b\d{9,12}\b/);
            if (hawbMatch) {
                const hawb = hawbMatch[0];
                if (fullText.toLowerCase().includes("entrega")) {
                    entregues.push(hawb);
                } else {
                    let motivo = "Não informado";
                    const cells = tr.querySelectorAll("td");
                    if (motivoColumnIndex !== -1 && cells.length > motivoColumnIndex) {
                        const motivoText = cells[motivoColumnIndex]?.innerText.trim();
                        if (motivoText && motivoText.length > 0) motivo = motivoText;
                    }
                    devolvidos.push({ hawb, motivo });
                }
                rowCount++;
            }
        });
        return { entregues, devolvidos, rowCount };
    } catch (e) {
        return { entregues: [], devolvidos: [], log: e.message };
    }
}

async function runExtraction() {
    const checkboxes = document.querySelectorAll(".j2p-checkbox:checked");
    if (checkboxes.length === 0) { updateStatus("Marque uma lista.", "replace"); return; }
    updateStatus("", "replace");
    const extracao = {};
    for (const cb of checkboxes) {
        const tr = cb.closest("tr");
        const tds = tr.querySelectorAll("td");
        const linkEl = tds[1].querySelector("a");
        const idLista = tds[1].innerText.trim();
        const courier = tds[4]?.innerText?.trim() || "Courier";
        updateStatus(`<b>Lista ${idLista}</b><br>Lendo detalhes...`);
        if (linkEl && linkEl.href) {
            const resultado = await fetchDetails(linkEl.href);
            updateStatus(`Resumo:<br><span style="color:green">ENTREGUES: ${resultado.entregues.length}</span><br><span style="color:red">DEVOLVIDOS: ${resultado.devolvidos.length}</span>`);
            extracao[idLista] = { courier, entregues: resultado.entregues, devolvidos: resultado.devolvidos };
        } else {
            updateStatus("Link não encontrado para a lista " + idLista);
        }
        updateStatus("----------------");
        await new Promise(r => setTimeout(r, 500));
    }
    chrome.runtime.sendMessage({ action: "SAVE_JALL_DATA", payload: extracao });
    updateStatus("<b>Concluído!</b> Vá para o Pegasus.");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { createFloatingPanel(); setTimeout(injectCheckboxes, 1000); });
} else {
    createFloatingPanel();
    setTimeout(injectCheckboxes, 1000);
}
