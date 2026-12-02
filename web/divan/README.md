# Diván · Gabinete de terapia para marcas

Microsite estático (un solo `index.html`, sin dependencias ni build). Se abre en el navegador o se sube a cualquier hosting (Netlify, Vercel, GitHub Pages, servidor propio).

Es la puerta de entrada de BUAS con otra marca: el cliente solo descubre que detrás está BUAS en la primera reunión.

## Secciones
1. Hero: «¿Qué le pasa a tu empresa?»
2. Pastilla frente a terapia (manifiesto)
3. Cuadro clínico: 10 «trastornos» de negocio, cada uno ligado a un servicio de BUAS
4. Método: Anamnesis, Diagnóstico, Tratamiento y Seguimiento
5. Frases habituales en primera sesión
6. **Consulta online**: 6 preguntas, un informe preliminar personalizado y la petición de cita
7. Para quién, confidencialidad, preguntas frecuentes y llamada final

## Configurar antes de publicar
En el `<script>` de `index.html`:
```js
const CONFIG = {
  FORM_ENDPOINT: "",                       // POST JSON (Formspree, Make, Zapier, HubSpot…)
  CONTACT_EMAIL: "consulta@divan.example"  // se usa si no hay endpoint (abre el correo)
};
```
Cada solicitud de cita envía: referencia, datos de contacto, rol, tamaño, evolución, trastornos marcados, «pastillas» probadas, intensidad (1-5) y el texto libre.

## Correspondencia trastorno → servicio BUAS (uso interno)
| Trastorno | Servicio |
|---|---|
| Identidad de marca | Estrategia: auditoría + arquitectura de marca |
| Impostor premium | Branding: propuesta de valor + código visual |
| Amnesia de propósito | Estrategia: workshops, propuesta de valor, manifiesto |
| Dependencia del descuento | Estrategia de negocio / posicionamiento |
| Invisibilidad crónica | Comunicación: campañas, voz y tono |
| Hiperactividad digital | Web & Digital |
| Disonancia directiva | Workshops estratégicos + hoja de ruta |
| Crisis de madurez | Restyling + reposicionamiento |
| Ansiedad prelanzamiento | Naming + identidad + lanzamiento |
| Agorafobia de lineal | Packaging |
