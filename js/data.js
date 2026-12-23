/* Mecânico Fácil | dados e regras (salvos no navegador). */
var Mec = (function () {
  var K = "mecanico-facil-v1", D, DIA = 86400000;
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function novo() { return { cfg: { nome: "", tel: "" }, veic: [], os: [] }; }
  function carregar() { try { var x = JSON.parse(localStorage.getItem(K)); if (x && x.cfg && Array.isArray(x.veic) && Array.isArray(x.os)) return x; } catch (e) {} return novo(); }
  function salvar() { try { localStorage.setItem(K, JSON.stringify(D)); return true; } catch (e) { return false; } }
  D = carregar();
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(ts) { var d = new Date(ts); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function hoje() { return iso(Date.now()); }
  function dt(s) { return new Date(s + "T12:00:00"); }
  function addDias(s, n) { return iso(dt(s).getTime() + n * DIA); }
  function difDias(a, b) { return Math.round((dt(b) - dt(a)) / DIA); }
  function valida(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || "") && iso(dt(s)) === s; }
  var SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataCurta(s) { if (!valida(s)) return ""; var d = difDias(hoje(), s); if (d === 0) return "hoje"; if (d === 1) return "amanhã"; if (d === -1) return "ontem"; return SEM[dt(s).getDay()] + " " + s.slice(8) + "/" + s.slice(5, 7); }
  function dataBr(s) { return valida(s) ? s.slice(8) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : ""; }
  function mesNome(ym) { return MES[parseInt(ym.slice(5), 10) - 1] + "/" + ym.slice(0, 4); }
  function addMes(ym, n) { var a = parseInt(ym.slice(0, 4), 10), m = parseInt(ym.slice(5), 10) - 1 + n; a += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return a + "-" + pad(m + 1); }
  function dig(t) { return String(t || "").replace(/\D/g, ""); }
  function maskFone(v) { var d = dig(v).slice(0, 11), o = ""; if (d.length > 0) o = "(" + d.slice(0, 2); if (d.length >= 3) o += ") " + d.slice(2, d.length > 10 ? 7 : 6); var c = d.length > 10 ? 7 : 6; if (d.length > c) o += "-" + d.slice(c); return o; }
  function num(v) { var t = String(v == null ? "" : v).trim(); if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", "."); var n = parseFloat(t); return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0; }
  function rs(v) { return "R$ " + (Math.round(v * 100) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function veic(id) { return D.veic.find(function (v) { return v.id === id; }); }
  function os(id) { return D.os.find(function (o) { return o.id === id; }); }
  function placaNorm(p) { return String(p || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7); }
  function placaOk(p) { return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(p); }
  function placaFmt(p) { return /^[A-Z]{3}[0-9]{4}$/.test(p) ? p.slice(0, 3) + "-" + p.slice(3) : p; }
  function veicPorPlaca(p) { var n = placaNorm(p); return D.veic.find(function (v) { return v.placa === n; }); }
  function total(o) { return r2(o.pecas + o.mao); }
  function nomeVeic(o) { var v = veic(o.veic); return v ? v.modelo + " · " + placaFmt(v.placa) : "Veículo"; }

  function osAdd(d) {
    var p = placaNorm(d.placa), mo = String(d.modelo || "").trim(), sv = String(d.serv || "").trim(), pe = num(d.pecas), ma = num(d.mao);
    if (!placaOk(p)) return { erro: "Digite a placa completa (7 letras e números, como ABC1D23)." };
    var v = veicPorPlaca(p);
    if (!v && mo.length < 2) return { erro: "Digite o modelo do carro ou da moto." };
    if (sv.length < 2) return { erro: "Descreva o serviço feito ou a fazer." }; if (!(pe + ma > 0)) return { erro: "Digite o valor das peças ou da mão de obra." }; if (!valida(d.data)) return { erro: "Escolha a data." };
    if (!v) { v = { id: uid(), placa: p, modelo: mo.slice(0, 40), dono: String(d.dono || "").trim().slice(0, 60), tel: dig(d.tel), obs: "" }; D.veic.push(v); } else { if (String(d.dono || "").trim()) v.dono = String(d.dono).trim().slice(0, 60); if (dig(d.tel)) v.tel = dig(d.tel); }
    var meses = parseInt(d.rev, 10), rev = meses > 0 && meses <= 24 ? addMes(d.data.slice(0, 7), meses) + "-" + d.data.slice(8) : "";
    if (rev && !valida(rev)) rev = addMes(d.data.slice(0, 7), meses) + "-28";
    var o = { id: uid(), veic: v.id, data: d.data, km: Math.round(num(d.km)), serv: sv.slice(0, 120), pecas: pe, mao: ma, st: "aberta", pago: false, rev: rev, obs: String(d.obs || "").trim().slice(0, 300), ts: Date.now() };
    D.os.push(o); salvar(); return { os: o };
  }
  function osUpd(id, d) {
    var o = os(id), pe = num(d.pecas), ma = num(d.mao); if (!o) return { erro: "Ordem não encontrada." };
    if (String(d.serv || "").trim().length < 2) return { erro: "Descreva o serviço." }; if (!(pe + ma > 0)) return { erro: "Digite o valor das peças ou da mão de obra." }; if (!valida(d.data)) return { erro: "Escolha a data." };
    o.serv = String(d.serv).trim().slice(0, 120); o.pecas = pe; o.mao = ma; o.data = d.data; o.km = Math.round(num(d.km)); o.obs = String(d.obs || "").trim().slice(0, 300); salvar(); return { ok: true };
  }
  function osSt(id, st) { var o = os(id); if (!o || ["aberta", "pronta", "entregue", "cancelada"].indexOf(st) < 0) return false; o.st = st; if (st !== "entregue") o.pago = false; salvar(); return true; }
  function osPago(id, v) { var o = os(id); if (!o || o.st !== "entregue") return false; o.pago = !!v; salvar(); return true; }
  function osDel(id) { D.os = D.os.filter(function (o) { return o.id !== id; }); salvar(); }
  function veicUpd(id, d) { var v = veic(id); if (!v) return false; v.dono = String(d.dono || "").trim().slice(0, 60); v.tel = dig(d.tel); v.obs = String(d.obs || "").trim().slice(0, 200); salvar(); return true; }
  function veicDel(id) { D.veic = D.veic.filter(function (v) { return v.id !== id; }); D.os = D.os.filter(function (o) { return o.veic !== id; }); salvar(); }
  function ordDesc(l) { return l.sort(function (a, b) { return a.data < b.data ? 1 : a.data > b.data ? -1 : b.ts - a.ts; }); }
  function abertas() { return ordDesc(D.os.filter(function (o) { return o.st === "aberta" || o.st === "pronta"; })).sort(function (a, b) { return (a.st === "pronta" ? 0 : 1) - (b.st === "pronta" ? 0 : 1); }); }
  function doVeic(vid) { return ordDesc(D.os.filter(function (o) { return o.veic === vid; })); }
  function receber(vid) { return D.os.filter(function (o) { return o.veic === vid && o.st === "entregue" && !o.pago; }); }
  function deve(vid) { var s = 0; receber(vid).forEach(function (o) { s += total(o); }); return r2(s); }
  function acerto() { return D.veic.map(function (v) { return { v: v, t: deve(v.id), n: receber(v.id).length }; }).filter(function (x) { return x.t > 0; }).sort(function (a, b) { return b.t - a.t; }); }
  function totalReceber() { var s = 0; acerto().forEach(function (x) { s += x.t; }); return r2(s); }
  function quitar(vid) { receber(vid).forEach(function (o) { o.pago = true; }); salvar(); }
  function revisoes(dias) {
    var lim = addDias(hoje(), dias == null ? 15 : dias), r = [];
    D.veic.forEach(function (v) {
      var l = doVeic(v.id).filter(function (o) { return o.st === "entregue"; }); if (!l.length) return;
      var u = l[0]; if (!u.rev || u.rev > lim) return;
      if (doVeic(v.id).some(function (o) { return o.st !== "cancelada" && o.data > u.data; })) return;
      r.push({ v: v, o: u, data: u.rev, atrasada: u.rev < hoje() });
    });
    return r.sort(function (a, b) { return a.data < b.data ? -1 : 1; });
  }
  function mes(ym) {
    var fat = 0, rec = 0, pe = 0, ma = 0, n = 0;
    D.os.forEach(function (o) { if (o.st === "entregue" && o.data.slice(0, 7) === ym) { var t = total(o); fat += t; pe += o.pecas; ma += o.mao; n++; if (o.pago) rec += t; } });
    return { fat: r2(fat), rec: r2(rec), pecas: r2(pe), mao: r2(ma), n: n, ticket: n ? r2(fat / n) : 0 };
  }
  function wa(v, t) { var n = dig(v.tel); if (!n) return ""; if (n.length <= 11) n = "55" + n; return "https://wa.me/" + n + "?text=" + encodeURIComponent(t); }
  function assin() { return D.cfg.nome ? "\n" + D.cfg.nome : ""; }
  function pn(v) { return (v.dono || "cliente").split(" ")[0]; }
  function linkPronto(o) { var v = veic(o.veic); if (!v) return ""; return wa(v, "Olá, " + pn(v) + "! Seu " + v.modelo + " (" + placaFmt(v.placa) + ") está pronto. Serviço: " + o.serv + ". Total: " + rs(total(o)) + ". Pode retirar quando quiser." + assin()); }
  function linkRevisao(r) { var v = r.v; return wa(v, "Olá, " + pn(v) + "! Está chegando a hora da revisão do seu " + v.modelo + " (" + placaFmt(v.placa) + "), prevista para " + dataBr(r.data) + ". Último serviço: " + r.o.serv + ". Quer agendar um horário?" + assin()); }
  function linkCobranca(v) { var l = receber(v.id); if (!l.length) return ""; var t = l.map(function (o) { return dataBr(o.data).slice(0, 5) + " - " + o.serv + ": " + rs(total(o)); }); return wa(v, "Olá, " + pn(v) + "! Segue o que ficou em aberto do " + v.modelo + " (" + placaFmt(v.placa) + "):\n" + t.join("\n") + "\n\nTotal: " + rs(deve(v.id)) + "\nObrigado pela confiança!" + assin()); }
  function cfgSalvar(d) { D.cfg.nome = String(d.nome || "").trim().slice(0, 60); D.cfg.tel = dig(d.tel); salvar(); }
  function demo() {
    D.cfg.nome = D.cfg.nome || "Oficina do Beto"; D.cfg.tel = D.cfg.tel || "12992498702";
    var h = hoje();
    function V(p, m, dn, t) { var v = { id: uid(), placa: p, modelo: m, dono: dn, tel: t, obs: "" }; D.veic.push(v); return v; }
    var a = V("ABC1D23", "Gol 1.0", "Carlos Souza", "12991110111"), b = V("QWE4R56", "Honda CG 160", "Ana Paula", "12991110112"), c = V("FGH7890", "Onix LT", "Marcelo Dias", "12991110113"), d = V("JKL2M34", "Strada Working", "Mercado Boa Compra", "12991110114"), e = V("MNO5P67", "HB20 Comfort", "Juliana Prado", "12991110115"), f = V("RST8U90", "Fiorino", "Seu Antônio", "12991110116"), g = V("UVW1X23", "Palio Fire", "Regina Alves", "12991110117"), i = V("YZA4B56", "VW Fox", "Fernanda Costa", "12991110118");
    function O(v, dias, km, serv, pe, ma, st, pago, rev, obs) { var dt = addDias(h, dias); D.os.push({ id: uid(), veic: v.id, data: dt, km: km, serv: serv, pecas: pe, mao: ma, st: st, pago: !!pago, rev: rev ? addDias(h, rev) : "", obs: obs || "", ts: Date.now() + D.os.length }); }
    O(a, -150, 78000, "Troca de óleo e filtros", 180, 80, "entregue", true, -5); O(b, -100, 21500, "Troca de relação e pastilhas", 320, 150, "entregue", true, 75); O(c, -170, 45000, "Revisão dos 45 mil", 420, 280, "entregue", true, -12); O(d, -60, 91000, "Troca de embreagem", 980, 520, "entregue", true, 120);
    O(e, -30, 33000, "Alinhamento e balanceamento", 0, 140, "entregue", true, 150); O(a, -10, 80100, "Troca da correia dentada", 460, 300, "entregue", false, 170, "Cliente vai pagar no fim do mês"); O(f, -8, 120300, "Freios dianteiros", 350, 180, "entregue", false, 8); O(b, -3, 23000, "Troca de pneu traseiro", 260, 60, "entregue", true, 0);
    O(c, -2, 49500, "Suspensão dianteira", 780, 420, "pronta", false, 0, "Avisar o cliente"); O(e, -1, 35000, "Troca de óleo e filtros", 210, 80, "aberta", false, 0); O(d, 0, 95000, "Diagnóstico de injeção", 0, 200, "aberta", false, 0);
    O(g, -200, 64000, "Troca de óleo e filtros", 170, 70, "entregue", true, -20); O(i, -180, 52000, "Revisão geral", 390, 260, "entregue", true, 5);
    salvar();
  }
  return { D: function () { return D; }, salvar: salvar, esc: esc, hoje: hoje, addMes: addMes, addDias: addDias, dataCurta: dataCurta, dataBr: dataBr, mesNome: mesNome, valida: valida, dig: dig, maskFone: maskFone, num: num, rs: rs, veic: veic, os: os, placaNorm: placaNorm, placaFmt: placaFmt, veicPorPlaca: veicPorPlaca, total: total, nomeVeic: nomeVeic, osAdd: osAdd, osUpd: osUpd, osSt: osSt, osPago: osPago, osDel: osDel, veicUpd: veicUpd, veicDel: veicDel, abertas: abertas, doVeic: doVeic, receber: receber, deve: deve, acerto: acerto, totalReceber: totalReceber, quitar: quitar, revisoes: revisoes, mes: mes, linkPronto: linkPronto, linkRevisao: linkRevisao, linkCobranca: linkCobranca, cfgSalvar: cfgSalvar, demo: demo,
    exportar: function () { return JSON.stringify(D); },
    importar: function (t) { var x = JSON.parse(t); if (!x || !x.cfg || !Array.isArray(x.veic) || !Array.isArray(x.os)) throw new Error("arquivo inválido"); D = x; salvar(); } };
})();
