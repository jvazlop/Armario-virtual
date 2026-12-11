#!/usr/bin/env node
// DAWFS · Comprueba que OpenCode registra en Langfuse tu trabajo en el proyecto, y solo eso.
// Uso: desde la carpeta de tu repositorio, después de hacer una pregunta corta al agente,
//   macOS / Linux:        node ~/.config/opencode/comprobar-registro.mjs
//   Windows (PowerShell): node $HOME\.config\opencode\comprobar-registro.mjs
// Lee tu configuración personal (<carpeta personal>/.config/opencode/), la del repositorio
// en el que estás y la de las carpetas superiores, y consulta en el servidor cuándo fue
// tu última interacción registrada. No cambia nada.
// Salida: 0 = registra solo el proyecto · 2 = registra, pero también fuera del proyecto · 1 = hay que corregir algo.

import { readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, basename, resolve } from "node:path";

const PERSONAL = join(homedir(), ".config", "opencode");
const PLUGIN = "@langfuse/opencode-observability-plugin";
const RECIENTE_MIN = 30;   // una interacción de hace menos de esto cuenta como «la prueba de ahora»
const DIAS = 7;

let errores = 0;
let fuera = null;          // fichero que activa el registro fuera del proyecto
const ok = (t) => console.log(`✅ ${t}`);
const mal = (t) => { errores++; console.log(`❌ ${t}`); };
const aviso = (t) => console.log(`⚠️  ${t}`);
const nota = (t) => console.log(`   ${t}`);

function fin() {
  console.log("");
  if (errores) { console.log("❌ Hay algo que corregir: revisa los mensajes de arriba."); process.exit(1); }
  if (fuera) { console.log("⚠️  Tu registro funciona, pero también registra tus sesiones de OpenCode fuera del proyecto."); process.exit(2); }
  console.log("✅ Tu registro funciona y registra solo el proyecto.");
  process.exit(0);
}

const existe = async (r) => { try { await stat(r); return true; } catch { return false; } };

// Quita comentarios y comas finales de un JSONC sin tocar el contenido de las cadenas.
function sinJSONC(texto) {
  let out = "", i = 0;
  while (i < texto.length) {
    const c = texto[i], d = texto[i + 1];
    if (c === '"') {
      let j = i + 1;
      while (j < texto.length && texto[j] !== '"') j += texto[j] === "\\" ? 2 : 1;
      out += texto.slice(i, j + 1); i = j + 1;
    } else if (c === "/" && d === "/") {
      while (i < texto.length && texto[i] !== "\n") i++;
    } else if (c === "/" && d === "*") {
      const j = texto.indexOf("*/", i + 2); i = j < 0 ? texto.length : j + 2;
    } else if (c === ",") {
      let j = i + 1;
      while (j < texto.length && /\s/.test(texto[j])) j++;
      if (texto[j] !== "}" && texto[j] !== "]") out += c;
      i++;
    } else { out += c; i++; }
  }
  return out;
}

async function leerConfig(ruta) {
  let texto;
  try { texto = await readFile(ruta, "utf8"); } catch (e) { return e.code === "ENOENT" || e.code === "EISDIR" ? null : { __error: e.message }; }
  try {
    const c = JSON.parse(sinJSONC(texto));
    return c && typeof c === "object" && !Array.isArray(c) ? c : { __error: "no contiene un objeto JSON" };
  } catch (e) { return { __error: e.message }; }
}

// ¿Activa este fichero el plugin de Langfuse? (campo "plugins", nombre exacto, con o sin versión)
const esPlugin = (p) => typeof p === "string" && (p === PLUGIN || p.startsWith(PLUGIN + "@"));
const activaPlugin = (c) => !!c && !c.__error && Array.isArray(c.plugins) && c.plugins.some(esPlugin);
const mencionaSingular = (c) => !!c && !c.__error && Array.isArray(c.plugin) && c.plugin.some(esPlugin);

// Ficheros de configuración de una carpeta (los que lee OpenCode).
async function configsDe(dir) {
  const out = [];
  for (const f of ["opencode.json", "opencode.jsonc", ".opencode/opencode.json", ".opencode/opencode.jsonc"]) {
    const ruta = join(dir, f);
    const c = await leerConfig(ruta);
    if (c) out.push({ ruta, c });
  }
  return out;
}

function cuando(fecha) {
  const d = new Date(fecha);
  const hoy = new Date();
  const ayer = new Date(hoy); ayer.setDate(hoy.getDate() - 1);
  const hora = d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === hoy.toDateString()) return `hoy a las ${hora}`;
  if (d.toDateString() === ayer.toDateString()) return `ayer a las ${hora}`;
  return `el ${d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })} a las ${hora}`;
}

console.log("DAWFS · Comprobación del registro de OpenCode\n");

// 1. ¿Estás en un repositorio? (.git puede ser carpeta o fichero)
const cwd = resolve(process.cwd());
let raiz = cwd;
while (!(await existe(join(raiz, ".git"))) && dirname(raiz) !== raiz) raiz = dirname(raiz);
if (!(await existe(join(raiz, ".git")))) {
  mal("No estás en la carpeta de un repositorio.");
  nota("Abre el terminal en la carpeta de tu proyecto y vuelve a ejecutar esta comprobación desde allí.");
  fin();
}
ok(`Estás en el repositorio «${basename(raiz)}».`);

// 2. Configuraciones desde esta carpeta hasta la raíz del disco
const delProyecto = [], superiores = [];
for (let d = cwd, dentro = true; ; d = dirname(d)) {
  if (resolve(d) !== resolve(PERSONAL)) (dentro ? delProyecto : superiores).push(...(await configsDe(d)));
  if (d === raiz) dentro = false;
  if (dirname(d) === d) break;
}
for (const r of [...delProyecto, ...superiores].filter((x) => x.c.__error)) mal(`${r.ruta} no es un JSON válido: ${r.c.__error}`);

// 3. El registro, activado en el repositorio
if (delProyecto.some((x) => activaPlugin(x.c))) {
  ok("El opencode.json del repositorio activa el registro: lo que hagas en este proyecto se registra.");
} else if (!delProyecto.some((x) => x.c.__error)) {
  mal("El opencode.json del repositorio no activa el registro: lo que hagas en este proyecto NO se registra.");
  if (delProyecto.some((x) => mencionaSingular(x.c))) nota('El campo se llama "plugins", en plural.');
  nota(`En el opencode.json de la raíz del repositorio tiene que estar la línea "plugins": ["${PLUGIN}@0.7.0"]`);
  nota("Si tu estudio ya la ha añadido, trae los últimos cambios de develop a tu rama. Después: opencode service restart");
}

// 4. Tu clave nunca dentro del repositorio
if ((await existe(join(raiz, "opencode-langfuse.json"))) || (await existe(join(raiz, ".opencode", "opencode-langfuse.json")))) {
  mal("Hay un opencode-langfuse.json dentro del repositorio. Es tu clave personal: sácalo, no lo subas y avisa al profesor.");
}

// 5. El registro, desactivado fuera del proyecto (configuración personal y carpetas superiores)
const personales = await configsDe(PERSONAL);
for (const r of personales.filter((x) => x.c.__error)) mal(`${r.ruta} no es un JSON válido: ${r.c.__error}`);
fuera = personales.find((x) => activaPlugin(x.c)) ?? superiores.find((x) => activaPlugin(x.c)) ?? null;
if (fuera) {
  aviso("Hay otra configuración que activa el registro fuera del proyecto: se registran tus sesiones de OpenCode en cualquier carpeta.");
  nota(`Quita la línea "plugins" de ${fuera.ruta} (si no tiene nada más, borra el fichero)`);
  nota("y después: opencode service restart");
} else {
  ok("Tu configuración personal no activa el registro: fuera del proyecto no se registra nada.");
}

// 6. Tu clave
const cred = await leerConfig(join(PERSONAL, "opencode-langfuse.json"));
if (!cred) { mal(`No existe ${join(PERSONAL, "opencode-langfuse.json")}: guarda ahí el fichero que te llegó por correo.`); fin(); }
if (cred.__error) { mal(`opencode-langfuse.json no es un JSON válido: ${cred.__error}`); fin(); }
const { publicKey, secretKey, baseUrl, userId } = cred;
if (![publicKey, secretKey, baseUrl, userId].every((v) => typeof v === "string" && v)) { mal("Al fichero opencode-langfuse.json le faltan datos. Pide uno nuevo al profesor."); fin(); }
ok(`Tu clave está en su sitio («${userId}»).`);

// 7. Consulta al servidor
const desde = new Date(Date.now() - DIAS * 864e5).toISOString();
const url = `${baseUrl.replace(/\/$/, "")}/api/public/v2/observations?userId=${encodeURIComponent(userId)}&name=opencode.turn&fromStartTime=${desde}&limit=100`;
let datos;
try {
  const r = await fetch(url, {
    headers: { Authorization: "Basic " + Buffer.from(`${publicKey}:${secretKey}`).toString("base64") },
    signal: AbortSignal.timeout(20000),
  });
  if (r.status === 401) { mal("El servidor no reconoce tu clave. Pide un fichero nuevo al profesor."); fin(); }
  if (r.status === 403) { mal("El servidor no permite la consulta ahora mismo. Avisa al profesor."); fin(); }
  if (!r.ok) { mal(`El servidor respondió con un error (${r.status}). Avisa al profesor.`); fin(); }
  datos = (await r.json()).data ?? [];
} catch (e) {
  mal(`No se puede consultar ${baseUrl}. Comprueba tu conexión a Internet. (${e.cause?.code ?? e.name ?? e.message})`); fin();
}

console.log("");
let sinPrueba = false;
if (datos.length === 0) {
  sinPrueba = true;
  mal(`No hay interacciones tuyas registradas en los últimos ${DIAS} días.`);
} else {
  const ultima = datos.map((o) => o.startTime).sort().at(-1);
  const min = (Date.now() - new Date(ultima).getTime()) / 60000;
  console.log(`Última interacción registrada: ${cuando(ultima)}.`);
  nota(`Interacciones registradas en los últimos ${DIAS} días: ${datos.length >= 100 ? "100 o más" : datos.length}.`);
  if (min > RECIENTE_MIN) { sinPrueba = true; mal(`No hay ninguna interacción de los últimos ${RECIENTE_MIN} minutos: no se puede confirmar que se registre ahora.`); }
}
if (sinPrueba) {
  nota('Desde la carpeta del repositorio, ejecuta: opencode run "Responde solo: prueba de registro"');
  nota("Espera un minuto y vuelve a ejecutar esta comprobación. Si sigue igual, avisa al profesor.");
}
fin();
