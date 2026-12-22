# umh8713 · Proteger la propiedad intelectual y poner en marcha una empresa

Laboratorios interactivos de **Proteger la propiedad intelectual y poner en marcha una empresa** (UMH 8713, optativa, 4 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8713/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=``tipos`, `anal`, `busq`, `plazo`, `fin1` o `fin2`.

> *English summary.* Six interactive labs on protecting intellectual property and starting up a company in skin care (forms of protection, patent claims, patent search, filing deadlines, company finances, and investment rounds with valuation, NPV and IRR). Each follows predict → experiment → explain → practise. All data are simulated; challenges are generated and marked by code; each numerical simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official UMH objectives is a proposal pending review by the teaching staff. Deadlines, durations and financial criteria are teaching models, not legal or financial advice.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Formas de protección | Elegir la figura (patente, marca, diseño, derechos de autor, secreto) para un activo y ver cuánto dura cada una | Vigencias, renovaciones de marca, año de expiración, publicación a los 18 meses, patentabilidad (novedad, actividad inventiva, aplicación industrial y sin divulgación previa) |
| Reivindicaciones | Construir la reivindicación 1 con más o menos elementos y compararla con productos y documentos ficticios | Regla de todos los elementos (infracción), novedad frente a un documento, reivindicaciones independientes, amplitud frente a facilidad de encontrar estado de la técnica |
| Búsqueda de patentes | Consultar una base simulada con palabras clave y operadores Y/O | Precisión, exhaustividad, F1, efecto de Y y O, retraso de publicación de 18 meses |
| Plazos de la solicitud | Calendario desde la fecha de prioridad y longitud del resumen | 12 meses de prioridad, 18 de publicación, 30 de fase nacional, fechas mm/aaaa y límite de 150 palabras |
| Finanzas I | Beneficio, punto de equilibrio, tiempo de caja y valor del cliente | Margen bruto y de contribución, punto de equilibrio, beneficio, quema y tiempo de caja, CAC, LTV y LTV/CAC |
| Finanzas II y start-ups | Ronda de inversión, dilución, valor actual neto y recuperación | Valoración posterior, porcentaje del inversor, dilución, VAN, TIR y plazo de recuperación |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

Los cuatro objetivos de la asignatura y los resultados de aprendizaje 2 y 3 son los **literales de la ficha de la UMH** (asignatura 8713, validada el 26/06/2026). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial tres de los cuatro objetivos de la ficha (opciones de protección en dermatología y cosmética, estructura de una solicitud de patente y diferencias entre figuras de protección) y, en finanzas, parte de los resultados de aprendizaje 2 y 3: la parte de cálculo y criterio que se puede practicar sin un caso real. El laboratorio de búsqueda trabaja la parte del temario sobre búsqueda y análisis de patentes.
- **No cubre** el objetivo 1 (formación impartida por profesionales del sector), ni redactar una solicitud, ni la presentación de una idea ante inversores, ni el trabajo en grupo, la participación y los debates (30 % de la nota), ni la prueba escrita (50 %), ni las preguntas en clase (20 %).
- **No hay** bases de datos reales de patentes, ni empresas reales, ni asesoramiento jurídico o financiero: los productos, documentos, mercados y cifras son ficticios.
- Los plazos y duraciones (20 años de patente, 10 años de marca con renovaciones, 5 años de diseño renovables hasta 25, 12 meses de prioridad, 18 meses de publicación, 30 meses de fase nacional, 150 palabras de resumen), el criterio LTV/CAC ≥ 3 y las fórmulas financieras son **modelos docentes** del sistema europeo. **No son asesoría jurídica ni financiera**, varían según la oficina y la fecha y no sustituyen a la normativa vigente (Convenio sobre la Patente Europea, Reglamento (UE) 2017/1001 y Reglamento (CE) 6/2002, que se citan como referencia y no se reproducen) ni a un agente de la propiedad industrial.

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos simulados: sirven para razonar y practicar el cálculo, no para decidir sobre una patente, una marca o una empresa reales.
- El VAN y la TIR suponen flujos conocidos y una tasa constante; una empresa real tiene incertidumbre, impuestos y financiación que el simulador no modela.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (vigencias y plazos, reivindicaciones, búsqueda, finanzas de empresa y de inversión, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Teece (1986) doi:10.1016/0048-7333(86)90027-2 · Arundel y Kabla (1998) doi:10.1016/S0048-7333(98)00033-X · Gompers y Lerner (2001) doi:10.1257/jep.15.2.145 · Graham y Harvey (2001) doi:10.1016/S0304-405X(01)00044-7 · Convenio sobre la Patente Europea · Reglamento (UE) 2017/1001 · Reglamento (CE) 6/2002 · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Asia Fernández-Carvajal ([0000-0003-2741-1427](https://orcid.org/0000-0003-2741-1427), responsable de la asignatura), Antonio Bolaños López y Antonio Ferrer-Montiel ([0000-0002-2973-6607](https://orcid.org/0000-0002-2973-6607)), Universidad Miguel Hernández de Elche. Antonio Bolaños López no tiene ORCID en el registro de la asignatura: se incluye sin ORCID, que podrá añadirse en una versión nueva. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25540647.svg)](https://doi.org/10.5281/zenodo.25540647)

Borrás Rocher, F., Fernández-Carvajal, A., Bolaños López, A. y Ferrer-Montiel, A. (2026). *umh8713: interactive labs for protecting intellectual property and starting up a company (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25540647 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25540648. Los metadatos de cita están en `CITATION.cff`.
