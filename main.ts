// Se edita este archivo; main.js se genera a partir de él.

const boton = document.querySelector<HTMLButtonElement>(".boton-menu")!;
const menu = document.querySelector<HTMLElement>("#menu")!;
const enlaces = menu.querySelectorAll<HTMLAnchorElement>("a");

document.documentElement.classList.add("con-js");

// Menú desplegable en el móvil
function abrirMenu(abierto: boolean): void {
  menu.classList.toggle("abierto", abierto);
  boton.setAttribute("aria-expanded", String(abierto));
}

boton.addEventListener("click", () => abrirMenu(!menu.classList.contains("abierto")));
enlaces.forEach((enlace) => enlace.addEventListener("click", () => abrirMenu(false)));

// También se cierra con Escape o tocando fuera
document.addEventListener("keydown", (evento) => {
  if (evento.key !== "Escape" || !menu.classList.contains("abierto")) return;
  abrirMenu(false);
  boton.focus();
});
document.addEventListener("click", (evento) => {
  if (!barra.contains(evento.target as Node)) abrirMenu(false);
});

// Al bajar: la barra se oscurece y el menú marca la sección que se está viendo
const barra = document.querySelector<HTMLElement>(".barra")!;
const destinos = Array.from(enlaces)
  .filter((enlace) => !enlace.hidden)
  .map((enlace) => ({ enlace, zona: document.querySelector<HTMLElement>(enlace.hash)! }));
let activo: HTMLAnchorElement | null = null;

function revisarBarra(): void {
  barra.classList.toggle("solida", window.scrollY > 40);
  const alFinal = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  const vistos = destinos.filter(({ zona }) => zona.getBoundingClientRect().top <= window.innerHeight * 0.45);
  const actual = (alFinal ? destinos : vistos).at(-1)?.enlace ?? destinos[0].enlace;
  if (actual === activo) return;
  activo?.classList.remove("activo");
  actual.classList.add("activo");
  activo = actual;
}

// La consola de la portada escribe y borra sola
const escrito = document.querySelector<HTMLElement>("#escrito")!;
const ideas: string[] = ["tu idea", "tu web", "tu app", "tu sistema"];

function escribir(indice: number, letras: number, borrando: boolean): void {
  const idea = ideas[indice];
  escrito.textContent = idea.slice(0, letras);
  if (!borrando && letras === idea.length) {
    setTimeout(() => escribir(indice, letras, true), 1600);
  } else if (borrando && letras === 0) {
    setTimeout(() => escribir((indice + 1) % ideas.length, 0, false), 300);
  } else {
    setTimeout(() => escribir(indice, letras + (borrando ? -1 : 1), borrando), borrando ? 50 : 100);
  }
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  escribir(0, ideas[0].length, false);
}

// Quiénes somos: al bajar entra el panal; solo se retira si se vuelve a subir
const quienes = document.querySelector<HTMLElement>("#quienes")!;
const escena = quienes.querySelector<HTMLElement>(".escena")!;
const lampara = quienes.querySelector<HTMLElement>(".lampara")!;
const noche = document.querySelector<HTMLElement>(".noche")!;
let fija = false;
const limitar = (n: number): number => Math.min(1, Math.max(0, n));

// Las variables van solo en el panal (no en toda la página) y solo si cambian:
// así el navegador no recalcula la página entera en cada cuadro
const puestas: Record<string, string> = {};
function poner(nombre: string, valor: string): void {
  if (puestas[nombre] === valor) return;
  puestas[nombre] = valor;
  if (nombre === "--o") noche.style.opacity = valor;
  else lampara.style.setProperty(nombre, valor);
}

function alumbrar(): void {
  const caja = quienes.getBoundingClientRect();
  const alto = window.innerHeight;
  // En pantalla grande la sección se queda quieta: el panal entra ya a la vista
  const entrada = fija
    ? limitar((alto * 0.5 - caja.top) / (alto * 0.75))
    : limitar((alto - caja.top) / (alto * 0.8));
  // El panal (--p) se queda al seguir bajando; la oscuridad (--o) se levanta
  // cuando la sección ya casi salió, para que la siguiente se vea
  const salida = limitar((caja.bottom - alto * 0.15) / (alto * 0.5));
  poner("--p", entrada.toFixed(3));
  poner("--o", Math.min(entrada, salida).toFixed(3));
  // Al salir, el panal no sube con la página (se partiría bajo el menú):
  // se queda en su sitio y se apaga entero
  const suelta = fija ? Math.max(0, alto - caja.bottom) : 0;
  poner("--y", `${suelta.toFixed(0)}px`);
  const brillo = limitar(1 - suelta / (alto * 0.3));
  poner("--q", brillo.toFixed(3));
  // Sin nada que ver, las animaciones del panal descansan
  lampara.classList.toggle("apagada", entrada === 0 || brillo === 0);
}

function medir(): void {
  fija = getComputedStyle(escena).position === "sticky";
  alumbrar();
  revisarBarra();
}

// Como mucho una vez por cuadro
let pedido = 0;
window.addEventListener("scroll", () => {
  pedido ||= requestAnimationFrame(() => {
    pedido = 0;
    alumbrar();
    revisarBarra();
  });
}, { passive: true });
window.addEventListener("resize", medir);
medir();

// Nuestros clientes: reparte las celdas en columnas según el ancho; las pares bajan media celda
const vitrina = document.querySelector<HTMLElement>(".vitrina")!;
const celdas = Array.from(vitrina.children) as HTMLElement[];

function acomodar(): void {
  const lado = celdas[0]?.offsetWidth;
  if (!lado) return;
  const ancho = vitrina.parentElement!.clientWidth;
  const caben = Math.floor((ancho - lado * 0.25) / (lado * 0.75));
  const columnas = Math.max(1, Math.min(6, celdas.length, caben));
  vitrina.style.setProperty("--columnas", String(columnas));
  celdas.forEach((celda, i) => celda.classList.toggle("baja", (i % columnas) % 2 === 1));
}

new ResizeObserver(acomodar).observe(vitrina.parentElement!);
acomodar();

// Cuéntanos tu idea: abre el correo del visitante con el mensaje ya escrito
const formulario = document.querySelector<HTMLFormElement>(".formulario")!;

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const datos = new FormData(formulario);
  const nombre = String(datos.get("nombre")).trim();
  const tipo = String(datos.get("tipo"));
  const mensaje = String(datos.get("mensaje")).trim();
  const asunto = encodeURIComponent(`${tipo}: ${nombre}`);
  const cuerpo = encodeURIComponent(`Hola, soy ${nombre}.\r\nNecesito: ${tipo}\r\n\r\n${mensaje}`);
  location.href = `${formulario.getAttribute("action")}?subject=${asunto}&body=${cuerpo}`;
});

// Cómo trabajamos: se elige el trabajo y se muestra su panal
const temas = document.querySelectorAll<HTMLButtonElement>(".tipos button");
const paneles = document.querySelectorAll<HTMLElement>(".panel");

function verTema(tipo: string): void {
  temas.forEach((tema) => tema.setAttribute("aria-pressed", String(tema.dataset.tipo === tipo)));
  paneles.forEach((panel) => (panel.hidden = panel.dataset.tipo !== tipo));
}

temas.forEach((tema) => tema.addEventListener("click", () => verTema(tema.dataset.tipo!)));
verTema("medida");
