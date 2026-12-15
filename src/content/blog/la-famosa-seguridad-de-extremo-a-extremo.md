---
title: "Cifrado asimétrico: La famosa seguridad en mensajes y llamadas de extremo a extremo"
description: "Descubre cómo funciona el cifrado de llave pública y privada, quién lo utiliza, su diferencia frente a solo cambiar el formato de los datos y un caso práctico inspirado en WhatsApp Cloud API."
pubDate: 2026-09-01
tags:
  - Seguridad
  - Criptografía
  - Backend
  - APIs
---

## Introducción

Cada vez que envías información sensible a través de internet —como credenciales, datos personales, mensajes privados o formularios interactivos— existe el riesgo de que un tercero intercepte la comunicación. Para evitar que esos datos queden expuestos, la ingeniería de software recurre a la criptografía.

Quizá has visto en WhatsApp el aviso de que los mensajes y las llamadas están protegidos con cifrado de extremo a extremo. Esto significa que el contenido está diseñado para que solo quienes participan en la conversación puedan leerlo o escucharlo; ni siquiera el servicio debería poder acceder a él. Para lograrlo, sistemas como el protocolo Signal combinan técnicas criptográficas: la criptografía asimétrica ayuda a establecer y verificar claves, mientras que claves de sesión permiten cifrar los mensajes de forma eficiente. Este ejemplo cotidiano nos sirve para entender por qué la criptografía es esencial y cómo se relaciona con el cifrado asimétrico que veremos a continuación.

Uno de los pilares fundamentales de la seguridad moderna es el **cifrado asimétrico**. Aunque al implementarlo por primera vez en una integración real puede sentirse algo complejo, comprender su lógica permite proteger aplicaciones y APIs con un nivel de confianza mucho mayor.

## Desarrollo

### Qué es el cifrado asimétrico

A diferencia del cifrado simétrico —donde emisor y receptor usan exactamente la misma contraseña o llave secreta para cifrar y descifrar—, el **cifrado asimétrico** trabaja con un **par de llaves matemáticamente vinculadas**:

* **Llave pública (*Public Key*):** Puede compartirse libremente con cualquier cliente, servidor o plataforma externa. Se utiliza generalmente para cifrar información antes de enviarla o para verificar firmas digitales.
* **Llave privada (*Private Key*):** Debe permanecer estrictamente resguardada en el servidor o entorno seguro de su propietario. Es la única capaz de descifrar los datos que fueron protegidos con su llave pública correspondiente.

Esta separación resuelve uno de los mayores problemas históricos de las comunicaciones seguras: cómo intercambiar información confidencial con alguien sin haber acordado previamente una clave secreta por un canal seguro.

### Quién lo utiliza y por qué es tan importante

El cifrado asimétrico sostiene gran parte de la infraestructura digital actual, lo utilizan grandes empresas como WhatsApp y dependencias públicas como podria ser el SAT con su eFirma además de:

* **Navegación web (HTTPS / TLS):** Permite que tu navegador verifique la identidad de un servidor y establezca una sesión cifrada segura.
* **Firmas digitales y certificados:** Garantizan autenticidad e integridad en contratos electrónicos, paquetes de software y transacciones bancarias.
* **Autenticación SSH y Git:** Permite conectarte a servidores remotos o repositorios sin enviar contraseñas en texto plano.
* **Plataformas de mensajería e integraciones empresariales:** APIs que procesan datos sensibles de usuarios exigen cifrado de extremo a extremo o cifrado híbrido para proteger los payloads en tránsito.

### Cifrado asimétrico vs. solo cambiar el formato de los datos

Un error común al empezar en desarrollo backend es confundir **codificar o serializar datos** con **cifrarlos**:

| Característica | Cambiar de formato (JSON, Base64, URL-encode) | Cifrado asimétrico (RSA, ECC + AES) |
| :--- | :--- | :--- |
| **Objetivo principal** | Transportar, estructurar o hacer compatibles los datos entre sistemas. | Proteger la confidencialidad e integridad frente a terceros no autorizados. |
| **¿Requiere secreto?** | No. Cualquiera que conozca el estándar puede revertirlo de inmediato. | Sí. Sin la llave privada correcta es computacionalmente inviable leer el contenido. |
| **Seguridad real** | Nula frente a interceptación; solo cambia la representación visual. | Alta protección criptográfica en tránsito y almacenamiento seguro. |

Convertir un objeto a **Base64** o **JSON** hace que los datos viajen ordenados o en texto ASCII, pero no oculta nada: cualquier persona con una herramienta básica puede decodificarlos en segundos. El cifrado, en cambio, transforma el contenido en bytes ilegibles sin la llave adecuada.

### Caso práctico: el reto de cifrar y descifrar en WhatsApp Cloud API

Al integrar flujos avanzados en **WhatsApp Cloud API** (como *WhatsApp Flows* con endpoints personalizados), la plataforma exige intercambiar payloads cifrados para proteger los datos que el usuario ingresa en pantalla.

En la práctica, este proceso suele funcionar mediante **cifrado híbrido**, combinando lo mejor de ambos mundos:

1. **Intercambio asimétrico (RSA):** La plataforma cifra una llave simétrica temporal (AES) utilizando tu **llave pública** previamente registrada en Meta.
2. **Cifrado de datos (AES-GCM):** El contenido real del mensaje o formulario se cifra con esa llave AES y un vector de inicialización (*IV*).
3. **Descifrado en tu backend:** Tu servidor usa su **llave privada** para recuperar la llave AES y, con ella, descifra el JSON original, procesa la lógica y vuelve a cifrar la respuesta antes de devolverla.

Al principio, alinear los rellenos (*padding* OAEP), el manejo de buffers en Base64, el vector de inicialización y las llaves PEM se siente literalmente como operar un **código Enigma**: si un solo byte o parámetro no coincide, el descifrado falla por completo. Sin embargo, una vez entendido el flujo, tienes la certeza de que la información viaja blindada de punta a punta.

```javascript
import crypto from "node:crypto";

// Ejemplo simplificado de descifrado híbrido (RSA + AES-GCM) en Node.js
export function descifrarPayload({ encryptedAesKey, encryptedFlowData, initialVector, privateKeyPem }) {
  // 1. Descifrar la llave simétrica AES usando la llave privada RSA
  const aesKey = crypto.privateDecrypt(
    {
      key: privateKeyPem,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    Buffer.from(encryptedAesKey, "base64")
  );

  // 2. Separar el texto cifrado y el authentication tag (últimos 16 bytes en GCM)
  const flowDataBuffer = Buffer.from(encryptedFlowData, "base64");
  const authTag = flowDataBuffer.subarray(flowDataBuffer.length - 16);
  const ciphertext = flowDataBuffer.subarray(0, flowDataBuffer.length - 16);
  const iv = Buffer.from(initialVector, "base64");

  // 3. Descifrar el contenido real con AES-128/256-GCM
  const decipher = crypto.createDecipheriv("aes-128-gcm", aesKey, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return JSON.parse(decrypted.toString("utf8"));
}
```

Por lo tanto, conocer y aplicar este tipo de mecanismos puede reforzar la seguridad de nuestras aplicaciones.

Por Ernesto Almazán.