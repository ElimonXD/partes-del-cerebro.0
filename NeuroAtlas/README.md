# NeuroAtlas — anatomía cerebral interactiva

Aplicación educativa en español para explorar un modelo 3D estilizado del cerebro, separar sus estructuras progresivamente y consultar una ficha anatómica de cada pieza.

## Abrir el proyecto en Visual Studio Code

1. Descomprime o abre la carpeta `atlas-cerebral` en Visual Studio Code.
2. Instala la extensión **Live Server** (Ritwick Dey), si aún no la tienes.
3. En el explorador de VS Code, haz clic derecho en `index.html` y selecciona **Open with Live Server**.
4. La aplicación se abrirá en el navegador. Se requiere conexión a internet para cargar Three.js y las fuentes desde sus CDN.

También puedes servir la carpeta con cualquier servidor local estático y abrir `index.html`. No hay un paso de compilación ni paquetes npm que instalar.

## Cómo usarla

- Elige una categoría en el panel izquierdo. Las áreas motoras y sensoriales se muestran sobre una silueta cerebral completa, con más campos corticales para compararlas.
- En **Sistema límbico** y **Otras estructuras**, la corteza se vuelve translúcida para ubicar estructuras mediales y profundas dentro del encéfalo.
- En **Surcos y fisuras** puedes alternar entre los surcos de la corteza y las suturas del cráneo. Los surcos pertenecen al cerebro; las suturas unen los huesos del cráneo.
- Abre **Casos por acción** para explorar seis ejemplos cotidianos. Cada caso resalta las regiones participantes, describe la secuencia general e incluye neurotransmisores asociados. Puedes seleccionar una región resaltada para leer su ficha anatómica.
- Haz clic en una pieza para leer su definición, función y neurotransmisores asociados. Arrastra para girar y usa la rueda del ratón para acercar o alejar.
- Mueve el deslizador inferior hacia la derecha para separar gradualmente las piezas. El botón **Desarmar / Ensamblar** reproduce la transición.
- Los controles de la escena permiten acercar, alejar, centrar y alternar entre vista lateral y superior.

## Estructura

```text
atlas-cerebral/
├── index.html                 # Entrada de la aplicación
├── styles.css                 # Interfaz adaptable a escritorio y móvil
├── README.md
└── src/
    ├── main.js                # Escena Three.js, controles e interacciones
    └── data/
        ├── structures.js      # Categorías y fichas anatómicas en español
        └── actionCases.js    # Acciones, secuencias y redes cerebrales
```

## Alcance anatómico

El modelo se construye con geometrías estilizadas en Three.js. Incluye hemisferios y lóbulos sobre una silueta plegada, una vista medial con giro del cíngulo, cuerpo calloso, fórnix, tálamo, ganglios basales, hipotálamo, hipocampos y amígdalas; áreas motoras y sensoriales ampliadas; y una vista lateral del cráneo con suturas identificadas. La sección **Casos por acción** representa de forma didáctica redes que participan al escribir una carta, caminar hacia un destino, peinarse, resolver un problema aritmético, recordar una lista y responder ante un sismo. Estas redes trabajan en conjunto y su participación puede variar según la persona y la situación.

El contenido es educativo y no sustituye atlas anatómicos, material docente especializado ni valoración clínica. Las asociaciones de neurotransmisores se describen de forma general: la mayoría de las áreas corticales usan glutamato y GABA en sus circuitos locales, y otros transmisores modulan su actividad.
