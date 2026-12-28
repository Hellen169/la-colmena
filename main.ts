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

// Marca en el menú la sección que se está viendo
const observador = new IntersectionObserver(
  (entradas) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      enlaces.forEach((enlace) =>
        enlace.classList.toggle("activo", enlace.hash === `#${entrada.target.id}`),
      );
    }
  },
  { rootMargin: "-40% 0px -55% 0px" },
);

document.querySelectorAll("main section").forEach((seccion) => observador.observe(seccion));

// El menú se vuelve blanco al bajar
const barra = document.querySelector<HTMLElement>(".barra")!;
const revisarBarra = (): void => {
  barra.classList.toggle("solida", window.scrollY > 40);
};
window.addEventListener("scroll", revisarBarra, { passive: true });
revisarBarra();

// Las tarjetas y celdas aparecen al llegar a ellas
const revelador = new IntersectionObserver((entradas) => {
  for (const entrada of entradas) {
    if (!entrada.isIntersecting) continue;
    entrada.target.classList.add("visible");
    revelador.unobserve(entrada.target);
  }
});
document.querySelectorAll(".aparece").forEach((elemento) => revelador.observe(elemento));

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
const limitar = (n: number): number => Math.min(1, Math.max(0, n));

function alumbrar(): void {
  const caja = quienes.getBoundingClientRect();
  const alto = window.innerHeight;
  // En pantalla grande la sección se queda quieta: el panal entra ya a la vista
  const fija = getComputedStyle(escena).position === "sticky";
  const entrada = fija
    ? limitar((alto * 0.5 - caja.top) / (alto * 0.75))
    : limitar((alto - caja.top) / (alto * 0.8));
  // El panal (--p) se queda al seguir bajando; la oscuridad (--o) se levanta
  // cuando la sección ya casi salió, para que "Nuestra red" se vea
  const salida = limitar((caja.bottom - alto * 0.15) / (alto * 0.5));
  const raiz = document.documentElement.style;
  raiz.setProperty("--p", entrada.toFixed(3));
  raiz.setProperty("--o", Math.min(entrada, salida).toFixed(3));
  // Al salir, el panal no sube con la página (se partiría bajo el menú):
  // se queda en su sitio y se apaga entero
  const suelta = fija ? Math.max(0, alto - caja.bottom) : 0;
  raiz.setProperty("--y", `${suelta.toFixed(0)}px`);
  raiz.setProperty("--q", limitar(1 - suelta / (alto * 0.3)).toFixed(3));
}

window.addEventListener("scroll", alumbrar, { passive: true });
window.addEventListener("resize", alumbrar);
alumbrar();

// Nuestra red: reparte las celdas en columnas según el ancho; las pares bajan media celda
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
