
function newCharacter(old){
  let c=old||{
    attrs:{},
    skills:{},
    weapons:[],
    items:[],
    abilities:[],
    rituals:[]
  };

  const classes={
    "Combatente":"Especialista em combate, armas e confrontos físicos.",
    "Especialista":"Especialista em investigação, perícias, tecnologia e conhecimento.",
    "Ocultista":"Estudioso do paranormal, capaz de compreender e utilizar rituais."
  };

  let initialAttrs={};

  ATTRS.forEach(k=>{
    initialAttrs[k]=Math.max(1,Math.min(3,Number(c.attrs?.[k]??1)));
  });

  const selectedClass=classes[c.class]?c.class:"Combatente";

  let body=`
  <form id="modal-form">

    <h3>Identidade do personagem</h3>

    <div class="form-grid">
      ${field("Nome","name",c.name)}
      ${field("Jogador","player",c.player)}

      <div class="field">
        <label>Classe</label>
        <select name="class" id="character-class">
          ${Object.keys(classes).map(k=>`
            <option value="${k}" ${selectedClass===k?"selected":""}>
              ${k}
            </option>
          `).join("")}
        </select>
      </div>

      ${field("Origem","origin",c.origin)}
      ${field("NEX / nível","nex",c.nex||0,"number")}
      ${field("Campanha","campaign",c.campaign)}
      ${field("Pontos de vida","hp",c.hp||0,"number")}
      ${field("Sanidade","san",c.san||0,"number")}
      ${field("Pontos de esforço","pe",c.pe||0,"number")}
    </div>

    <div class="card" style="margin-top:15px">
      <h3>Descrição da classe</h3>
      <p id="class-description" class="muted">
        ${classes[selectedClass]}
      </p>
    </div>

    <h3>Distribuição de atributos</h3>

    <p class="muted small">
      Todos começam com 1 ponto. Você possui mais 4 pontos para distribuir.
    </p>

    <div class="card">
      <div class="section-head">
        <strong>Pontos restantes</strong>
        <span class="tag" id="points-left">4 pontos</span>
      </div>

      <div class="attr-grid">
        ${ATTRS.map(k=>`
          <div class="field">
            <label>${k}</label>
            <input
              name="attr_${k}"
              type="number"
              min="1"
              max="3"
              value="${initialAttrs[k]}"
              data-attribute="${k}"
            >
          </div>
        `).join("")}
      </div>
    </div>

    <h3>Perícias</h3>
    <p class="muted small">
      O bônus total soma o atributo correspondente e a graduação da perícia.
    </p>

    <div class="skill-grid">
      ${SKILLS.map(([s,a])=>`
        <div class="skill-row">
          <span>${s} <small class="muted">(${a.slice(0,3)})</small></span>

          <input
            aria-label="Graduação ${s}"
            name="skill_${s}"
            type="number"
            value="${Number(c.skills?.[s]||0)}"
            data-skill="${s}"
            data-attr="${a}"
          >

          <b id="total-${s.replace(/[^a-z]/gi,"")}">
            ${Number(initialAttrs[a]||1)+Number(c.skills?.[s]||0)}
          </b>
        </div>
      `).join("")}
    </div>

    <h3>Equipamentos e habilidades</h3>

    ${field("Armas","weapons",(c.weapons||[]).join(", "),"text",true)}

    ${field("Itens / inventário","items",(c.items||[]).join(", "),"text",true)}

    ${field("Habilidades","abilities",(c.abilities||[]).join(", "),"text",true)}

    ${field("Rituais","rituals",(c.rituals||[]).join(", "),"text",true)}

    <div class="field full">
      <label>História / anotações</label>
      <textarea name="bio">${esc(c.bio||"")}</textarea>
    </div>

  </form>`;

  openModal(old?"Editar personagem":"Criar personagem",body);

  const form=$("#modal-form");

  function updatePoints(){
    let used=0;

    ATTRS.forEach(k=>{
      let input=form.elements["attr_"+k];
      used+=Number(input.value)-1;
    });

    $("#points-left").textContent=(4-used)+" pontos";
    $("#points-left").style.color=used===4?"#69d6a3":"#d6bdff";

    return used;
  }

  function updateSkills(){
    SKILLS.forEach(([s,a])=>{
      let input=form.elements["attr_"+a];
      let skill=form.elements["skill_"+s];
      let output=$("#total-"+s.replace(/[^a-z]/gi,""));

      if(output){
        output.textContent=
          Number(input.value||1)+Number(skill.value||0);
      }
    });
  }

  $("#character-class").onchange=()=>{
    $("#class-description").textContent=
      classes[$("#character-class").value];
  };

  ATTRS.forEach(k=>{
    form.elements["attr_"+k].oninput=e=>{
      let input=e.target;
      let value=Math.max(1,Math.min(3,Number(input.value)||1));

      input.value=value;

      if(updatePoints()>4){
        input.value=1;
        updatePoints();
        toast("Você não possui pontos suficientes!");
      }

      updateSkills();
    };
  });

  form.addEventListener("input",e=>{
    if(e.target.dataset.skill){
      updateSkills();
    }
  });

  updatePoints();

  $("#modal-submit").onclick=()=>{
    let f=formData();

    if(!f.name){
      toast("Digite o nome do personagem!");
      return;
    }

    let attrs={};
    let skills={};

    ATTRS.forEach(k=>{
      attrs[k]=Number(f["attr_"+k]||1);
    });

    let used=ATTRS.reduce((sum,k)=>sum+attrs[k]-1,0);

    if(used!==4){
      toast("Distribua todos os 4 pontos de atributos!");
      return;
    }

    if(Object.values(attrs).some(v=>v<1||v>3)){
      toast("Os atributos devem ficar entre 1 e 3!");
      return;
    }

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

    if(i>=0){
      db.characters[i]=val;
    }else{
      db.characters.push(val);
    }

    save();
    closeModal();
    render();
    toast("Personagem criado com sucesso!");
  };
}
