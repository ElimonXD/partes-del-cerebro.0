export const ACTION_CASES = [
  {
    id: 'letter', number: '01', label: 'Escribir una carta', title: 'CASO 1: ESCRIBIR UNA CARTA', symbol: '✎',
    description: 'Antes de escribir, formulamos lo que queremos decir y organizamos las ideas. La red del lenguaje prepara las palabras; las áreas motoras coordinan la mano y las sensoriales ajustan el trazo con la vista y el tacto.',
    process: 'Planear el mensaje → recuperar palabras → escribir y revisar cada línea.',
    neurotransmitters: 'Glutamato y GABA en redes corticales; acetilcolina y noradrenalina modulan atención. La dopamina participa en motivación y selección de acciones.',
    zones: ['prefrontal','broca','hippocampus','premotor','motor-cortex','postcentral','visual-cortex'],
  },
  {
    id: 'walk', number: '02', label: 'Caminar hacia un lugar', title: 'CASO 2: CAMINAR HACIA UN LUGAR EN PARTICULAR', symbol: '⌖',
    description: 'Para llegar a un destino, comparamos lo que vemos con una representación del espacio, recordamos la ruta y corregimos el rumbo. El movimiento se ajusta continuamente con señales del equilibrio y la posición de las piernas.',
    process: 'Reconocer el destino → orientarse y recordar la ruta → dar pasos y ajustar el equilibrio.',
    neurotransmitters: 'Dopamina en circuitos de ganglios basales; glutamato y GABA en control motor; acetilcolina, noradrenalina y serotonina modulan atención, alerta y movimiento.',
    zones: ['visual-cortex','posterior-parietal','hippocampus','premotor','motor-cortex','cerebellum','basal-ganglia','vestibular-cortex','somatosensory-association'],
  },
  {
    id: 'comb', number: '03', label: 'Peinarse', title: 'CASO 3: PEINARSE', symbol: '↗',
    description: 'Al peinarnos, guiamos la mano hacia la cabeza usando la vista y el esquema corporal. El cerebelo corrige la trayectoria y el tacto informa si el cepillo hace contacto o necesita más presión.',
    process: 'Localizar el cepillo y la cabeza → planear el alcance → repetir y corregir el movimiento.',
    neurotransmitters: 'Dopamina ayuda a seleccionar movimientos; glutamato y GABA regulan circuitos motores; acetilcolina participa en atención y retroalimentación sensorial.',
    zones: ['visual-cortex','posterior-parietal','premotor','motor-cortex','postcentral','cerebellum','basal-ganglia'],
  },
  {
    id: 'arithmetic', number: '04', label: 'Resolver un problema aritmético', title: 'CASO 4: RESOLVER UN PROBLEMA ARITMÉTICO', symbol: '∑',
    description: 'Al resolver una operación, mantenemos los datos en mente, elegimos una estrategia y comparamos pasos intermedios. Las redes parietales contribuyen al procesamiento numérico y las prefrontales sostienen la atención y la memoria de trabajo.',
    process: 'Leer la operación → mantener cantidades y reglas → calcular, comprobar y corregir.',
    neurotransmitters: 'Dopamina y noradrenalina modulan memoria de trabajo y atención; glutamato y GABA sostienen los circuitos corticales.',
    zones: ['visual-cortex','prefrontal','numerical-cortex','posterior-parietal','cingulate','thalamus'],
  },
  {
    id: 'memory', number: '05', label: 'Hacer un ejercicio de memoria', title: 'CASO 5: EJERCICIO DE MEMORIA', symbol: '◉',
    description: 'Ejemplo: recordar una lista de palabras después de estudiarla. El hipocampo ayuda a formar y recuperar recuerdos; la corteza prefrontal organiza la búsqueda y la atención, y las áreas sensoriales pueden reactivar pistas vistas u oídas.',
    process: 'Prestar atención a la lista → codificar la información → buscarla y recuperarla después.',
    neurotransmitters: 'Glutamato participa en plasticidad sináptica; acetilcolina modula atención y codificación; GABA regula la actividad de estas redes.',
    zones: ['visual-cortex','auditory-association','hippocampus','prefrontal','cingulate','thalamus'],
  },
  {
    id: 'earthquake', number: '06', label: 'Responder ante un sismo', title: 'CASO 6: RESPONDER ANTE UN SISMO', symbol: '〰',
    description: 'Al percibir un sismo, sonidos y movimientos inesperados captan la atención. La amígdala y la ínsula contribuyen a valorar la amenaza y las señales corporales; el hipotálamo y el tronco encefálico coordinan alerta y respuestas autónomas. Después, las redes prefrontales ayudan a evaluar qué hacer.',
    process: 'Detectar movimiento y ruido → evaluar el peligro y activar la alerta → orientarse y buscar protección.',
    neurotransmitters: 'Noradrenalina aumenta la alerta; glutamato y GABA participan en las redes sensoriales y emocionales; dopamina y serotonina modulan la respuesta. Adrenalina y cortisol son hormonas, no neurotransmisores cerebrales.',
    zones: ['visual-cortex','auditory-cortex','amygdala','insula','hypothalamus','periaqueductal-gray','brainstem','prefrontal','premotor'],
  },
];
