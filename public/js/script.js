const subareas = {
  "Tecnologia": ["Front-end","Back-end","Dados"],
  "Gestão": ["Projetos","Produtos","Pessoas"]
};

const $ = id => document.getElementById(id);
const show = id => { ["screen-select","screen-loading","screen-interview","screen-results"].forEach(s=>$(s).classList.add("hidden")); $(id).classList.remove("hidden"); };

const popularSubarea = () => {
  const a = $("area").value;
  $("subarea").innerHTML = subareas[a].map(s=>`<option>${s}</option>`).join("");
};
$("area").addEventListener("change", popularSubarea);
popularSubarea();

let perguntas = [], respostas = [], idx = 0;

// Chama o backend Express, que faz o proxy seguro para a API Groq
const chamarGroq = async (systemPrompt, userPrompt, temperature) => {
  let res, data;
  try{
    res = await fetch("/api/groq", {
      method: "POST",
      headers: { "Content-Type":"application/json" },
      body: JSON.stringify({ systemPrompt, userPrompt, temperature })
    });
  }catch(netErr){
    throw new Error("Não foi possível conectar ao servidor local. Verifique se o `node server.js` está rodando.");
  }
  data = await res.json();
  if(!res.ok || data.error){
    throw new Error(data.error || `Erro HTTP ${res.status} no servidor.`);
  }
  return data;
};

async function iniciarEntrevista(){
  $("err-select").classList.add("hidden");
  const area=$("area").value, sub=$("subarea").value, nivel=$("nivel").value;
  show("screen-loading");
  try{
    const sys = "Você é um recrutador especialista. Cada vez que for chamado, gere um conjunto NOVO e DIFERENTE de perguntas, mesmo para os mesmos parâmetros de entrada. Nunca repita literalmente perguntas clássicas/clichê de outras entrevistas. Responda APENAS em JSON válido, sem texto extra.";
    const seed = Math.floor(Math.random()*1000000);
    const focos = ["fundamentos","situações práticas do dia a dia","resolução de problemas","boas práticas","tendências recentes da área","desafios comuns do nível informado"];
    const focoSorteado = focos[Math.floor(Math.random()*focos.length)];
    const prompt = `[variação #${seed}] Gere exatamente 5 perguntas de entrevista INÉDITAS e ALEATÓRIAS para um candidato de nível ${nivel} na área ${area}, subárea ${sub}. A dificuldade e profundidade técnica devem corresponder rigorosamente ao nível ${nivel} (não gere perguntas mais fáceis ou mais difíceis que o nível pedido). Priorize variar o foco em torno de: ${focoSorteado}. Evite perguntas genéricas ou repetidas de entrevistas anteriores. Sendo 2 técnicas, 2 comportamentais e 1 de carreira. Retorne no formato: {"perguntas":[{"tipo":"Técnica","pergunta":"..."},{"tipo":"Técnica","pergunta":"..."},{"tipo":"Comportamental","pergunta":"..."},{"tipo":"Comportamental","pergunta":"..."},{"tipo":"Carreira","pergunta":"..."}]}`;
    const json = await chamarGroq(sys, prompt, 1.0);
    perguntas = json.perguntas;
    respostas = [];
    idx = 0;
    renderPergunta();
    show("screen-interview");
  }catch(e){
    show("screen-select");
    $("err-select").textContent = "Erro ao gerar perguntas: " + e.message;
    $("err-select").classList.remove("hidden");
  }
}

function renderPergunta(){
  $("progress").innerHTML = perguntas.map((_,i)=>`<div class="${i<=idx?'on':''}"></div>`).join("");
  $("q-tag").textContent = perguntas[idx].tipo;
  $("q-text").textContent = perguntas[idx].pergunta;
  $("resposta").value = "";
}

let recognition=null, gravando=false;
function toggleVoz(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR){ alert("Reconhecimento de voz não suportado neste navegador."); return; }
  if(gravando){ recognition.stop(); return; }
  recognition = new SR();
  recognition.lang = "pt-BR";
  recognition.continuous = true;
  recognition.interimResults = true;
  let base = $("resposta").value ? $("resposta").value + " " : "";
  recognition.onresult = (e) => {
    let texto = "";
    for(let i=0;i<e.results.length;i++) texto += e.results[i][0].transcript;
    $("resposta").value = base + texto;
  };
  recognition.onend = () => { gravando=false; $("btn-voz").classList.remove("recording"); $("btn-voz").textContent="🎤 Responder por Voz"; };
  recognition.start();
  gravando=true;
  $("btn-voz").classList.add("recording");
  $("btn-voz").textContent="⏹ Parar Gravação";
}

async function proximaPergunta(){
  if(gravando) recognition.stop();
  respostas.push({pergunta:perguntas[idx].pergunta, tipo:perguntas[idx].tipo, resposta:$("resposta").value || "(sem resposta)"});
  idx++;
  if(idx < perguntas.length){ renderPergunta(); }
  else{ await avaliarEntrevista(); }
}

async function avaliarEntrevista(){
  show("screen-loading");
  $("loading-msg").textContent = "Avaliando suas respostas...";
  try{
    const sys = "Você é um especialista em RH e avaliação de entrevistas. Responda APENAS em JSON válido, sem texto extra.";
    const transcricao = respostas.map((r,i)=>`P${i+1} (${r.tipo}): ${r.pergunta}\nResposta: ${r.resposta}`).join("\n\n");
    const prompt = `Avalie esta transcrição de entrevista:\n\n${transcricao}\n\nAvalie assertividade técnica, postura comportamental e identifique explicitamente vícios de linguagem (ex: "tipo", "né", "então", repetições) presentes no texto. Além disso, avalie CADA pergunta individualmente, atribuindo uma nota de 0 a 10 para a qualidade da resposta, na mesma ordem em que aparecem na transcrição (P1, P2, P3...). Retorne no formato JSON, exatamente com estas chaves: {"fortes":["...","..."],"fracos":["...","..."],"vicios":["...","..."],"notas":{"tecnica":0-10,"comportamental":0-10,"clareza":0-10,"carreira":0-10,"vocabulario":0-10},"perguntas_avaliadas":[{"nota":0-10,"motivo":"explicação da nota","pontos_positivos":["..."],"pontos_melhoria":["..."],"sugestao":"sugestão prática para responder melhor"}],"feedback_completo":{"comunicacao":"...","objetividade":"...","conhecimento":"...","argumentacao":"...","seguranca":"...","organizacao":"...","recomendacoes":["...","..."]}}. O array "perguntas_avaliadas" deve ter exatamente ${respostas.length} itens, um para cada pergunta, na mesma ordem da transcrição.`;
    const json = await chamarGroq(sys, prompt, 0.4);
    renderResultados(json);
    show("screen-results");
  }catch(e){
    alert("Erro ao avaliar entrevista: "+e.message);
    show("screen-select");
  }
}

function renderResultados(r){
  $("lista-fortes").innerHTML = r.fortes.map(f=>`<li>${f}</li>`).join("");
  $("lista-fracos").innerHTML = r.fracos.map(f=>`<li>${f}</li>`).join("");
  $("lista-vicios").innerHTML = (r.vicios&&r.vicios.length ? r.vicios.map(v=>`<li>${v}</li>`).join("") : "<li>Nenhum vício de linguagem identificado.</li>");
  desenharRadar(r.notas);
  if(r.perguntas_avaliadas && r.perguntas_avaliadas.length){
    renderPerguntasAvaliadas(r.perguntas_avaliadas);
    renderResumoFinal(r.perguntas_avaliadas);
  }
  renderFeedbackCompleto(r.feedback_completo);
}

// Classifica uma nota (0-10) em Ruim / Bom / Excelente, conforme a tabela de pontuação
function classificarNota(nota){
  if(nota <= 3) return {label:"Ruim", cls:"ruim", icon:"🔴"};
  if(nota <= 6) return {label:"Bom", cls:"bom", icon:"🟡"};
  return {label:"Excelente", cls:"excelente", icon:"🟢"};
}

function renderPerguntasAvaliadas(lista){
  $("perguntas-avaliadas").innerHTML = lista.map((q,i)=>{
    const c = classificarNota(q.nota);
    const item = respostas[i] || {};
    const positivos = (q.pontos_positivos&&q.pontos_positivos.length) ? `<p><strong>Pontos positivos:</strong></p><ul class="strengths">${q.pontos_positivos.map(p=>`<li>${p}</li>`).join("")}</ul>` : "";
    const melhoria = (q.pontos_melhoria&&q.pontos_melhoria.length) ? `<p><strong>Pontos de melhoria:</strong></p><ul class="weak">${q.pontos_melhoria.map(p=>`<li>${p}</li>`).join("")}</ul>` : "";
    const sugestao = q.sugestao ? `<p><strong>Sugestão:</strong> ${q.sugestao}</p>` : "";
    return `<div class="q-card">
      <div class="q-header">
        <strong>Pergunta ${i+1}${item.tipo ? " · "+item.tipo : ""}</strong>
        <span class="badge ${c.cls}">${c.icon} ${q.nota}/10 · ${c.label}</span>
      </div>
      <div class="q-pergunta">${item.pergunta || ""}</div>
      <div class="q-answer">${item.resposta || ""}</div>
      ${q.motivo ? `<p><strong>Motivo:</strong> ${q.motivo}</p>` : ""}
      ${positivos}
      ${melhoria}
      ${sugestao}
    </div>`;
  }).join("");
}

function renderResumoFinal(lista){
  const notas = lista.map(q=>Math.max(0,Math.min(10,Number(q.nota)||0)));
  const soma = notas.reduce((a,b)=>a+b,0);
  const media = notas.length ? soma/notas.length : 0;
  const maior = Math.max(...notas);
  const menor = Math.min(...notas);
  const qtdExcelente = notas.filter(n=>n>=7).length;
  const qtdBom = notas.filter(n=>n>=4 && n<=6).length;
  const qtdRuim = notas.filter(n=>n<=3).length;
  const estrelas = Math.round(media/2);
  const rank = classificarNota(media);
  $("summary-panel").innerHTML = `
    <div class="score-big">${Math.round(media*10)}/100</div>
    <div class="media">Média Geral: <strong>${media.toFixed(1)}/10</strong></div>
    <div class="stars">${"⭐".repeat(estrelas)}${"☆".repeat(5-estrelas)}</div>
    <div>Nível: <span class="badge ${rank.cls}">${rank.icon} ${rank.label}</span></div>
    <div class="stats-grid">
      <div>Perguntas respondidas: <strong>${notas.length}</strong></div>
      <div>Média geral: <strong>${media.toFixed(1)}</strong></div>
      <div>Maior nota: <strong>${maior}</strong></div>
      <div>Menor nota: <strong>${menor}</strong></div>
      <div>🟢 Excelente: <strong>${qtdExcelente}</strong></div>
      <div>🟡 Bom: <strong>${qtdBom}</strong></div>
      <div>🔴 Ruim: <strong>${qtdRuim}</strong></div>
    </div>`;
}

function renderFeedbackCompleto(f){
  if(!f){ $("feedback-completo").innerHTML = ""; return; }
  const campos = [["Comunicação",f.comunicacao],["Objetividade",f.objetividade],["Conhecimento",f.conhecimento],["Argumentação",f.argumentacao],["Segurança",f.seguranca],["Organização",f.organizacao]];
  const grid = campos.filter(c=>c[1]).map(c=>`<div class="feedback-item"><h4>${c[0]}</h4><p>${c[1]}</p></div>`).join("");
  const rec = (f.recomendacoes && f.recomendacoes.length) ? `<h2>Recomendações</h2><ul>${f.recomendacoes.map(r=>`<li>${r}</li>`).join("")}</ul>` : "";
  $("feedback-completo").innerHTML = `<div class="feedback-grid">${grid}</div>${rec}`;
}

function desenharRadar(notas){
  const ctx = $("radar").getContext("2d");
  const eixos = [["Técnica",notas.tecnica],["Comportamental",notas.comportamental],["Clareza",notas.clareza],["Carreira",notas.carreira],["Vocabulário",notas.vocabulario]];
  const cx=180, cy=180, raio=130, n=eixos.length;
  ctx.clearRect(0,0,360,360);
  ctx.strokeStyle="#cdd8e3"; ctx.fillStyle="#0A2540"; ctx.font="12px Segoe UI";

  for(let nivel=1;nivel<=5;nivel++){
    ctx.beginPath();
    for(let i=0;i<=n;i++){
      const ang = (Math.PI*2*i/n) - Math.PI/2;
      const r = raio*nivel/5;
      const x = cx + r*Math.cos(ang), y = cy + r*Math.sin(ang);
      i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
    }
    ctx.stroke();
  }

  for(let i=0;i<n;i++){
    const ang = (Math.PI*2*i/n) - Math.PI/2;
    const x = cx + raio*Math.cos(ang), y = cy + raio*Math.sin(ang);
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(x,y); ctx.stroke();
    const lx = cx + (raio+22)*Math.cos(ang), ly = cy + (raio+22)*Math.sin(ang);
    ctx.textAlign="center";
    ctx.fillText(eixos[i][0], lx, ly);
  }

  ctx.beginPath();
  for(let i=0;i<=n;i++){
    const idx2 = i%n;
    const ang = (Math.PI*2*idx2/n) - Math.PI/2;
    const val = Math.max(0,Math.min(10,eixos[idx2][1]))/10;
    const r = raio*val;
    const x = cx + r*Math.cos(ang), y = cy + r*Math.sin(ang);
    i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
  }
  ctx.closePath();
  ctx.fillStyle="rgba(0,86,179,0.35)";
  ctx.fill();
  ctx.strokeStyle="#0056B3"; ctx.lineWidth=2; ctx.stroke();
}
