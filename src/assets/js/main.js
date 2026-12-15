// 1. Lógica de la barra de navegación
function inicializarNavbar() {



	const btnAbrir = document.getElementById("btn-abrir-menu");
	const btnCerrar = document.getElementById("btn-cerrar-menu");
	const menuPrincipal = document.getElementById("menu-principal");

	if (!btnAbrir || !btnCerrar || !menuPrincipal) return;

	const abrirMenu = () => {
		menuPrincipal.classList.add("barra_navegacion__menu--activo");
		btnAbrir.classList.add("oculto");
		btnCerrar.classList.remove("oculto");
		btnAbrir.setAttribute("aria-expanded", "true");
		document.body.style.overflow = "hidden";
	};

	const cerrarMenu = () => {
		menuPrincipal.classList.remove("barra_navegacion__menu--activo");
		btnCerrar.classList.add("oculto");
		btnAbrir.classList.remove("oculto");
		btnAbrir.setAttribute("aria-expanded", "false");
		document.body.style.overflow = "";
	};


	btnAbrir.onclick = abrirMenu;
	btnCerrar.onclick = cerrarMenu;


	menuPrincipal.querySelectorAll("a").forEach((enlace) => {
		enlace.addEventListener("click", () => {
			if (window.innerWidth < 992) {
				cerrarMenu();
			}
		});
	});
}

// 2. Lógica del Tema Oscuro/Claro
function inicializarTema() {
	const themeToggleButton = document.getElementById("theme-toggle");
	const themeIcon = document.getElementById("theme-icon");

	if (!themeToggleButton || !themeIcon) return;

	const setTheme = (theme) => {
		if (theme === "dark") {
			document.documentElement.setAttribute("data-theme", "dark");
			themeIcon.textContent = "";
			localStorage.setItem("theme", "dark");
		} else {
			document.documentElement.removeAttribute("data-theme");
			themeIcon.textContent = "";
			localStorage.setItem("theme", "light");
		}
	};

	const savedTheme = localStorage.getItem("theme");
	const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

	if (savedTheme) {
		setTheme(savedTheme);
	} else if (systemPrefersDark) {
		setTheme("dark");
	}

	// Alternar el tema al hacer clic
	themeToggleButton.onclick = () => {
		const currentTheme = document.documentElement.getAttribute("data-theme");
		if (currentTheme === "dark") {
			setTheme("light");
		} else {
			setTheme("dark");
		}
	};
}


//3. Logica Copys
function InicizalizarCopys() {
	try {
		const data = {
			"homeSubtitles": [
				"Diseño y desarrollo interfaces web desde cero con un fuerte enfoque frontend.",
				"Desarrollador Full Stack con especialidad en Sistemas de Información, creando soluciones web desde cero con enfoque en Web Performance, automatización y datos.",
				"Experto en el desarrollo con JavaScript, Node.js y PHP, modelando y normalizando bases de datos para asegurar la integridad estructural de la información.",
				"Especializado en la automatización de procesos y optimización de datos, desarrollando middlewares de integración para CRM e interfaces de alto rendimiento.",
				"Con experiencia en la administración de Google Cloud Platform y despliegue automatizado de aplicaciones en producción mediante Cloud Run y Cloud Build.",
				"Construcción de portales web, sistemas internos y herramientas de auditoría técnica con un fuerte enfoque en escalabilidad, SEO y rendimiento superior."
			]
		};

		const subtitles = data.homeSubtitles;
		const subtitleElement = document.getElementById('home-subtitle');

		if (subtitleElement) {
			let currentIndex = 0;

			// Función para cambiar el texto con un efecto visual suave (fade)
			const changeSubtitle = () => {
				// 1. Desvanecer texto actual
				subtitleElement.style.opacity = 0;
				subtitleElement.style.transition = "opacity 0.4s ease-in-out";

				setTimeout(() => {
					// 2. Seleccionar un índice aleatorio (asegurando que no se repita de inmediato si hay más de 2)
					let newIndex;
					do {
						newIndex = Math.floor(Math.random() * subtitles.length);
					} while (newIndex === currentIndex && subtitles.length > 1);

					currentIndex = newIndex;

					// 3. Asignar el nuevo texto
					subtitleElement.textContent = subtitles[currentIndex];

					// 4. Volver a mostrar el texto
					subtitleElement.style.opacity = 1;
				}, 400); // Tiempo que coincide con la transición CSS
			};

			// Ejecutar el cambio cada 4 segundos (4000 milisegundos) en tiempo real
			setInterval(changeSubtitle, 6000);
		}

	} catch (error) {
		console.error("Error al cargar los copys dinámicos:", error);
		const subtitleElement = document.getElementById('home-subtitle');
		if (subtitleElement) {
			subtitleElement.textContent = "Más de 4 años de experiencia transformando requerimientos complejos en arquitecturas modernas con JavaScript (Node.js, React) y despliegues optimizados en Google Cloud Platform.";
		}
	}
}


document.addEventListener("astro:page-load", () => {
	inicializarNavbar();
	inicializarTema();
	InicizalizarCopys();
	inicializarCopiasDeCodigo();
	inicializarCarruselNotasHome();
});

inicializarCarruselNotasHome();

function inicializarCarruselNotasHome() {
	document.querySelectorAll("[data-home-blog-carousel]").forEach((carrusel) => {
		if (carrusel.dataset.inicializado === "true") return;

		const contenedor = carrusel.parentElement;
		const viewport = carrusel.querySelector("[data-home-carousel-viewport]");
		const slides = Array.from(
			carrusel.querySelectorAll("[data-home-carousel-slide]"),
		);
		const anterior = contenedor?.querySelector("[data-home-carousel-previous]");
		const siguiente = contenedor?.querySelector("[data-home-carousel-next]");
		const indicadores = Array.from(
			contenedor?.querySelectorAll("[data-home-carousel-indicator]") || [],
		);
		const estado = contenedor?.querySelector("[data-home-carousel-status]");

		if (!contenedor || !viewport || slides.length === 0 || !anterior || !siguiente || !estado) {
			return;
		}

		carrusel.dataset.inicializado = "true";
		let indiceActual = 0;
		let framePendiente = false;

		const actualizarEstado = () => {
			const centroViewport =
				viewport.getBoundingClientRect().left + viewport.clientWidth / 2;

			indiceActual = slides.reduce((indiceMasCercano, slide, indice) => {
				const rect = slide.getBoundingClientRect();
				const centroSlide = rect.left + rect.width / 2;
				const rectCercano = slides[indiceMasCercano].getBoundingClientRect();
				const centroCercano = rectCercano.left + rectCercano.width / 2;

				return Math.abs(centroSlide - centroViewport) <
					Math.abs(centroCercano - centroViewport)
					? indice
					: indiceMasCercano;
			}, 0);

			anterior.disabled = indiceActual === 0;
			siguiente.disabled = indiceActual === slides.length - 1;
			estado.textContent = `Nota ${indiceActual + 1} de ${slides.length}`;

			indicadores.forEach((indicador, indice) => {
				const activo = indice === indiceActual;
				indicador.classList.toggle(
					"home-blog__indicator--active",
					activo,
				);

				if (activo) {
					indicador.setAttribute("aria-current", "true");
				} else {
					indicador.removeAttribute("aria-current");
				}
			});
		};

		const irANota = (indice) => {
			const indiceDestino = Math.max(0, Math.min(indice, slides.length - 1));
			const reducirMovimiento = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			const viewportLeft = viewport.getBoundingClientRect().left;
			const slideLeft =
				viewport.scrollLeft +
				slides[indiceDestino].getBoundingClientRect().left -
				viewportLeft;

			viewport.scrollTo({
				left: slideLeft,
				behavior: reducirMovimiento ? "auto" : "smooth",
			});
		};

		anterior.addEventListener("click", () => irANota(indiceActual - 1));
		siguiente.addEventListener("click", () => irANota(indiceActual + 1));
		indicadores.forEach((indicador) => {
			indicador.addEventListener("click", () => {
				irANota(Number(indicador.dataset.homeCarouselIndicator));
			});
		});

		viewport.addEventListener("scroll", () => {
			if (framePendiente) return;

			framePendiente = true;
			window.requestAnimationFrame(() => {
				actualizarEstado();
				framePendiente = false;
			});
		});

		actualizarEstado();
	});
}

function inicializarCopiasDeCodigo() {
	const bloques = document.querySelectorAll(".blog-post__content pre");

	bloques.forEach((bloque) => {
		if (bloque.closest(".blog-code")) return;

		const contenedor = document.createElement("div");
		contenedor.className = "blog-code";

		const boton = document.createElement("button");
		boton.type = "button";
		boton.className = "blog-code__button";
		boton.textContent = "Copiar";
		boton.setAttribute("aria-label", "Copiar código");

		bloque.parentNode?.insertBefore(contenedor, bloque);
		contenedor.appendChild(boton);
		contenedor.appendChild(bloque);

		boton.addEventListener("click", async () => {
			const codigo = bloque.textContent || "";

			try {
				await navigator.clipboard.writeText(codigo);
			} catch {
				const auxiliar = document.createElement("textarea");
				auxiliar.value = codigo;
				auxiliar.style.position = "fixed";
				auxiliar.style.opacity = "0";
				document.body.appendChild(auxiliar);
				auxiliar.select();
				document.execCommand("copy");
				auxiliar.remove();
			}

			boton.textContent = "Copiado";
			boton.classList.add("blog-code__button--copiado");

			window.setTimeout(() => {
				boton.textContent = "Copiar";
				boton.classList.remove("blog-code__button--copiado");
			}, 1800);
		});
	});
}

