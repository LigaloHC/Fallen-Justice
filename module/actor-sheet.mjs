export class FallenActorSheet extends (foundry.applications?.sheets?.ActorSheetV1 || ActorSheet) {
  
  /** @override */
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["fallen-justice", "sheet", "actor"],
      template: "systems/fallen-justice/templates/actor-sheet.hbs",
      width: 950, 
      height: 750,
      resizable: true,
      tabs: [{ navSelector: ".sheet-tabs", contentSelector: ".sheet-body", initial: "rasgos" }]
    });
  }

  /** @override */
  getData() {
    const context = super.getData();
    context.system = this.actor.system;
    
    // Lógica de Experiencia
    const exp = context.system.experiencia || { total: 0, gastada: 0 };
    context.expTotal = exp.total || 0;
    context.expGastada = exp.gastada || 0;
    context.expRestante = context.expTotal - context.expGastada;
    
    // Arquetipo
    context.arquetipo = this.actor.items.find(i => i.type === "arquetipo");

    // Estrés Personaje
    const estresMax = this.actor.system.estres?.max ?? 6;
    const estresVal = this.actor.system.estres?.value ?? 0;
    context.estresPips = Array.from({ length: estresMax }, (_, i) => ({
      filled: (i + 1) <= estresVal,
      value: i + 1
    }));

    // --- ORGANIZAR ITEMS ---
    const rasgosArquetipo = [];
    const rasgosAdquiridos = [];
    const armas = [];
    const articulosCinturon = [];
    const mejorasVehiculo = [];

    for (let i of this.actor.items) {
      if (i.type === "rasgoArquetipo") rasgosArquetipo.push(i);
      else if (i.type === "rasgo") rasgosAdquiridos.push(i);
      else if (i.type === "arma") armas.push(i);
      else if (i.type === "articuloCinturon") articulosCinturon.push(i);
      else if (i.type === "mejoraVehiculo") mejorasVehiculo.push(i);
    }

    context.rasgosArquetipo = rasgosArquetipo;
    context.rasgos = rasgosAdquiridos;
    context.armas = armas;
    context.articulosCinturon = articulosCinturon;
    context.mejorasVehiculo = mejorasVehiculo;

    // --- LÓGICA DEL CINTURÓN ---
    const cint = context.system.cinturon || {};
    let totales = 0;
    if (cint.cintura) totales += 8;
    if (cint.muslo) totales += 6;
    if (cint.biceps) totales += 4;
    if (cint.torso) totales += 6;

    const gastadas = articulosCinturon.reduce((acc, item) => {
      return acc + (Number(item.system.ranuras) || 0);
    }, 0);

    context.ranurasTotales = totales;
    context.ranurasGastadas = gastadas;
    context.ranurasRestantes = totales - gastadas;

    // --- LÓGICA VEHÍCULO ---
    const vEstresMax = this.actor.system.vehiculo?.estres?.max ?? 6;
    const vEstresVal = this.actor.system.vehiculo?.estres?.value ?? 0;
    context.vehiculoEstresPips = Array.from({ length: vEstresMax }, (_, i) => ({
      filled: (i + 1) <= vEstresVal,
      value: i + 1
    }));

    context.config = {
      tiposChasis: {
        "motocicleta": "Motocicleta",
        "automovil": "Automóvil",
        "autoPesado": "Auto Pesado",
        "todoTerreno": "Todo Terreno",
        "vjg": "VJG (Jodidamente Grande)"
      }
    };

    return context;
  }

  /** @override */
  activateListeners(html) {
    super.activateListeners(html);

    // Tiradas
    html.find('.roll-action').click(ev => {
        ev.preventDefault();
        this._onRollDialog();
    });

    // Borrar Items
    html.find('.item-delete').click(ev => {
      ev.preventDefault();
      const li = $(ev.currentTarget).closest(".item-entry, .arquetipo-card");
      const itemId = li.data("item-id");
      if (itemId) this.actor.deleteEmbeddedDocuments("Item", [itemId]);
    });

    // Editar Items
    html.find('.item-edit').click(ev => {
      const li = $(ev.currentTarget).closest(".item-entry");
      const item = this.actor.items.get(li.data("item-id"));
      if (item) item.sheet.render(true);
    });

    // Crear Items
    html.find('.item-create').click(ev => {
      ev.preventDefault();
      const type = ev.currentTarget.dataset.type;
      const itemData = { 
        name: `Nuevo ${type}`, 
        type: type,
        img: type === "arma" ? "icons/svg/sword.svg" : "icons/svg/mystery-man.svg" 
      };
      return this.actor.createEmbeddedDocuments("Item", [itemData]);
    });

    // Estrés PERSONAJE
    html.find('.stress-pip:not(.vehiculo-stress-pip)').click(ev => {
      const index = parseInt(ev.currentTarget.dataset.index);
      const currentVal = this.actor.system.estres.value;
      let newVal = (index === 1 && currentVal === 1) ? 0 : (index === currentVal ? index - 1 : index);
      this.actor.update({ "system.estres.value": newVal });
    });

    // Estrés VEHÍCULO
    html.find('.vehiculo-stress-pip').click(ev => {
      const index = parseInt(ev.currentTarget.dataset.index);
      const currentVal = this.actor.system.vehiculo.estres.value;
      let newVal = (index === 1 && currentVal === 1) ? 0 : (index === currentVal ? index - 1 : index);
      this.actor.update({ "system.vehiculo.estres.value": newVal });
    });
  }

  async _onDropItemCreate(itemData) {
    if (itemData.type === "arquetipo") {
      const estresBase = parseInt(itemData.system.estresInicial) || 6;
      await this.actor.update({
        "system.estres.max": estresBase,
        "system.estres.value": 0 
      });

      const nombresRasgos = [
        itemData.system.rasgo1, 
        itemData.system.rasgo2, 
        itemData.system.rasgo3,
        itemData.system.rasgo4
      ].filter(n => n && n.trim() !== "");

      const rasgosParaCrear = [];
      for (let nombre of nombresRasgos) {
        const itemEncontrado = game.items.contents.find(i => i.name === nombre);
        rasgosParaCrear.push({
          name: nombre,
          type: "rasgoArquetipo",
          img: itemEncontrado?.img || "icons/svg/star-filled.svg",
          system: { description: itemEncontrado?.system?.description || "" }
        });
      }
      if (rasgosParaCrear.length > 0) await this.actor.createEmbeddedDocuments("Item", rasgosParaCrear);
    }
    return super._onDropItemCreate(itemData);
  }

  async _onRollDialog() {
    const template = `
      <form style="padding: 10px;">
        <div style="margin-bottom: 10px;">
          <label style="display: block; font-weight: bold;">Tipo de Tirada:</label>
          <select id="roll-mode" style="width: 100%;">
            <option value="3">Ventaja (3d6)</option>
            <option value="2" selected>Normal (2d6)</option>
            <option value="1">Desventaja (1d6)</option>
          </select>
        </div>
        <div style="display: flex; align-items: center; gap: 10px;">
          <input type="checkbox" id="roll-focus" style="margin: 0;">
          <label for="roll-focus" style="font-weight: bold;">¿Usar Foco? (Éxito con 4+)</label>
        </div>
      </form>`;

    new Dialog({
      title: "Lanzamiento de Dados",
      content: template,
      buttons: {
        roll: {
          icon: '<i class="fas fa-dice"></i>',
          label: "¡Lanzar!",
          callback: (html) => {
            const dice = parseInt(html.find('#roll-mode').val());
            const focus = html.find('#roll-focus').is(':checked');
            this._executeTinyRoll(dice, focus);
          }
        }
      },
      default: "roll"
    }).render(true);
  }

  async _executeTinyRoll(numDice, hasFocus) {
    const roll = await new Roll(`${numDice}d6`).evaluate();
    const threshold = hasFocus ? 4 : 5;
    const successes = roll.dice[0].results.filter(r => r.result >= threshold).length;
    const label = successes > 0 ? "¡ÉXITO!" : "FALLO";
    const color = successes > 0 ? "#2d5a27" : "#8a1a1a";

    let messageContent = `
      <div style="border: 2px solid ${color}; padding: 8px; border-radius: 4px; background: #f8f8f8;">
        <h3 style="text-align: center; color: ${color}; border-bottom: 1px solid ${color}; margin: 0 0 5px 0;">${label}</h3>
        <p style="text-align: center; font-size: 0.9em;">Tirada ${numDice}d6 (${threshold}+)</p>
        <div style="display: flex; justify-content: center; gap: 8px; margin: 8px 0;">
          ${roll.dice[0].results.map(r => `<span style="border: 1px solid #666; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; background: white;">${r.result}</span>`).join('')}
        </div>
        <p style="text-align: center; font-weight: bold;">Éxitos: ${successes}</p>
      </div>`;

    roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this.actor }), content: messageContent });
  }
}
