/**
 * Clase base para los Items del sistema Fallen Justice.
 * @extends {ItemSheet}
 */
export class FallenItemSheet extends ItemSheet {

  /** @override */
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["fallen-justice", "sheet", "item"],
      width: 520,
      height: 550, // Aumentado un poco para dar espacio al selector
      tabs: [{ navSelector: ".sheet-tabs", contentSelector: ".sheet-body", initial: "description" }]
    });
  }

  /** @override */
  get template() {
    const path = "systems/fallen-justice/templates";
    // Nota: Asegúrate de que el archivo se llame "item-arma-sheet.hbs"
    return `${path}/item-${this.item.type}-sheet.hbs`;
  }

  /** @override */
  getData() {
    const context = super.getData();
    const itemData = context.item;

    // Pasamos los datos del sistema al HTML
    context.system = itemData.system;
    
    // Configuración específica para el sistema
    context.config = {
      // Lista para el selector de categorías de armas
      categoriasArma: {
        "sin_armas": "Sin Armas",
        "ligera": "Ligera",
        "pesada": "Pesada",
        "proyectiles": "Proyectiles"
      }
    };

    // Si ya tienes un archivo de configuración global, podrías usar:
    // context.config = CONFIG.FALLEN; 

    return context;
  }

  /** @override */
  activateListeners(html) {
    super.activateListeners(html);

    // Si no es editable, no activar listeners de interacción
    if (!this.options.editable) return;

    // Aquí puedes añadir lógica para botones o acciones especiales dentro del ítem
  }
}
