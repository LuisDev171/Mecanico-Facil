(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = Mec.esc, rs = Mec.rs, app = $("#app");
  var S = { tab: "oficina", oid: null, vid: null, form: null, ym: Mec.hoje().slice(0, 7), toastT: null };

  function k(v) { return "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function toast(m) { var t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(S.toastT); S.toastT = setTimeout(function () { t.hidden = true; }, 3500); }
  function marca(tab) { $$("#abas button").forEach(function (b) { if (b.dataset.tab === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); }
  function ir(tab) { S.tab = tab; S.oid = S.vid = S.form = null; marca(tab); pinta(); window.scrollTo(0, 0); }
  function topo() { window.scrollTo(0, 0); }
  function pinta() {
    $("#negocio").textContent = Mec.D().cfg.nome || "";
    if (S.form) return telaForm();
    if (S.oid) return telaOS(Mec.os(S.oid));
    if (S.vid) return telaVeiculo(Mec.veic(S.vid));
    ({ oficina: telaOficina, veiculos: telaVeiculos, mes: telaMes, ajustes: telaAjustes })[S.tab]();
  }
  function placa(v) { return '<span class="placa">' + esc(Mec.placaFmt(v.placa)) + '</span>'; }
  function tagSt(o) { return o.st === "pronta" ? '<span class="tag ok">Pronto</span>' : o.st === "aberta" ? '<span class="tag amb">Em serviço</span>' : o.st === "cancelada" ? '<span class="tag">Cancelada</span>' : o.pago ? '<span class="tag ok">Pago</span>' : '<span class="tag red">A receber</span>'; }
  function linhaOS(o, comVeic) {
    var v = Mec.veic(o.veic); if (!v) return "";
    var bt = o.st === "aberta" ? '<button type="button" class="mini" data-pronta="' + o.id + '" aria-label="Marcar ' + esc(v.modelo) + ' como pronto">Pronto</button>' : o.st === "pronta" ? '<button type="button" class="mini" data-entregue="' + o.id + '" aria-label="Marcar ' + esc(v.modelo) + ' como entregue">Entregue</button>' : "";
    return '<div class="row"><button type="button" class="item" data-os="' + o.id + '"><span class="tx"><b>' + (comVeic === false ? Mec.dataCurta(o.data) : esc(v.modelo) + placa(v)) + '</b><small>' + esc(o.serv) + '</small><small>' + (comVeic === false ? "" : esc(v.dono || "Sem nome") + " · ") + rs(Mec.total(o)) + '</small></span>' + (bt ? "" : tagSt(o)) + '</button>' + bt + '</div>';
  }

  /* ---------- Oficina ---------- */
  function telaOficina() {
    var ab = Mec.abertas(), rv = Mec.revisoes(15), m = Mec.mes(Mec.hoje().slice(0, 7)), vazio = !Mec.D().os.length;
    app.innerHTML = '<section class="cards"><div class="num"><b>' + ab.length + '</b><span>na oficina</span></div><div class="num ' + (Mec.totalReceber() ? "bad" : "") + '"><b>' + k(Mec.totalReceber()) + '</b><span>a receber</span></div><div class="num ok"><b>' + k(m.fat) + '</b><span>faturado no mês</span></div></section>' +
      '<div class="topo2"><h1>Oficina</h1><button type="button" class="btn primary" data-nova>Nova ordem</button></div>' +
      (vazio ? '<div class="vazio"><b>Comece abrindo uma ordem de serviço</b><p>Anote a placa, o serviço e o valor, ou veja o app com exemplos.</p><div class="bt" style="justify-content:center"><button type="button" class="btn primary" data-nova>Nova ordem</button><button type="button" class="btn" data-demo>Ver com exemplos</button></div></div>' :
        (ab.length ? '<h2 class="sec">Na oficina</h2>' + ab.map(function (o) { return linhaOS(o); }).join("") : '<div class="vazio"><p>Nenhum carro na oficina agora.</p></div>') +
        (rv.length ? '<h2 class="sec">Revisões para avisar</h2>' + rv.map(function (r) { var l = Mec.linkRevisao(r); return '<div class="row"><button type="button" class="item" data-veic="' + r.v.id + '"><span class="tx"><b>' + esc(r.v.modelo) + placa(r.v) + '</b><small>' + esc(r.v.dono || "Sem nome") + ' · revisão ' + (r.atrasada ? "venceu " : "") + Mec.dataCurta(r.data) + '</small></span>' + '' + '</button>' + (l ? '<a class="mini" target="_blank" rel="noopener" href="' + esc(l) + '">Avisar</a>' : '') + '</div>'; }).join("") : ""));
  }

  /* ---------- Ordem ---------- */
  function telaOS(o) {
    if (!o) { S.oid = null; return pinta(); }
    var v = Mec.veic(o.veic), ac = "", lp = o.st === "pronta" ? Mec.linkPronto(o) : "";
    if (o.st === "aberta") ac = '<button type="button" class="btn primary" data-st="pronta">Serviço pronto</button><button type="button" class="btn" data-st="cancelada">Cancelar ordem</button>';
    else if (o.st === "pronta") ac = '<button type="button" class="btn primary" data-st="entregue">Entregue ao cliente</button>' + (lp ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(lp) + '">Avisar que está pronto</a>' : '') + '<button type="button" class="btn leve" data-st="aberta">Voltar para em serviço</button>';
    else if (o.st === "entregue") ac = '<button type="button" class="btn ' + (o.pago ? "" : "primary") + '" data-pago="' + (o.pago ? 0 : 1) + '">' + (o.pago ? "Pago (desfazer)" : "Marcar como pago") + '</button><button type="button" class="btn leve" data-st="pronta">Voltar para pronto</button>';
    else ac = '<button type="button" class="btn" data-st="aberta">Reabrir ordem</button>';
    app.innerHTML = '<div class="bar"><button type="button" class="btn" data-voltar>← Voltar</button></div>' +
      '<section class="bloco cab"><div class="topo2"><h1>' + esc(v.modelo) + '</h1>' + tagSt(o) + '</div><p>' + esc(v.dono || "Sem nome") + placa(v) + '</p><p>' + esc(o.serv) + '</p><p>' + Mec.dataBr(o.data) + (o.km ? " · " + o.km.toLocaleString("pt-BR") + " km" : "") + '</p><p class="sal">' + rs(Mec.total(o)) + '</p><p>Peças ' + rs(o.pecas) + ' · Mão de obra ' + rs(o.mao) + '</p>' + (o.rev ? '<p>Próxima revisão: ' + Mec.dataBr(o.rev) + '</p>' : '') + (o.obs ? '<p>' + esc(o.obs) + '</p>' : '') + '<button type="button" class="btn leve" style="margin-top:10px" data-veic="' + v.id + '">Ver veículo</button></section>' +
      '<div class="acoes">' + ac + '</div>' +
      '<section class="bloco"><h2>Ajustar ordem</h2><form id="fEdit" autocomplete="off"><label>Serviço<input id="e-s" maxlength="120" value="' + esc(o.serv) + '"></label><div class="dupla"><label>Peças (R$)<input id="e-p" inputmode="decimal" value="' + (o.pecas ? String(o.pecas).replace(".", ",") : "") + '"></label><label>Mão de obra (R$)<input id="e-m" inputmode="decimal" value="' + (o.mao ? String(o.mao).replace(".", ",") : "") + '"></label></div><div class="dupla"><label>Data<input id="e-d" type="date" value="' + o.data + '"></label><label>Km<input id="e-k" inputmode="numeric" value="' + (o.km || "") + '"></label></div><label>Observação<input id="e-o" maxlength="300" value="' + esc(o.obs) + '"></label><p class="erro" id="erro" role="alert"></p><button class="btn block" type="submit">Salvar</button></form></section>' +
      '<div class="acoes"><button type="button" class="btn leve perigo" data-delos>Excluir ordem</button></div>';
  }
  function telaForm() {
    var f = S.form, v = f.placa ? Mec.veicPorPlaca(f.placa) : null;
    app.innerHTML = '<form id="fOS" novalidate autocomplete="off"><div class="bar"><button type="button" class="btn" data-cancel>← Cancelar</button></div><section class="bloco"><h2>Nova ordem de serviço</h2>' +
      '<label>Placa<input id="o-pl" maxlength="8" value="' + esc(v ? Mec.placaFmt(v.placa) : (f.placa || "")) + '" placeholder="ABC1D23" style="text-transform:uppercase"></label><label>Modelo<input id="o-mo" maxlength="40" value="' + esc(v ? v.modelo : "") + '" placeholder="Gol 1.0, Honda CG 160"></label>' +
      '<label>Dono<input id="o-do" maxlength="60" value="' + esc(v ? v.dono : "") + '"></label><label>WhatsApp<input id="o-te" inputmode="tel" value="' + esc(v ? Mec.maskFone(v.tel) : "") + '" placeholder="(12) 99999-9999"></label>' +
      '<label>Serviço<input id="o-sv" maxlength="120" placeholder="Troca de óleo, freios, revisão"></label><div class="dupla"><label>Peças (R$)<input id="o-pe" inputmode="decimal"></label><label>Mão de obra (R$)<input id="o-ma" inputmode="decimal"></label></div><div class="prev" id="prev">Total: R$ 0,00</div>' +
      '<div class="dupla"><label>Data<input id="o-da" type="date" value="' + Mec.hoje() + '"></label><label>Km do veículo<input id="o-km" inputmode="numeric"></label></div><label>Avisar da próxima revisão<select id="o-rv"><option value="0">Não avisar</option><option value="3">Em 3 meses</option><option value="6">Em 6 meses</option><option value="12">Em 12 meses</option></select></label>' +
      '<label>Observação<input id="o-ob" maxlength="300" placeholder="opcional"></label><p class="erro" id="erro" role="alert"></p><button class="btn primary block" type="submit">Abrir ordem</button></section></form>';
  }
  function previa() { var p = $("#prev"); if (p) p.textContent = "Total: " + rs(Mec.num($("#o-pe").value) + Mec.num($("#o-ma").value)); }

  /* ---------- Veículos ---------- */
  function telaVeiculos() {
    var l = Mec.D().veic.slice().sort(function (a, b) { return a.modelo.localeCompare(b.modelo, "pt-BR"); });
    app.innerHTML = '<div class="topo2"><h1>Veículos</h1><button type="button" class="btn primary" data-nova>Nova ordem</button></div>' +
      (l.length ? l.map(function (v) { var d = Mec.deve(v.id); return '<button type="button" class="item" data-veic="' + v.id + '"><span class="tx"><b>' + esc(v.modelo) + placa(v) + '</b><small>' + esc(v.dono || "Sem nome") + ' · ' + Mec.doVeic(v.id).length + ' serviço(s)</small></span>' + (d > 0 ? '<span class="tag red">Deve ' + k(d) + '</span>' : '') + '</button>'; }).join("") : '<div class="vazio"><b>Nenhum veículo cadastrado</b><p>Ele entra automaticamente quando você abre a primeira ordem.</p><button type="button" class="btn primary" data-nova>Nova ordem</button></div>');
  }
  function telaVeiculo(v) {
    if (!v) { S.vid = null; return pinta(); }
    var l = Mec.doVeic(v.id), d = Mec.deve(v.id), cob = Mec.linkCobranca(v);
    app.innerHTML = '<div class="bar"><button type="button" class="btn" data-voltar>← Voltar</button></div>' +
      '<section class="bloco cab"><h1>' + esc(v.modelo) + placa(v) + '</h1><p>' + esc(v.dono || "Sem nome") + '</p>' + (v.tel ? '<p>' + esc(Mec.maskFone(v.tel)) + '</p>' : '') + (d > 0 ? '<p class="sal" style="color:var(--bad)">A receber: ' + rs(d) + '</p>' : '<p class="dica">Nada em aberto.</p>') + '</section>' +
      '<div class="acoes"><button type="button" class="btn primary" data-nova="' + v.placa + '">Nova ordem</button>' + (cob ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(cob) + '">Cobrar no WhatsApp</a>' : '') + (d > 0 ? '<button type="button" class="btn" data-quitar>Marcar tudo como pago</button>' : '') + '</div>' +
      '<section class="bloco"><h2>Histórico</h2>' + l.map(function (o) { return linhaOS(o, false); }).join("") + '</section>' +
      '<section class="bloco"><h2>Dados do dono</h2><form id="fVeic" autocomplete="off"><label>Nome<input id="v-d" maxlength="60" value="' + esc(v.dono) + '"></label><label>WhatsApp<input id="v-t" inputmode="tel" value="' + esc(Mec.maskFone(v.tel)) + '"></label><button class="btn block" type="submit">Salvar</button></form></section>' +
      '<div class="acoes"><button type="button" class="btn leve perigo" data-delveic>Excluir veículo e histórico</button></div>';
  }

  /* ---------- Mês ---------- */
  function telaMes() {
    var m = Mec.mes(S.ym), ac = Mec.acerto();
    app.innerHTML = '<div class="mesnav"><button type="button" class="btn" data-mes="-1" aria-label="Mês anterior">‹</button><b>' + Mec.mesNome(S.ym) + '</b><button type="button" class="btn" data-mes="1" aria-label="Próximo mês">›</button></div>' +
      '<section class="cards"><div class="num ok"><b>' + k(m.fat) + '</b><span>faturado</span></div><div class="num"><b>' + m.n + '</b><span>serviços entregues</span></div><div class="num"><b>' + k(m.ticket) + '</b><span>ticket médio</span></div></section>' +
      '<section class="bloco"><div class="linha"><span>Já recebido</span><b>' + rs(m.rec) + '</b></div><div class="linha"><span>Ainda a receber (do mês)</span><b>' + rs(m.fat - m.rec) + '</b></div><div class="linha"><span>Em peças</span><b>' + rs(m.pecas) + '</b></div><div class="linha"><span>Em mão de obra</span><b>' + rs(m.mao) + '</b></div></section>' +
      '<h2 class="sec' + (ac.length ? " bad" : "") + '">A receber de clientes</h2>' + (ac.length ? ac.map(function (x) { return '<button type="button" class="item" data-veic="' + x.v.id + '"><span class="tx"><b>' + esc(x.v.modelo) + placa(x.v) + '</b><small>' + esc(x.v.dono || "Sem nome") + ' · ' + x.n + (x.n === 1 ? " serviço" : " serviços") + '</small></span><b>' + k(x.t) + '</b></button>'; }).join("") : '<div class="vazio"><p>Ninguém está devendo.</p></div>');
  }
  function telaAjustes() {
    var c = Mec.D().cfg;
    app.innerHTML = '<section class="bloco"><h2>Sua oficina</h2><form id="fCfg" autocomplete="off"><label>Nome da oficina<input id="c-n" value="' + esc(c.nome) + '" placeholder="Oficina do Beto"></label><label>WhatsApp<input id="c-t" inputmode="tel" value="' + esc(Mec.maskFone(c.tel)) + '"></label><button class="btn primary block" type="submit">Salvar</button></form></section>' +
      '<section class="bloco"><h2>Dados</h2><div class="grupo"><button type="button" class="btn" data-demo>Carregar exemplos</button><button type="button" class="btn" data-exp>Baixar cópia</button><label class="btn" tabindex="0">Restaurar cópia<input type="file" id="imp" accept="application/json" hidden></label></div><p class="dica">Os dados ficam só neste aparelho. Baixe uma cópia de vez em quando. O app registra o que você marca como pago: ele não emite nota fiscal nem confirma Pix.</p></section>';
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button, a"); if (!b || b.disabled) return; var d = b.dataset;
    if (d.tab) return ir(d.tab);
    if (d.mes) { S.ym = Mec.addMes(S.ym, parseInt(d.mes, 10)); return pinta(); }
    if (d.nova !== undefined) { S.form = { placa: d.nova || "" }; S.oid = S.vid = null; pinta(); return topo(); }
    if (d.cancel !== undefined) { S.form = null; return pinta(); }
    if (d.voltar !== undefined) { if (S.oid) S.oid = null; else S.vid = null; return pinta(); }
    if (d.os) { S.oid = d.os; pinta(); return topo(); }
    if (d.veic) { S.vid = d.veic; S.oid = null; pinta(); return topo(); }
    if (d.pronta) { Mec.osSt(d.pronta, "pronta"); pinta(); return toast("Marcado como pronto."); }
    if (d.entregue) { Mec.osSt(d.entregue, "entregue"); pinta(); return toast("Entregue ao cliente."); }
    if (d.st) { if (d.st === "cancelada" && !confirm("Cancelar esta ordem?")) return; Mec.osSt(S.oid, d.st); pinta(); return toast(d.st === "pronta" ? "Marcado como pronto." : d.st === "entregue" ? "Entregue ao cliente." : d.st === "cancelada" ? "Ordem cancelada." : "Ordem atualizada."); }
    if (d.pago !== undefined) { Mec.osPago(S.oid, d.pago === "1"); pinta(); return toast(d.pago === "1" ? "Pagamento registrado." : "Pagamento desfeito."); }
    if (d.quitar !== undefined) { Mec.quitar(S.vid); pinta(); return toast("Tudo marcado como pago."); }
    if (d.delos !== undefined) { if (confirm("Excluir esta ordem? Não dá para desfazer.")) { Mec.osDel(S.oid); S.oid = null; pinta(); toast("Ordem excluída."); } return; }
    if (d.delveic !== undefined) { var v = Mec.veic(S.vid); if (confirm("Excluir " + v.modelo + " e todo o histórico? Não dá para desfazer.")) { Mec.veicDel(v.id); S.vid = null; pinta(); toast("Veículo excluído."); } return; }
    if (d.demo !== undefined) { Mec.demo(); toast("Exemplos carregados."); S.tab = "oficina"; marca("oficina"); S.oid = S.vid = S.form = null; return pinta(); }
    if (d.exp !== undefined) { var x = document.createElement("a"); x.href = URL.createObjectURL(new Blob([Mec.exportar()], { type: "application/json" })); x.download = "mecanico-facil-copia.json"; document.body.appendChild(x); x.click(); setTimeout(function () { URL.revokeObjectURL(x.href); x.remove(); }, 500); }
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault(); var id = e.target.id, er = $("#erro");
    if (id === "fOS") {
      var r = Mec.osAdd({ placa: $("#o-pl").value, modelo: $("#o-mo").value, dono: $("#o-do").value, tel: $("#o-te").value, serv: $("#o-sv").value, pecas: $("#o-pe").value, mao: $("#o-ma").value, data: $("#o-da").value, km: $("#o-km").value, rev: $("#o-rv").value, obs: $("#o-ob").value });
      if (r.erro) { er.textContent = r.erro; return; }
      S.form = null; S.tab = "oficina"; marca("oficina"); S.oid = S.vid = null; pinta(); toast("Ordem aberta.");
    } else if (id === "fEdit") { var r2 = Mec.osUpd(S.oid, { serv: $("#e-s").value, pecas: $("#e-p").value, mao: $("#e-m").value, data: $("#e-d").value, km: $("#e-k").value, obs: $("#e-o").value }); if (r2.erro) { er.textContent = r2.erro; return; } pinta(); toast("Ordem atualizada."); }
    else if (id === "fVeic") { Mec.veicUpd(S.vid, { dono: $("#v-d").value, tel: $("#v-t").value, obs: "" }); pinta(); toast("Dados salvos."); }
    else if (id === "fCfg") { Mec.cfgSalvar({ nome: $("#c-n").value, tel: $("#c-t").value }); pinta(); toast("Salvo."); }
  });
  document.addEventListener("input", function (e) {
    var t = e.target; if (t.id === "c-t" || t.id === "v-t" || t.id === "o-te") t.value = Mec.maskFone(t.value);
    if (t.id === "o-pe" || t.id === "o-ma") previa();
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "o-pl") { var v = Mec.veicPorPlaca(t.value); if (v) { $("#o-mo").value = v.modelo; $("#o-do").value = v.dono; $("#o-te").value = Mec.maskFone(v.tel); } }
    if (t.id === "imp" && t.files[0]) { var r = new FileReader(); r.onload = function () { try { Mec.importar(r.result); toast("Cópia restaurada."); pinta(); } catch (err) { toast("Arquivo inválido."); } }; r.readAsText(t.files[0]); }
  });
  ir("oficina");
})();
