
const $=s=>document.querySelector(s);

const ATTRS=["Força","Agilidade","Intelecto","Vigor","Presença"];

const SKILLS=[
["Acrobacia","Agilidade"],["Adestramento","Presença"],
["Artes","Presença"],["Atletismo","Força"],
["Atualidades","Intelecto"],["Ciências","Intelecto"],
["Crime","Agilidade"],["Diplomacia","Presença"],
["Enganação","Presença"],["Fortitude","Vigor"],
["Furtividade","Agilidade"],["Iniciativa","Agilidade"],
["Intimidação","Presença"],["Intuição","Presença"],
["Investigação","Intelecto"],["Luta","Força"],
["Medicina","Intelecto"],["Ocultismo","Intelecto"],
["Percepção","Presença"],["Pilotagem","Agilidade"],
["Pontaria","Agilidade"],["Profissão","Intelecto"],
["Reflexos","Agilidade"],["Religião","Presença"],
["Sobrevivência","Intelecto"],["Tática","Intelecto"],
["Tecnologia","Intelecto"],["Vontade","Presença"]
];

const blank=()=>({
  characters:[],
  campaigns:[],
  library:[],
  combat:[],
  notes:""
});

let db;
try {
  db=JSON.parse(localStorage.getItem("mesaArcana"))||blank();
} catch {
  db=blank();
}

function save(){
  localStorage.setItem("mesaArcana",JSON.stringify(db));
}

function esc(s=""){
  return String(s).replace(/[&<>"']/g,c=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function toast(t){
  let e=$("#toast");
  e.textContent=t;
  e.classList.add("show");
  setTimeout(()=>e.classList.remove("show"),2400);
}

let view="home";

function go(v){
  view=v;

  document.querySelectorAll(".nav-item").forEach(b=>{
    b.classList.toggle("active",b.dataset.view===v);
  });

  $("#page-title").textContent=({
    home:"Visão geral",
    characters:"Personagens",
    campaigns:"Campanhas",
    gm:"Painel do mestre",
    library:"Biblioteca",
    dice:"Rolagem de dados",
    combat:"Combate"
  })[v];

  render();
}

$("#nav").addEventListener("click",e=>{
  let b=e.target.closest("[data-view]");
  if(b)go(b.dataset.view);
});

function empty(title,desc){
  return `<div class="empty"><b>${title}</b>${desc}</div>`;
}

function btn(label,action,cls=""){
  return `<button class="btn ${cls}" data-action="${action}">${label}</button>`;
}

function render(){
  let a=$("#app");

  if(view==="home")a.innerHTML=home();
  if(view==="characters")a.innerHTML=characters();
  if(view==="campaigns")a.innerHTML=campaigns();
  if(view==="gm")a.innerHTML=gm();
  if(view==="library")a.innerHTML=library();
  if(view==="dice")a.innerHTML=dice();
  if(view==="combat")a.innerHTML=combat();
}

function home(){
  return `
  <div class="grid stats">
    <div class="card">
      <div class="stat-label">PERSONAGENS</div>
      <div class="stat-number">${db.characters.length}</div>
    </div>
    <div class="card">
      <div class="stat-label">CAMPANHAS</div>
      <div class="stat-number">${db.campaigns.length}</div>
    </div>
    <div class="card">
      <div class="stat-label">ITENS NA BIBLIOTECA</div>
      <div class="stat-number">${db.library.length}</div>
    </div>
    <div class="card">
      <div class="stat-label">PARTICIPANTES NO COMBATE</div>
      <div class="stat-number">${db.combat.length}</div>
    </div>
  </div>

  <div class="grid two-col">
    <section class="card">
      <div class="section-head">
        <h2>Personagens recentes</h2>
        ${btn("Ver todos","characters")}
      </div>

      ${db.characters.length?
      `<div class="item-list">
        ${db.characters.slice(-4).reverse().map(c=>`
          <div class="list-row">
            <div>
              <strong>${esc(c.name)}</strong>
              <small>${esc(c.class||"Sem classe")} • ${esc(c.campaign||"Sem campanha")}</small>
            </div>
            <span class="tag">${esc(c.nex||"0")} NEX</span>
          </div>
        `).join("")}
      </div>`:
      empty("Sua mesa começa aqui","Crie seu primeiro personagem para começar.")}
    </section>

    <section class="card">
      <div class="section-head"><h2>Atalhos</h2></div>
      <div class="item-list">
        ${btn("＋ Criar personagem","new-character","primary")}
        ${btn("＋ Criar campanha","new-campaign")}
        ${btn("⚄ Rolar dados","dice")}
        ${btn("⚔ Abrir combate","combat")}
      </div>
    </section>
  </div>`;
}

function characters(){
  return `
  <div class="section-head">
    <div>
      <h2>Suas fichas</h2>
      <div class="muted small">Crie, edite e compartilhe personagens.</div>
    </div>
    ${btn("＋ Novo personagem","new-character","primary")}
  </div>

  <div class="grid three-col">
    ${db.characters.map(c=>`
      <div class="card">
        <div class="section-head">
          <h2>${esc(c.name)}</h2>
          <span class="tag">${esc(c.nex||0)} NEX</span>
        </div>

        <p class="muted small">
          ${esc(c.class||"Classe não definida")} •
          ${esc(c.origin||"Origem não definida")}
        </p>

        <div class="attr-grid">
          ${ATTRS.map(k=>`
            <div class="attr-box">
              <b>${Number(c.attrs?.[k]||0)}</b>
              <span>${k.slice(0,3).toUpperCase()}</span>
            </div>
          `).join("")}
        </div>

        <p class="small muted">
          PV ${esc(c.hp||0)} •
          SAN ${esc(c.san||0)} •
          PE ${esc(c.pe||0)}
        </p>

        <div class="dice-controls">
          ${btn("Abrir / editar","edit-char:"+c.id)}
          ${btn("Compartilhar","share-char:"+c.id)}
          ${btn("Excluir","delete-char:"+c.id,"danger")}
        </div>
      </div>
    `).join("")||
    empty("Nenhuma ficha criada","Clique em Novo personagem para criar uma.")}
  </div>`;
}

function campaigns(){
  return `
  <div class="section-head">
    <div>
      <h2>Campanhas</h2>
      <div class="muted small">Organize aventuras, jogadores e anotações.</div>
    </div>
    ${btn("＋ Nova campanha","new-campaign","primary")}
  </div>

  <div class="grid two-col">
    ${db.campaigns.map(c=>`
      <div class="card">
        <h2>${esc(c.name)}</h2>
        <p class="muted">
          ${esc(c.system||"Sistema livre")} •
          Mestre: ${esc(c.gm||"Não definido")}
        </p>
        <p>${esc(c.description||"Sem descrição.")}</p>

        <div class="section-head">
          <span class="tag">
            ${db.characters.filter(x=>x.campaign===c.name).length}
            personagens vinculados
          </span>
          ${btn("Excluir","delete-camp:"+c.id,"danger")}
        </div>
      </div>
    `).join("")||
    empty("Nenhuma campanha","Crie uma campanha e vincule seus personagens.")}
  </div>`;
}

function gm(){
  return `
  <div class="grid two-col">
    <section class="card">
      <h2>Anotações do mestre</h2>
      <p class="muted small">Ideias, pistas, NPCs e acontecimentos da sessão.</p>

      <textarea id="gm-notes" style="min-height:260px"
      placeholder="Escreva suas anotações aqui...">${esc(db.notes||"")}</textarea>

      <div class="modal-actions">
        ${btn("Salvar anotações","save-notes","primary")}
      </div>
    </section>

    <section class="card">
      <h2>Ferramentas rápidas</h2>

      <div class="item-list" style="margin-top:15px">
        ${btn("Rolar dados","dice")}
        ${btn("Gerenciar iniciativa","combat")}
        ${btn("Biblioteca de recursos","library")}
      </div>

      <div class="section-head">
        <h2>Jogadores e personagens</h2>
      </div>

      ${db.characters.map(c=>`
        <div class="list-row">
          <div>
            <strong>${esc(c.player||"Jogador não informado")}</strong>
            <small>${esc(c.name)} • ${esc(c.class||"")}</small>
          </div>
          <span class="tag">${esc(c.nex||0)} NEX</span>
        </div>
      `).join("")||
      empty("Sem jogadores","Os personagens aparecerão aqui.")}
    </section>
  </div>`;
}

function library(){
  return `
  <div class="section-head">
    <div>
      <h2>Biblioteca</h2>
      <div class="muted small">
        Cadastre suas próprias habilidades, itens, armas e rituais.
      </div>
    </div>
    ${btn("＋ Adicionar recurso","new-resource","primary")}
  </div>

  <div class="grid two-col">
    ${db.library.map(x=>`
      <div class="card">
        <div class="section-head">
          <h2>${esc(x.name)}</h2>
          <span class="tag">${esc(x.type)}</span>
        </div>

        <p>${esc(x.description||"Sem descrição.")}</p>
        <small class="muted">${esc(x.detail||"")}</small>

        <div class="modal-actions">
          ${btn("Excluir","delete-resource:"+x.id,"danger")}
        </div>
      </div>
    `).join("")||
    empty("Biblioteca vazia","Adicione habilidades, armas, itens ou rituais.")}
  </div>`;
}

function dice(){
  return `
  <div class="grid two-col">
    <section class="card">
      <h2>Rolagem rápida</h2>
      <p class="muted small">Escolha o dado e a quantidade.</p>

      <div class="form-grid">
        <div class="field">
          <label>Quantidade</label>
          <input id="dice-count" type="number" min="1" max="100" value="1">
        </div>

        <div class="field">
          <label>Tipo de dado</label>
          <select id="dice-type">
            ${[4,6,8,10,12,20,100].map(n=>
              `<option value="${n}">d${n}</option>`
            ).join("")}
          </select>
        </div>

        <div class="field">
          <label>Bônus / modificador</label>
          <input id="dice-mod" type="number" value="0">
        </div>

        <div class="field">
          <label>Descrição (opcional)</label>
          <input id="dice-label" placeholder="Ex.: teste de investigação">
        </div>
      </div>

      <div class="modal-actions">
        ${btn("Rolar dados","roll","primary")}
      </div>

      <div id="dice-output" class="dice-result">—</div>
      <div id="dice-breakdown" class="muted small" style="text-align:center"></div>
    </section>

    <section class="card">
      <h2>Como usar</h2>
      <p class="muted">
        Use a rolagem para testes, ataques e efeitos.
        O resultado é gerado aleatoriamente no seu navegador.
      </p>
      <div class="list-row">
        <strong>Exemplo: 2d20 + 5</strong>
        <span class="tag">Teste</span>
      </div>
    </section>
  </div>`;
}

function combat(){
  return `
  <div class="section-head">
    <div>
      <h2>Ordem de combate</h2>
      <div class="muted small">
        Adicione participantes e organize a iniciativa.
      </div>
    </div>
    ${btn("＋ Adicionar participante","new-combat","primary")}
  </div>

  <section class="card">
    <div class="combat-row muted small" style="padding:8px">
      <span>PARTICIPANTE</span>
      <span>INICIATIVA</span>
      <span>PV ATUAIS</span>
      <span></span>
    </div>

    ${[...db.combat].sort((a,b)=>Number(b.init)-Number(a.init)).map(x=>`
      <div class="combat-row list-row">
        <strong>${esc(x.name)}</strong>

        <input aria-label="Iniciativa" type="number"
        value="${Number(x.init)||0}"
        data-combat="${x.id}" data-key="init">

        <input aria-label="Pontos de vida" type="number"
        value="${Number(x.hp)||0}"
        data-combat="${x.id}" data-key="hp">

        ${btn("×","remove-combat:"+x.id,"danger")}
      </div>
    `).join("")||
    empty("Combate ainda não começou","Adicione personagens ou NPCs para montar a iniciativa.")}
  </section>`;
}

function openModal(title,body,submit){
  $("#modal").innerHTML=`
    <h2>${title}</h2>
    ${body}
    <div class="modal-actions">
      <button class="btn subtle" data-action="close-modal">Cancelar</button>
      <button class="btn primary" id="modal-submit">${submit||"Salvar"}</button>
    </div>
  `;

  $("#modal-backdrop").classList.add("show");
}

function field(label,name,value="",type="text",full=false){
  return `
  <div class="field ${full?"full":""}">
    <label>${label}</label>
    <input name="${name}" type="${type}" value="${esc(value)}">
  </div>`;
}

function formData(){
  return Object.fromEntries(new FormData($("#modal-form")).entries());
}

function newCharacter(old){
  let c=old||{
    attrs:{},
    skills:{},
    weapons:[],
    items:[],
    abilities:[],
    rituals:[]
  };

  let body=`
  <form id="modal-form">
    <div class="form-grid">
      ${field("Nome","name",c.name)}
      ${field("Jogador","player",c.player)}
      ${field("Classe","class",c.class)}
      ${field("Origem","origin",c.origin)}
      ${field("NEX / nível","nex",c.nex||0,"number")}
      ${field("Campanha","campaign",c.campaign)}
      ${field("Pontos de vida","hp",c.hp||0,"number")}
      ${field("Sanidade","san",c.san||0,"number")}
      ${field("Pontos de esforço","pe",c.pe||0,"number")}
    </div>

    <h3>Atributos</h3>

    <div class="attr-grid">
      ${ATTRS.map(k=>`
        <div class="field">
          <label>${k}</label>
          <input name="attr_${k}" type="number"
          min="0" max="10"
          value="${Number(c.attrs?.[k]||0)}">
        </div>
      `).join("")}
    </div>

    <h3>Perícias — bônus calculado</h3>
    <p class="muted small">
      O valor total soma o atributo-base + graduação informada.
    </p>

    <div class="skill-grid">
      ${SKILLS.map(([s,a])=>`
        <div class="skill-row">
          <span>${s} <small class="muted">(${a.slice(0,3)})</small></span>

          <input aria-label="Graduação ${s}"
          name="skill_${s}" type="number"
          value="${Number(c.skills?.[s]||0)}"
          data-skill="${s}" data-attr="${a}">

          <b id="total-${s.replace(/[^a-z]/gi,"")}">
            ${Number(c.attrs?.[a]||0)+Number(c.skills?.[s]||0)}
          </b>
        </div>
      `).join("")}
    </div>

    <h3>Equipamentos e habilidades</h3>

    ${field("Armas (separe por vírgula)","weapons",
    (c.weapons||[]).join(", "),"text",true)}

    ${field("Itens / inventário","items",
    (c.items||[]).join(", "),"text",true)}

    ${field("Habilidades","abilities",
    (c.abilities||[]).join(", "),"text",true)}

    ${field("Rituais","rituals",
    (c.rituals||[]).join(", "),"text",true)}

    <div class="field full">
      <label>História / anotações</label>
      <textarea name="bio">${esc(c.bio||"")}</textarea>
    </div>
  </form>`;

  openModal(old?"Editar personagem":"Novo personagem",body);

  $("#modal-submit").onclick=()=>{
    let f=formData(),attrs={},skills={};

    ATTRS.forEach(k=>{
      attrs[k]=Number(f["attr_"+k]||0);
    });

    SKILLS.forEach(([s])=>{
      skills[s]=Number(f["skill_"+s]||0);
    });

    let val={
      ...c,
      ...f,
      id:c.id||crypto.randomUUID(),
      attrs,
      skills,
      weapons:split(f.weapons),
      items:split(f.items),
      abilities:split(f.abilities),
      rituals:split(f.rituals)
    };

    ["attr_","skill_","weapons","items","abilities","rituals"].forEach(k=>{
      Object.keys(val)
      .filter(x=>x.startsWith(k))
      .forEach(x=>delete val[x]);
    });

    let i=db.characters.findIndex(x=>x.id===val.id);

    if(i>=0)db.characters[i]=val;
    else db.characters.push(val);

    save();
    closeModal();
    render();
    toast("Personagem salvo!");
  };

  $("#modal").addEventListener("input",e=>{
    if(e.target.dataset.skill){
      let a=e.target.dataset.attr;
      let s=e.target.dataset.skill;
      let attr=$("#modal-form").elements["attr_"+a];
      let out=$("#total-"+s.replace(/[^a-z]/gi,""));

      if(out){
        out.textContent=Number(attr.value||0)+Number(e.target.value||0);
      }
    }
  });
}

function split(s){
  return String(s||"").split(",").map(x=>x.trim()).filter(Boolean);
}

function newCampaign(){
  openModal("Nova campanha",`
    <form id="modal-form">
      <div class="form-grid">
        ${field("Nome da campanha","name")}
        ${field("Sistema","system","Ordem Paranormal")}
        ${field("Mestre","gm")}
        ${field("Descrição","description","", "text",true)}
      </div>
    </form>
  `);

  $("#modal-submit").onclick=()=>{
    let x=formData();

    if(!x.name)return toast("Informe o nome.");

    db.campaigns.push({...x,id:crypto.randomUUID()});

    save();
    closeModal();
    render();
    toast("Campanha criada!");
  };
}

function newResource(){
  openModal("Adicionar à biblioteca",`
    <form id="modal-form">
      <div class="form-grid">
        ${field("Nome","name")}

        <div class="field">
          <label>Categoria</label>
          <select name="type">
            <option>Habilidade</option>
            <option>Arma</option>
            <option>Item</option>
            <option>Ritual</option>
            <option>Equipamento</option>
            <option>NPC</option>
          </select>
        </div>

        ${field("Dano / efeito / detalhe","detail")}

        <div class="field full">
          <label>Descrição</label>
          <textarea name="description"></textarea>
        </div>
      </div>
    </form>
  `);

  $("#modal-submit").onclick=()=>{
    let x=formData();

    if(!x.name)return toast("Informe o nome.");

    db.library.push({...x,id:crypto.randomUUID()});

    save();
    closeModal();
    render();
    toast("Recurso adicionado!");
  };
}

function newCombat(){
  openModal("Adicionar participante",`
    <form id="modal-form">
      <div class="form-grid">
        ${field("Nome","name")}
        ${field("Iniciativa","init",0,"number")}
        ${field("PV atuais","hp",0,"number")}
      </div>
    </form>
  `);

  $("#modal-submit").onclick=()=>{
    let x=formData();

    if(!x.name)return toast("Informe o nome.");

    db.combat.push({...x,id:crypto.randomUUID()});

    save();
    closeModal();
    render();
  };
}

function closeModal(){
  $("#modal-backdrop").classList.remove("show");
}

$("#modal-backdrop").addEventListener("click",e=>{
  if(e.target.id==="modal-backdrop")closeModal();
});

$("#app").addEventListener("click",e=>{
  let b=e.target.closest("[data-action]");
  if(!b)return;

  let a=b.dataset.action;

  if(["home","characters","campaigns","gm","library","dice","combat"].includes(a))
    return go(a);

  if(a==="new-character")return newCharacter();
  if(a==="new-campaign")return newCampaign();
  if(a==="new-resource")return newResource();
  if(a==="new-combat")return newCombat();
  if(a==="close-modal")return closeModal();

  if(a==="save-notes"){
    db.notes=$("#gm-notes").value;
    save();
    return toast("Anotações salvas!");
  }

  if(a==="roll")return roll();

  if(a.startsWith("edit-char:")){
    return newCharacter(db.characters.find(x=>x.id===a.split(":")[1]));
  }

  if(a.startsWith("delete-char:")){
    if(confirm("Excluir esta ficha?")){
      db.characters=db.characters.filter(x=>x.id!==a.split(":")[1]);
      save();
      render();
    }
  }

  if(a.startsWith("share-char:")){
    let c=db.characters.find(x=>x.id===a.split(":")[1]);
    download(c,`ficha-${c.name.replace(/\W+/g,"-")}.json`);
    toast("Ficha exportada para compartilhar.");
  }

  if(a.startsWith("delete-camp:")){
    db.campaigns=db.campaigns.filter(x=>x.id!==a.split(":")[1]);
    save();
    render();
  }

  if(a.startsWith("delete-resource:")){
    db.library=db.library.filter(x=>x.id!==a.split(":")[1]);
    save();
    render();
  }

  if(a.startsWith("remove-combat:")){
    db.combat=db.combat.filter(x=>x.id!==a.split(":")[1]);
    save();
    render();
  }
});

function roll(){
  let n=Math.max(1,Math.min(100,Number($("#dice-count").value)||1));
  let s=Number($("#dice-type").value);
  let m=Number($("#dice-mod").value)||0;

  let vals=Array.from({length:n},()=>Math.floor(Math.random()*s)+1);
  let sum=vals.reduce((a,b)=>a+b,0)+m;

  $("#dice-output").textContent=sum;

  $("#dice-breakdown").textContent=
    `${$("#dice-label").value||n+"d"+s}: [${vals.join(", ")}] ${m>=0?"+":""}${m} = ${sum}`;
}

function download(data,name){
  let blob=new Blob([JSON.stringify(data,null,2)],{
    type:"application/json"
  });

  let u=URL.createObjectURL(blob);
  let a=document.createElement("a");

  a.href=u;
  a.download=name;
  a.click();

  URL.revokeObjectURL(u);
}

$("#export-btn").onclick=()=>{
  download(db,"backup-mesa-arcana.json");
};

$("#import-btn").onclick=()=>{
  $("#import-file").click();
};

$("#import-file").onchange=async e=>{
  try{
    let x=JSON.parse(await e.target.files[0].text());

    if(x.characters&&x.campaigns){
      db=x;
      save();
      render();
      toast("Backup importado!");
    }
    else if(x.name&&x.attrs){
      db.characters.push(x);
      save();
      render();
      toast("Ficha importada!");
    }
    else throw 0;

  }catch{
    alert("Arquivo JSON inválido.");
  }

  e.target.value="";
};

$("#app").addEventListener("change",e=>{
  let id=e.target.dataset.combat;
  let key=e.target.dataset.key;

  if(id&&key){
    let x=db.combat.find(c=>c.id===id);
    x[key]=Number(e.target.value)||0;
    save();

    if(key==="init")render();
  }
});

render();
