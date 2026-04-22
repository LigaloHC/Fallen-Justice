import { FallenActorSheet } from "./actor-sheet.mjs";
import { FallenItemSheet } from "./item-sheet.mjs"; // <--- Nueva línea

Hooks.once("init", async function() {
  console.log("Fallen Justice | Inicializando sistema...");

  // --- REGISTRO DE ACTORES ---
  Actors.unregisterSheet("core", ActorSheet);
  Actors.registerSheet("fallen-justice", FallenActorSheet, {
    types: ["character"],
    makeDefault: true,
    label: "Hoja de Vigilante"
  });

  // --- REGISTRO DE ÍTEMS ---
  // Esto es lo que permite que tus rasgos y arquetipos usen tus plantillas .hbs
  Items.unregisterSheet("core", ItemSheet);
  Items.registerSheet("fallen-justice", FallenItemSheet, {
    makeDefault: true,
    label: "Hoja de Objeto Fallen"
  });

  // --- PRE-CARGA DE PLANTILLAS ---
  // Evita errores visuales al cargar las hojas por primera vez
  loadTemplates([
    "systems/fallen-justice/templates/actor-sheet.hbs",
    "systems/fallen-justice/templates/item-rasgo-sheet.hbs",
    "systems/fallen-justice/templates/item-rasgoArquetipo-sheet.hbs",
    "systems/fallen-justice/templates/item-arquetipo-sheet.hbs"
  ]);
});
