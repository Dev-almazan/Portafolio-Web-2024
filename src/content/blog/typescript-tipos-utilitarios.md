---
title: "¿POO en JavaScript? ¡No juegues!"
description: "Aprende a utlizar este paradigma con JavaScript moderno usando clases metodos y atributos."
pubDate: 2026-05-14
tags:
  - JavaScript
  - POO
  - ES6
  - Arquitectura
---

## Introducción

Durante mucho tiempo existió el mito de que JavaScript no servía para hacer **Programación Orientada a Objetos (POO)** de forma seria. Parte de esa impresión venía de que su modelo original se basa en prototipos y funciona de manera distinta al de lenguajes como Java o C#.

Desde **ES2015 (ES6)**, JavaScript ofrece la sintaxis `class` para organizar objetos con estado y comportamiento. Por debajo, la herencia continúa basándose en prototipos; las clases hacen más clara la forma de declarar constructores y métodos.

La POO puede ayudar a modelar conceptos con reglas propias, como una orden, un carrito o una cuenta. No es necesario convertir cada función en una clase: para transformaciones simples, una función independiente suele ser más sencilla.

## Una clase y sus instancias

Una clase define un comportamiento compartido. Cada instancia tiene sus propios datos.

```javascript
class Saludo {
  constructor(nombre) {
    this.nombre = nombre;
  }

  presentar() {
    return `Hola, soy ${this.nombre}.`;
  }
}

const saludo = new Saludo("Ernesto");
console.log(saludo.presentar());
```

`constructor` se ejecuta al crear una instancia con `new`. `this` hace referencia al objeto que se está construyendo o al que invocó el método.

## Encapsular estado y validar cambios

Los campos privados con `#` solo pueden usarse dentro de la clase que los declara. En vez de exponer una lista modificable, el siguiente gestor valida entradas y entrega copias de sus datos.

```javascript
class GestorLeads {
  #registros = [];
  #origen;

  constructor(origen) {
    this.origen = origen;
  }

  get totalRegistros() {
    return this.#registros.length;
  }

  get origen() {
    return this.#origen;
  }

  set origen(nuevoOrigen) {
    if (typeof nuevoOrigen !== "string" || !nuevoOrigen.trim()) {
      throw new TypeError("El origen debe ser un texto no vacío.");
    }

    this.#origen = nuevoOrigen.trim();
  }

  agregarLead(nombre, correo) {
    if (typeof nombre !== "string" || !nombre.trim()) {
      throw new TypeError("El nombre debe ser un texto no vacío.");
    }

    if (typeof correo !== "string" || !correo.trim()) {
      throw new TypeError("El correo debe ser un texto no vacío.");
    }

    const lead = {
      nombre: nombre.trim(),
      correo: correo.trim().toLowerCase(),
      origen: this.#origen,
      fechaRegistro: new Date().toISOString(),
    };

    this.#registros.push(lead);
    return { ...lead };
  }

  listarLeads() {
    return this.#registros.map((lead) => ({ ...lead }));
  }
}
```

El getter `totalRegistros` expone un dato calculado sin revelar el arreglo interno. El getter y el setter `origen` permiten leer y validar cambios de esa propiedad. `listarLeads()` devuelve copias superficiales para que quien llama no pueda modificar directamente los objetos almacenados.

## Usar la clase

```javascript
const gestor = new GestorLeads("Formulario del portafolio");

gestor.agregarLead(" Ana López ", " ANA@EXAMPLE.COM ");

console.log(gestor.totalRegistros); // 1
console.log(gestor.listarLeads());
// [{ nombre: "Ana López", correo: "ana@example.com", ... }]

gestor.origen = "Página de contacto";
```

Si intentas proporcionar un origen vacío o agregar un lead sin nombre o correo, la clase lanza un error explícito en lugar de guardar un estado inválido.

## Métodos estáticos

Un método estático pertenece a la clase, no a una instancia. Es útil para ejecutar una operación sin crear una instancia. Recordemos que una clase puede tener métodos y atributos públicos o privados.

```javascript
class Correo {
  static normalizar(valor) {
    if (typeof valor !== "string") {
      throw new TypeError("El correo debe ser un texto.");
    }

    return valor.trim().toLowerCase();
  }
}

const correo = Correo.normalizar(" ANA@EXAMPLE.COM ");
console.log(correo); // "ana@example.com"
```

`Correo.normalizar(...)` no requiere `new Correo()`. Si una operación depende del estado de una instancia, es más apropiado declararla como método normal.

## Herencia: reutilizar y especializar

La herencia permite que una clase derive de otra con `extends`. La clase hija puede añadir comportamiento, y `super()` llama al constructor de la clase base.

```javascript
class Notificacion {
  constructor(destinatario) {
    this.destinatario = destinatario;
  }

  enviar(mensaje) {
    return `Notificación para ${this.destinatario}: ${mensaje}`;
  }
}

class NotificacionEmail extends Notificacion {
  constructor(destinatario, asunto) {
    super(destinatario);
    this.asunto = asunto;
  }

  enviar(mensaje) {
    return `${this.asunto} — ${super.enviar(mensaje)}`;
  }
}

const aviso = new NotificacionEmail("ana@example.com", "Actualización");
console.log(aviso.enviar("Tu solicitud fue recibida."));
```

## Cuándo utilizar clases

Una clase puede encajar cuando:

- Hay varias instancias con estado propio y comportamiento compartido.
- El objeto tiene reglas que deben mantenerse válidas durante su ciclo de vida.
- Se necesita una interfaz clara para colaborar con otros módulos.
- Es útil sustituir dependencias para probar el comportamiento.

## Buenas prácticas

- Mantén cada clase centrada en una responsabilidad.
- Valida los datos en los límites donde entran al objeto.
- Usa nombres que describan la acción o el dato (`agregarLead`, `totalRegistros`).
- No expongas campos privados mediante getters si no hay una razón para hacerlo.
- No guardes credenciales en el código del navegador; los campos privados no las vuelven seguras.
- Prefiere composición cuando una clase necesite combinar capacidades intercambiables.
- Prueba tanto los casos válidos como las entradas inválidas y las reglas del objeto.

La POO en JavaScript es una herramienta para organizar nuestro código. Aplicar este paradigma puede hacer que nuestra aplicación sea más legible, escalable y mantenible a largo plazo.

Por Ernesto Almazán.
