// Convite digital · Jaqueline & Guilherme
// Abertura com a gota de tinta, camadas em parallax, caminho pontilhado, contagem regressiva e confirmação de presença.

// URL do app da web do Google Apps Script (rsvp/apps-script.gs). Colar aqui depois de publicar.
const RSVP_URL = "";

// Prazo: depois disso o formulário fecha (horário de Brasília).
const PRAZO = new Date("2027-01-24T23:59:59-03:00");
const CERIMONIA = new Date("2027-02-21T10:00:00-03:00");

const PREVIA = new URLSearchParams(location.search).has("previa");
const MOVIMENTO = !matchMedia("(prefers-reduced-motion: reduce)").matches && !PREVIA;
const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (t) => t * t * (3 - 2 * t);

// ---------- revelação (sai do desfoque) ----------
const observador = new IntersectionObserver((itens) => {
  itens.forEach((it) => {
    if (it.isIntersecting) { it.target.classList.add("visivel"); observador.unobserve(it.target); }
  });
}, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
const revelaveis = document.querySelectorAll(".revela, .cordao, .solto[data-entra]");
revelaveis.forEach((el) => observador.observe(el));

// ?previa=1 mostra tudo de uma vez (para conferir a página inteira num print)
if (PREVIA) {
  document.body.classList.add("previa");
  revelaveis.forEach((el) => el.classList.add("visivel"));
  for (const sel of [".capa", ".encontro"]) document.querySelector(sel).classList.add("estatico");
  document.documentElement.style.scrollBehavior = "auto";
  if (location.hash) addEventListener("load", () => document.querySelector(location.hash)?.scrollIntoView());
}

// ---------- o cordão: três fios entram pelas bordas e se trançam ----------
const fios = [...document.querySelectorAll(".cordao-linhas .fio")];
(() => {
  // viewBox 400 x 460: cada fio vem de uma borda até o centro (200, 250) e depois se trança até embaixo
  const entradas = [
    [[-10, 30], [120, 40]],   // da borda esquerda, no alto
    [[410, 90], [290, 100]],  // da borda direita
    [[-10, 200], [100, 210]], // da borda esquerda, mais baixo
  ];
  fios.forEach((fio, k) => {
    const fase = (k * 2 * Math.PI) / 3;
    const A = 12, P = 90;
    const braid = (y) => 200 + A * Math.sin(((y - 250) / P) * 2 * Math.PI + fase);
    const inclin = (y) => A * Math.cos(((y - 250) / P) * 2 * Math.PI + fase) * 2 * Math.PI / P;
    const [p0, c1] = entradas[k];
    // chega ao início da trança já descendo, na mesma direção da trança (sem quina)
    const x1 = braid(250), m = inclin(250);
    let d = `M ${p0[0]} ${p0[1]} C ${c1[0]} ${c1[1]}, ${(x1 - m * 70).toFixed(1)} 180, ${x1.toFixed(1)} 250`;
    // trança em curvas suaves (cúbicas com tangente certa a cada passo)
    const passo = 15;
    for (let y = 250; y < 455; y += passo) {
      const ya = y, yb = y + passo, xa = braid(ya), xb = braid(yb);
      d += ` C ${(xa + inclin(ya) * passo / 3).toFixed(2)} ${(ya + passo / 3).toFixed(2)}, ${(xb - inclin(yb) * passo / 3).toFixed(2)} ${(yb - passo / 3).toFixed(2)}, ${xb.toFixed(2)} ${yb}`;
    }
    fio.setAttribute("d", d);
    const L = fio.getTotalLength();
    fio.style.strokeDasharray = `${L} ${L}`;
    fio.style.strokeDashoffset = L;
    fio._L = L;
  });
})();
const cordao = document.querySelector(".cordao");
function cenaCordao() {
  // um fio de cada vez, devagar: o 1º de 0 a .5, o 2º de .25 a .75, o 3º de .5 a 1 (num trecho longo de rolagem)
  const r = cordao.getBoundingClientRect();
  const t = PREVIA || !MOVIMENTO ? 1 : limitar((innerHeight * 0.9 - r.top) / (innerHeight * 1.05));
  [[0, 0.5], [0.25, 0.75], [0.5, 1]].forEach(([a, b], k) => {
    const f = fios[k];
    f.style.strokeDashoffset = (f._L * (1 - suave(limitar((t - a) / (b - a))))).toFixed(1);
  });
  cordao.classList.toggle("trancado", t >= 0.95);
}

// ---------- cenas guiadas pela rolagem ----------
const capa = document.querySelector(".capa");
const encontro = document.querySelector(".encontro");
const maos = document.querySelector(".maos");
const soltos = [...document.querySelectorAll("[data-vel], [data-voo]")];

// progresso dentro de uma seção com palco fixo (0 no começo, 1 quando o palco solta)
function progressoFixo(el) {
  const r = el.getBoundingClientRect();
  return limitar(-r.top / Math.max(1, r.height - innerHeight));
}

function abertura() {
  // a caneta entra na diagonal pelo canto (0–.22), a gota cai (.22–.45), pinga e a cor se espalha (.45–.82),
  // os nomes surgem (.65–.92) e a caneta volta para o canto
  // ?abertura=0.3 congela a abertura num ponto (para conferir a animação num print)
  const fixo = new URLSearchParams(location.search).get("abertura");
  const p = fixo !== null ? +fixo : PREVIA || !MOVIMENTO ? 1 : progressoFixo(capa);
  const entra = suave(limitar(p / 0.22));
  const gota = limitar((p - 0.22) / 0.23);
  const cor = suave(limitar((p - 0.45) / 0.37));
  capa.style.setProperty("--e", (entra * (1 - suave(limitar((p - 0.5) / 0.3)))).toFixed(4));
  capa.style.setProperty("--gota", gota.toFixed(4));
  capa.style.setProperty("--cor", cor.toFixed(4));
  capa.style.setProperty("--pingo", limitar((p - 0.44) / 0.12).toFixed(4));
  capa.style.setProperty("--nomes", suave(limitar((p - 0.65) / 0.27)).toFixed(4));
  capa.classList.toggle("pingou", p >= 0.45);
  capa.classList.toggle("caindo", p > 0.22 && p < 0.45);
}

function cenaEncontro() {
  const p = PREVIA ? 1 : progressoFixo(encontro);
  const t = PREVIA ? 1 : suave(limitar(p / 0.22));
  encontro.style.setProperty("--p", p.toFixed(4));
  encontro.style.setProperty("--p-casal", (PREVIA ? 1 : limitar((p - 0.28) / 0.4)).toFixed(4));
  encontro.style.setProperty("--t-op", t.toFixed(3));
  encontro.style.setProperty("--t-blur", (8 * (1 - t)).toFixed(2));
  encontro.style.setProperty("--t-y", (20 * (1 - t)).toFixed(2));
  encontro.style.setProperty("--arte-y", (12 * (1 - p)).toFixed(3));
  encontro.style.setProperty("--arte-s", (1.14 - 0.14 * p).toFixed(4));
}

function cenaMaos() {
  // as mãos se aproximam até o centro da seção chegar ao meio da tela (e nunca se tocam)
  const r = maos.getBoundingClientRect();
  const centro = r.top + r.height * 0.4 - innerHeight / 2;
  const m = PREVIA ? 1 : suave(limitar(1 - centro / (innerHeight * 0.7)));
  maos.style.setProperty("--m", m.toFixed(4));
}

// camadas soltas: cada uma anda numa velocidade (parallax); pássaros atravessam a tela
function camadas() {
  const meio = innerHeight / 2;
  for (const el of soltos) {
    const r = el.getBoundingClientRect();
    const base = r.top - (el._py || 0) + r.height / 2;
    if (base < -innerHeight || base > innerHeight * 2) continue;
    if (el.dataset.vel) {
      el._py = (base - meio) * -parseFloat(el.dataset.vel);
      el.style.setProperty("--py", `${el._py.toFixed(1)}px`);
    }
    if (el.dataset.voo) {
      const t = limitar(1 - base / innerHeight, -0.2, 1.2);
      el.style.setProperty("--px", `${(t * 110 * parseFloat(el.dataset.voo)).toFixed(2)}vw`);
    }
  }
}

// ---------- caminho pontilhado: liga as seções e se desenha conforme a rolagem ----------
const caminho = document.getElementById("caminho");
const linha = document.getElementById("caminho-linha");
const revelaLinha = document.getElementById("caminho-revela");
let amostras = [], comprimento = 0;
function tracarCaminho() {
  // corre pelas margens (nunca atrás de texto) e só troca de lado escondido dentro de uma passagem de nuvens
  const alturaDoc = document.documentElement.scrollHeight;
  const W = document.documentElement.clientWidth;
  caminho.setAttribute("viewBox", `0 0 ${W} ${alturaDoc}`);
  caminho.style.height = `${alturaDoc}px`;
  const topo = (el) => el.getBoundingClientRect().top + scrollY;
  const y0 = topo(document.querySelector(".cordao")), y1 = topo(document.querySelector(".presentes")) + document.querySelector(".presentes").offsetHeight * 0.6;
  const margem = Math.min(26, W * 0.05), xs = [margem, W - margem];
  let lado = 0, y = y0;
  let d = `M ${xs[0]} ${y0}`;
  const reto = (ya, yb) => { // desce pela margem com uma leve ondulação
    const x = xs[lado], o = lado ? -1 : 1;
    for (let yy = ya; yy < yb; yy += 600) {
      const yn = Math.min(yb, yy + 600);
      d += ` C ${x + o * 10} ${yy + (yn - yy) * 0.33}, ${x - o * 6} ${yy + (yn - yy) * 0.66}, ${x} ${yn}`;
    }
  };
  for (const banco of document.querySelectorAll(".banco-nuvens")) {
    const img = banco.querySelector("img").getBoundingClientRect();
    const ya = img.top + scrollY + img.height * 0.3, yb = img.top + scrollY + img.height * 0.62;
    if (ya < y0 || yb > y1) continue;
    reto(y, ya);
    const xn = xs[1 - lado];
    d += ` C ${xs[lado]} ${(ya + yb) / 2}, ${xn} ${(ya + yb) / 2}, ${xn} ${yb}`;
    lado = 1 - lado; y = yb;
  }
  reto(y, y1);
  linha.setAttribute("d", d);
  revelaLinha.setAttribute("d", d);
  comprimento = revelaLinha.getTotalLength();
  revelaLinha.style.strokeDasharray = `${comprimento} ${comprimento}`;
  amostras = [];
  for (let s = 0; s <= comprimento; s += 40) amostras.push([s, revelaLinha.getPointAtLength(s).y]);
  desenharCaminho();
}
function desenharCaminho() {
  if (!comprimento) return;
  const ate = PREVIA || !MOVIMENTO ? Infinity : scrollY + innerHeight * 0.72;
  let s = 0;
  for (const [len, y] of amostras) { if (y <= ate) s = len; else break; }
  if (ate === Infinity) s = comprimento;
  revelaLinha.style.strokeDashoffset = (comprimento - s).toFixed(1);
}

function quadro() {
  abertura();
  cenaEncontro();
  cenaMaos();
  cenaCordao();
  if (MOVIMENTO) camadas();
  desenharCaminho();
}
let pedido = false;
addEventListener("scroll", () => {
  if (!pedido) { pedido = true; requestAnimationFrame(() => { quadro(); pedido = false; }); }
}, { passive: true });
addEventListener("resize", () => { tracarCaminho(); quadro(); });
addEventListener("load", () => { tracarCaminho(); quadro(); });
quadro();
tracarCaminho();

// ---------- contagem regressiva ----------
const campos = Object.fromEntries([...document.querySelectorAll("[data-c]")].map((b) => [b.dataset.c, b]));
function contar() {
  const ms = Math.max(0, CERIMONIA - Date.now());
  const min = Math.floor(ms / 60000);
  campos.dias.textContent = Math.floor(min / 1440);
  campos.horas.textContent = String(Math.floor((min % 1440) / 60)).padStart(2, "0");
  campos.min.textContent = String(min % 60).padStart(2, "0");
}
contar();
setInterval(contar, 30000);

// ---------- confirmação de presença ----------
const form = document.getElementById("rsvp");
const qtd = document.getElementById("quantidade");
const lista = document.getElementById("pessoas");
const modelo = document.getElementById("modelo-pessoa");
const erro = document.getElementById("erro");
const enviar = document.getElementById("enviar");

if (Date.now() > PRAZO) {
  form.hidden = true;
  document.getElementById("encerrado").hidden = false;
}

// monta um bloco por pessoa, preservando o que já foi digitado
function montarPessoas() {
  const n = +qtd.value;
  while (lista.children.length < n) {
    const i = lista.children.length;
    const bloco = modelo.content.firstElementChild.cloneNode(true);
    bloco.querySelector(".n").textContent = i + 1;
    // radios precisam de nome único por pessoa
    bloco.querySelectorAll("input[type=radio]").forEach((r) => { r.name = `${r.name}-${i}`; });
    if (i === 0) {
      const tel = bloco.querySelector("[name=telefone]");
      tel.required = true;
      bloco.querySelector(".opcional").remove();
    }
    lista.append(bloco);
  }
  while (lista.children.length > n) lista.lastElementChild.remove();
}
qtd.addEventListener("change", montarPessoas);
montarPessoas();

function lerPessoas() {
  return [...lista.children].map((b, i) => ({
    nome: b.querySelector("[name=nome]").value.trim(),
    telefone: b.querySelector("[name=telefone]").value.trim(),
    idade: b.querySelector("[name=idade]").value.trim(),
    sexo: b.querySelector("[name=sexo]").value,
    cerimonia: b.querySelector(`[name=cerimonia-${i}]:checked`)?.value || "",
    recepcao: b.querySelector(`[name=recepcao-${i}]:checked`)?.value || "",
  }));
}

function validar() {
  let ok = true;
  form.querySelectorAll(".invalido").forEach((el) => el.classList.remove("invalido"));
  form.querySelectorAll("input:not([type=radio]), select").forEach((el) => {
    if (!el.checkValidity()) { el.classList.add("invalido"); ok = false; }
  });
  lerPessoas().forEach((p, i) => {
    if (!p.cerimonia || !p.recepcao) {
      lista.children[i].querySelectorAll(".escolha").forEach((e) => e.classList.add("invalido"));
      ok = false;
    }
    const digitos = p.telefone.replace(/\D/g, "");
    if (p.telefone && (digitos.length < 10 || digitos.length > 13)) {
      lista.children[i].querySelector("[name=telefone]").classList.add("invalido");
      ok = false;
    }
  });
  return ok;
}

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  erro.hidden = true;
  if (Date.now() > PRAZO) { form.hidden = true; document.getElementById("encerrado").hidden = false; return; }
  if (!validar()) {
    erro.textContent = "Confira os campos destacados: nome, telefone da primeira pessoa, idade, sexo e as respostas de cerimônia e recepção.";
    erro.hidden = false;
    form.querySelector(".invalido")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (!RSVP_URL) {
    erro.textContent = "O envio ainda não foi configurado. Tente novamente mais tarde.";
    erro.hidden = false;
    console.warn("RSVP_URL vazio: publique rsvp/apps-script.gs e cole a URL em js/main.js");
    return;
  }
  enviar.disabled = true;
  enviar.textContent = "Enviando…";
  try {
    // text/plain evita a pré-verificação de CORS do Apps Script
    await fetch(RSVP_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ pessoas: lerPessoas(), enviadoEm: new Date().toISOString() }),
    });
    form.hidden = true;
    document.getElementById("enviado").hidden = false;
    document.getElementById("confirmar").scrollIntoView({ behavior: "smooth" });
  } catch (e) {
    erro.textContent = "Não foi possível enviar agora. Verifique sua conexão e tente de novo.";
    erro.hidden = false;
  } finally {
    enviar.disabled = false;
    enviar.textContent = "Enviar confirmação";
  }
});
