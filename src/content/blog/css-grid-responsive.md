---
title: "CSS moderno: variables CSS para escalar tu UI"
description: "Guía práctica para construir una UI escalable, modular y reutilizable."
pubDate: 2026-07-09
tags:
  - CSS
  - Frontend
  - Arquitectura
  - UI
---


Uno de los mayores retos al construir interfaces web no es hacer que un componente se vea bien una sola vez, sino lograr que siga siendo coherente, rápido y fácil de mantener cuando el proyecto crece a decenas de vistas y componentes.

Cuando los colores, espaciados, tipografías o radios de borde se escriben de forma literal dentro de cada regla CSS, cualquier ajuste global se vuelve lento y propenso a errores. Usar `:root` junto con las **variables CSS** (*custom properties*) cambia este escenario: permite centralizar decisiones visuales, modularizar el frontend y evitar código innecesario desde la base de estilos.


### Qué es `:root` y por qué es el punto de partida ideal

En CSS, la pseudoclase `:root` representa el elemento raíz del documento (en HTML corresponde a `<html>`, pero con mayor especificidad). Definir variables dentro de `:root` crea un alcance global disponible para toda la hoja de estilos y los componentes de la página.

A diferencia de las variables de preprocesadores como Sass —que se compilan a valores fijos antes de llegar al navegador—, las variables CSS viven en el **DOM** y se evalúan en tiempo de ejecución. Esto abre posibilidades de diseño dinámico que antes requerían duplicar clases o manipular estilos en línea desde JavaScript.

```css
:root {
  /* Paleta y tokens base */
  --color-primario: #0f62fe;
  --color-primario-hover: #0353e9;
  --color-superficie: #ffffff;
  --color-texto: #161616;
  --color-borde: #d0d7de;

  /* Escala de espaciado y bordes */
  --espaciado-xs: 0.25rem;
  --espaciado-sm: 0.5rem;
  --espaciado-md: 1rem;
  --espaciado-lg: 1.5rem;
  --radio-base: 0.5rem;
}
```

El nombre puede comunicar más que su valor. Preferir `--color-primario` a `--azul-0162fe` evita que el CSS quede ligado a una implementación concreta. Si mañana la marca cambia de azul a un azul más oscuro, solo debemos actualizar el valor.

## Consumir las variables

Las variables se leen mediante la función `var()`. Para reducir errores y mantener compatibilidad, puedes definir un valor alternativo.

```css
.boton {
  min-height: 44px;
  padding: var(--espaciado-sm) var(--espaciado-md);
  border: 1px solid var(--color-borde, #d0d7de);
  border-radius: var(--radio-base);
  background: var(--color-primario);
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;
  transition:
    background-color 180ms ease,
    transform 180ms ease;
}

.boton:hover {
  background: var(--color-primario-hover);
  transform: translateY(-2px);
}

.boton:focus-visible {
  outline: 3px solid color-mix(
    in srgb,
    var(--color-primario) 35%,
    transparent
  );
  outline-offset: 3px;
}
```

El fallback `#d0d7de` solo se usa si `--color-borde` no existe. Después de introducir el sistema de tokens, conviene eliminar fallbacks frecuentes para que las variables faltantes sean más fáciles de detectar.

## Tokens semánticos y tokens base

Una escala útil suele separar los valores base de sus significados dentro de la interfaz.

```css
:root {
  /* Base */
  --azul-600: #0f62fe;
  --azul-700: #0353e9;
  --gris-50: #f7f8fa;
  --gris-100: #d0d7de;
  --gris-900: #161616;
  --blanco: #ffffff;

  /* Semánticos */
  --color-accion: var(--azul-600);
  --color-accion-hover: var(--azul-700);
  --color-superficie: var(--blanco);
  --color-superficie-secundaria: var(--gris-50);
  --color-texto: var(--gris-900);
  --color-borde: var(--gris-100);
}
```

Los componentes deberían usar variables semánticas como `--color-accion`, no valores base como `--azul-600`. Así, cambiar el significado visual no obliga a modificar cada componente.

## Escalado responsive con variables

Las variables también pueden contener funciones como `clamp()`. Esto permite crear tamaños fluidos sin una media query por cada tamaño de pantalla.

```css
:root {
  --espaciado-seccion: clamp(3rem, 8vw, 7rem);
  --espaciado-tarjeta: clamp(1rem, 2.5vw, 2rem);
  --ancho-contenido: clamp(18rem, 90vw, 80rem);
  --titulo-pagina: clamp(2rem, 5vw, 4.5rem);
  --texto-base: clamp(0.95rem, 0.5vw + 0.88rem, 1.125rem);
}

.contenedor {
  width: var(--ancho-contenido);
  margin-inline: auto;
  padding-inline: var(--espaciado-tarjeta);
}

.seccion {
  padding-block: var(--espaciado-seccion);
}

.titulo {
  font-size: var(--titulo-pagina);
  line-height: 1.05;
}

body {
  font-size: var(--texto-base);
  line-height: 1.65;
}
```

Una variable puede cambiar según el contexto sin dejar de reutilizar el mismo componente.

```css
:root {
  --columns-tarjetas: 1fr;
}

@media (min-width: 640px) {
  :root {
    --columns-tarjetas: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1100px) {
  :root {
    --columns-tarjetas: repeat(3, minmax(0, 1fr));
  }
}

.grid-tarjetas {
  display: grid;
  grid-template-columns: var(--columns-tarjetas);
  gap: var(--espaciado-md);
}
```

Para grids de tarjetas, también puedes evitar las media queries usando `auto-fit` y `minmax()`.

```css
.grid-tarjetas {
  --ancho-minimo-tarjeta: 280px;

  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(100%, var(--ancho-minimo-tarjeta)), 1fr)
  );
  gap: var(--espaciado-md);
}
```

## Variables locales por componente

Un componente puede definir valores predeterminados dentro de sí mismo y permitir que el usuario los sobrescriba desde el exterior.

```css
.tarjeta {
  --radio-tarjeta: var(--radio-base);
  --color-fondo-tarjeta: var(--color-superficie);
  --borde-tarjeta: var(--color-borde);

  padding: var(--espaciado-tarjeta);
  border: 1px solid var(--borde-tarjeta);
  border-radius: var(--radio-tarjeta);
  background: var(--color-fondo-tarjeta);
}

.tarjeta--destacada {
  --borde-tarjeta: var(--color-accion);
  --color-fondo-tarjeta: var(--color-superficie-secundaria);
}
```

Esta combinación permite estilos consistentes sin convertir el componente en rígido. Cada instancia puede modificar las variables locales según su variante.

## Crear temas claro y oscuro

Las variables son especialmente útiles para temas, porque las clases de los componentes no necesitan conocer los colores específicos de cada modo.

```css
:root {
  color-scheme: light;

  --color-superficie: #ffffff;
  --color-superficie-secundaria: #f7f8fa;
  --color-texto: #161616;
  --color-borde: #d0d7de;
  --color-accion: #0f62fe;
}

:root[data-theme="dark"] {
  color-scheme: dark;

  --color-superficie: #111827;
  --color-superficie-secundaria: #1f2937;
  --color-texto: #f8fafc;
  --color-borde: #4b5563;
  --color-accion: #60a5fa;
}

.panel {
  background: var(--color-superficie);
  color: var(--color-texto);
  border: 1px solid var(--color-borde);
}
```

El cambio puede ejecutarse de forma inmediata desde JavaScript.

```javascript
const raiz = document.documentElement;

function establecerTema(theme) {
  raiz.dataset.theme = theme;
  localStorage.setItem("theme", theme);
}

const temaGuardado = localStorage.getItem("theme");

if (temaGuardado) {
  establecerTema(temaGuardado);
} else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
  establecerTema("dark");
}
```

Para evitar parpadeos al cargar la página, conviene recuperar el tema lo antes posible en el `<head>`. En producciones más grandes, usa un archivo externo o la plataforma de tu framework.


## Convenciones que ayudan a escalar

- **Agrupa por intención:** usa comentarios o archivos separados para paleta, tipografía, espaciado y layout.
- **Usa nombres semánticos:** `--color-error` comunica mejor que `--rojo-700`.
- **Limita la anidación:** sobrescribir variables dentro de componentes puede dificultar el seguimiento.
- **No dupliques valores:** si tres componentes repiten una decisión visual, convierte ese valor en un token.
- **Documenta los estados:** indica cuándo una variable debe cambiar dentro de `hover`, `dark` o una variante.
- **Evita nombres demasiado específicos:** `--espaciado-md` es reutilizable; `--espaciado-boton-contacto` encaja menos con una escala global.
- **Mantén contraste y accesibilidad:** las variables del tema deben seguir ofreciendo relaciones de contraste adecuadas.

## Ejemplo completo de tarjeta

```css
:root {
  --espaciado-md: 1rem;
  --espaciado-lg: 1.5rem;
  --radio-base: 0.75rem;
  --color-superficie: #ffffff;
  --color-texto: #161616;
  --color-borde: #d0d7de;
  --color-accion: #0f62fe;
  --sombra-tarjeta:
    0 10px 30px rgb(15 23 42 / 10%);
}

.tarjeta {
  --radio-tarjeta: var(--radio-base);

  max-width: 24rem;
  padding: var(--espaciado-lg);
  border: 1px solid var(--color-borde);
  border-radius: var(--radio-tarjeta);
  background: var(--color-superficie);
  color: var(--color-texto);
  box-shadow: var(--sombra-tarjeta);
}

.tarjeta__titulo {
  margin: 0 0 var(--espaciado-md);
  font-size: clamp(1.25rem, 3vw, 1.75rem);
  line-height: 1.2;
}

.tarjeta__accion {
  color: var(--color-accion);
  font-weight: 700;
}
```

Las variables CSS forman parte de una buena arquitectura: ofrecen una base flexible para reutilizar estilos, evitar duplicidades y mantener la consistencia en nuestra interfaz. No olvides probarlas.

Por Ernesto Almazán.