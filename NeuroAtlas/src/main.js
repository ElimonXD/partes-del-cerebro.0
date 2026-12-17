import * as THREE from 'three';
import { CATEGORIES, STRUCTURES } from './data/structures.js?v=casos-accion-2';
import { ACTION_CASES } from './data/actionCases.js?v=casos-accion-2';

const canvas = document.querySelector('#brain-canvas');
const wrap = document.querySelector('#canvas-wrap');
const labelsLayer = document.querySelector('#scene-labels');
const slider = document.querySelector('#assembly-slider');
const stateText = document.querySelector('#assembly-state');
const play = document.querySelector('#assembly-toggle');
const playText = document.querySelector('#assembly-button-label');
const progressText = document.querySelector('#progress-value');
const progressLabel = document.querySelector('#progress-label');
const casePicker = document.querySelector('#case-picker');
const caseButtonGrid = document.querySelector('#case-button-grid');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1d2b38');
const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
let radius = 7.15, yaw = -.13, pitch = .075;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
scene.add(new THREE.HemisphereLight('#d7e8ee', '#52606c', 2.0));
const keyLight = new THREE.DirectionalLight('#fff1dc', 3.1); keyLight.position.set(-3, 5, 7); scene.add(keyLight);
const fillLight = new THREE.DirectionalLight('#8fcbbf', 1.5); fillLight.position.set(4, 1, -5); scene.add(fillLight);
const rimLight = new THREE.PointLight('#7ba6de', 32, 18); rimLight.position.set(0, 2, -4); scene.add(rimLight);
const brainRoot = new THREE.Group(); brainRoot.position.y = .04; scene.add(brainRoot);
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const records = new Map();
let currentCategory = 'lobes';
let currentActionCase = ACTION_CASES[0];
let sulciView = 'brain';
let selectedId = null;
let targetProgress = 0;
let isPlaying = false;
let playDirection = 1;
let drag = null;
let lastToast;
const labelNodes = new Map();
let brainBackdrop;
let skullBackdrop;

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const smooth = (t) => t * t * (3 - 2 * t);

function makeBrainGeometry() {
  const g = new THREE.SphereGeometry(1, 56, 40);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const fold = .018 * Math.sin(x * 27 + z * 5) * Math.sin(y * 24 - x * 4) + .011 * Math.sin(z * 35 + y * 8) * Math.cos(x * 18);
    const f = 1 + fold;
    pos.setXYZ(i, x * f, y * f, z * f);
  }
  g.computeVertexNormals();
  return g;
}
const brainGeometry = makeBrainGeometry();

const PATCH_IDS = new Set(['frontal','parietal','temporal','occipital','precentral','motor-cortex','premotor','supplementary-motor','broca','postcentral','somatosensory','somatosensory-association','visual-cortex','auditory-cortex','auditory-association','gustatory-cortex','olfactory-cortex','cingulate','hippocampus','corpus-callosum','fornix','thalamus','basal-ganglia','hypothalamus','pituitary','prefrontal','orbitofrontal','posterior-parietal','numerical-cortex','vestibular-cortex']);
const PATH_ONLY_IDS = new Set(['central-sulcus','lateral-sulcus','longitudinal-fissure','coronal-suture','sagittal-suture','lambdoid-suture','squamous-suture']);

function makePatchShape(id) {
  const s = new THREE.Shape();
  const ellipse = (x,y,rx,ry) => s.absellipse(x,y,rx,ry,0,Math.PI*2,false,0);
  if (id === 'frontal') { s.moveTo(-2.16,.18); s.bezierCurveTo(-2.32,.72,-1.95,1.24,-1.32,1.39); s.bezierCurveTo(-.86,1.50,-.40,1.37,-.18,1.08); s.bezierCurveTo(-.36,.85,-.43,.58,-.52,.34); s.bezierCurveTo(-1.05,.20,-1.62,.14,-2.16,.18); }
  if (id === 'parietal') { s.moveTo(-.40,.39); s.bezierCurveTo(-.24,.77,-.30,1.20,.02,1.34); s.bezierCurveTo(.48,1.52,1.04,1.20,1.20,.82); s.bezierCurveTo(1.26,.57,.98,.30,.64,.25); s.bezierCurveTo(.28,.22,-.02,.31,-.40,.39); }
  if (id === 'temporal') { s.moveTo(-1.62,-.36); s.bezierCurveTo(-1.40,-.06,-1.05,.18,-.58,.18); s.bezierCurveTo(-.10,.21,.42,-.10,.55,-.51); s.bezierCurveTo(.63,-.81,.13,-.97,-.42,-.93); s.bezierCurveTo(-.95,-.93,-1.47,-.79,-1.62,-.36); }
  if (id === 'occipital') { s.moveTo(1.00,.69); s.bezierCurveTo(1.34,1.02,1.95,.84,2.12,.39); s.bezierCurveTo(2.25,.00,2.03,-.38,1.67,-.52); s.bezierCurveTo(1.36,-.55,1.08,-.32,.94,-.05); s.bezierCurveTo(1.12,.20,1.16,.45,1.00,.69); }
  if (id === 'precentral') { s.moveTo(-.27,-.20); s.bezierCurveTo(-.15,.06,-.20,.45,-.12,.72); s.bezierCurveTo(-.05,1.02,.16,1.20,.34,1.17); s.bezierCurveTo(.43,1.09,.33,.76,.35,.50); s.bezierCurveTo(.37,.20,.44,-.05,.29,-.22); s.closePath(); }
  if (id === 'motor-cortex') { s.moveTo(-.08,-.16); s.bezierCurveTo(.01,.12,-.03,.43,.02,.70); s.bezierCurveTo(.06,.93,.15,1.08,.23,1.06); s.bezierCurveTo(.29,1.00,.23,.72,.24,.49); s.bezierCurveTo(.25,.20,.30,-.01,.20,-.18); s.closePath(); }
  if (id === 'postcentral') { s.moveTo(.20,-.18); s.bezierCurveTo(.31,.12,.23,.48,.31,.75); s.bezierCurveTo(.38,1.02,.60,1.25,.77,1.19); s.bezierCurveTo(.87,1.10,.77,.79,.78,.53); s.bezierCurveTo(.80,.19,.91,-.02,.77,-.20); s.closePath(); }
  if (id === 'somatosensory') { s.moveTo(.39,-.15); s.bezierCurveTo(.47,.12,.43,.45,.49,.70); s.bezierCurveTo(.54,.91,.63,1.08,.70,1.06); s.bezierCurveTo(.75,1.00,.70,.72,.72,.49); s.bezierCurveTo(.73,.20,.78,.00,.69,-.17); s.closePath(); }
  if (id === 'premotor') { s.moveTo(-.72,.18); s.bezierCurveTo(-.60,.48,-.72,.84,-.49,1.03); s.bezierCurveTo(-.29,1.16,-.11,1.03,-.17,.78); s.bezierCurveTo(-.20,.48,-.11,.28,-.28,.13); s.closePath(); }
  if (id === 'supplementary-motor') { s.moveTo(-.83,.96); s.bezierCurveTo(-.62,1.28,-.18,1.42,.14,1.30); s.bezierCurveTo(.27,1.24,.21,1.08,.02,1.02); s.bezierCurveTo(-.31,1.10,-.55,1.03,-.83,.96); }
  if (id === 'broca') ellipse(-1.29,.05,.28,.22);
  if (id === 'somatosensory-association') { s.moveTo(.76,.20); s.bezierCurveTo(.98,.48,.84,.77,1.06,.98); s.bezierCurveTo(1.30,1.12,1.53,.88,1.43,.55); s.bezierCurveTo(1.36,.28,1.53,.02,1.31,-.13); s.bezierCurveTo(1.10,-.19,.94,.06,.76,.20); }
  if (id === 'visual-cortex') ellipse(1.82,.08,.23,.42);
  if (id === 'auditory-cortex') ellipse(-.25,-.17,.27,.19);
  if (id === 'auditory-association') ellipse(-.62,-.18,.39,.23);
  if (id === 'gustatory-cortex') ellipse(-.92,-.35,.20,.16);
  if (id === 'olfactory-cortex') ellipse(-1.35,-.51,.25,.12);
  if (id === 'cingulate') { s.moveTo(-1.03,.29); s.bezierCurveTo(-1.18,.65,-.75,1.03,-.08,1.06); s.bezierCurveTo(.66,1.09,1.22,.77,1.13,.40); s.lineTo(.88,.43); s.bezierCurveTo(.94,.68,.45,.88,-.08,.86); s.bezierCurveTo(-.58,.84,-.91,.62,-.79,.38); s.closePath(); }
  if (id === 'hippocampus') { s.moveTo(-.63,-.26); s.bezierCurveTo(-.33,-.04,.07,-.06,.34,-.24); s.bezierCurveTo(.50,-.36,.40,-.52,.21,-.51); s.bezierCurveTo(.02,-.49,-.28,-.27,-.54,-.44); s.bezierCurveTo(-.69,-.51,-.77,-.36,-.63,-.26); }
  if (id === 'corpus-callosum') { s.moveTo(-.95,.12); s.bezierCurveTo(-.82,.73,-.25,.92,.37,.81); s.bezierCurveTo(.87,.72,1.0,.34,.77,.22); s.lineTo(.58,.36); s.bezierCurveTo(.69,.52,.50,.65,.23,.68); s.bezierCurveTo(-.24,.74,-.64,.57,-.70,.22); s.closePath(); }
  if (id === 'fornix') { s.moveTo(-.48,.12); s.bezierCurveTo(-.25,.40,.23,.43,.45,.16); s.bezierCurveTo(.55,.03,.46,-.04,.37,.06); s.bezierCurveTo(.19,.27,-.13,.26,-.37,.03); s.closePath(); }
  if (id === 'thalamus') ellipse(-.04,.02,.35,.25);
  if (id === 'basal-ganglia') ellipse(.43,.24,.36,.18);
  if (id === 'hypothalamus') ellipse(-.09,-.31,.22,.14);
  if (id === 'pituitary') ellipse(-.08,-.59,.13,.17);
  if (id === 'prefrontal') { s.moveTo(-2.02,.15); s.bezierCurveTo(-2.24,.55,-2.03,1.02,-1.67,1.22); s.bezierCurveTo(-1.43,1.32,-1.19,1.21,-1.15,.98); s.bezierCurveTo(-1.35,.70,-1.33,.35,-1.43,.12); s.closePath(); }
  if (id === 'orbitofrontal') { s.moveTo(-1.76,-.40); s.bezierCurveTo(-1.55,-.29,-1.29,-.32,-1.08,-.47); s.bezierCurveTo(-.89,-.62,-1.04,-.77,-1.36,-.76); s.bezierCurveTo(-1.65,-.73,-1.86,-.58,-1.76,-.40); }
  if (id === 'posterior-parietal') { s.moveTo(.55,.28); s.bezierCurveTo(.77,.53,.70,.83,.94,1.00); s.bezierCurveTo(1.23,1.13,1.53,.84,1.45,.49); s.bezierCurveTo(1.39,.18,1.20,-.03,.94,.01); s.bezierCurveTo(.77,.03,.69,.18,.55,.28); }
  if (id === 'numerical-cortex') ellipse(.53,.44,.25,.18);
  if (id === 'vestibular-cortex') ellipse(.82,.08,.21,.15);
  s.closePath();
  return s;
}

function addPatch(group, id, data) {
  const shape = makePatchShape(id);
  const geometry = new THREE.ShapeGeometry(shape, 24);
  const material = new THREE.MeshStandardMaterial({ color: data.color, roughness: .64, transparent: true, opacity: .96, side: THREE.DoubleSide, emissive: data.color, emissiveIntensity: .075, depthWrite: false });
  const patch = new THREE.Mesh(geometry, material);
  patch.position.set(-data.position[0], -data.position[1], .065 - data.position[2]);
  patch.userData.structureId = id; patch.renderOrder = 2; group.add(patch);
  if(id==='hippocampus'){
    const opposite=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:new THREE.Color(data.color).lerp(new THREE.Color('#805c43'),.24),roughness:.7,transparent:true,opacity:.96,side:THREE.DoubleSide,depthWrite:false}));
    opposite.position.set(patch.position.x+.23,patch.position.y-.11,patch.position.z-.18);opposite.userData.structureId=id;opposite.renderOrder=2;group.add(opposite);
  }
}

function tissueShape() {
  const s = new THREE.Shape(); s.moveTo(-2.13,.26); s.bezierCurveTo(-2.31,.75,-1.91,1.30,-1.32,1.47); s.bezierCurveTo(-.70,1.63,.05,1.50,.67,1.30); s.bezierCurveTo(1.42,1.13,2.03,.83,2.10,.26); s.bezierCurveTo(2.20,-.24,1.86,-.56,1.35,-.57); s.bezierCurveTo(.97,-.58,.78,-.83,.30,-.86); s.bezierCurveTo(-.28,-.92,-.78,-.81,-1.25,-.72); s.bezierCurveTo(-1.83,-.64,-2.18,-.30,-2.13,.26); return s;
}

function skullShape() {
  const s = new THREE.Shape(); s.moveTo(-1.82,.36); s.bezierCurveTo(-2.02,.75,-1.65,1.37,-.94,1.52); s.bezierCurveTo(-.35,1.65,.53,1.57,1.18,1.24); s.bezierCurveTo(1.83,.98,2.03,.42,1.91,-.06); s.bezierCurveTo(1.82,-.43,1.42,-.62,.83,-.58); s.lineTo(.20,-.54); s.bezierCurveTo(-.12,-.54,-.16,-.88,-.48,-.96); s.lineTo(-1.12,-.95); s.bezierCurveTo(-1.36,-.87,-1.38,-.68,-1.31,-.48); s.bezierCurveTo(-1.23,-.24,-1.57,-.12,-1.88,-.06); s.bezierCurveTo(-2.03,.06,-1.95,.25,-1.82,.36); return s;
}

function addSurfaceStroke(parent, points, color, width=.018, z=.04, opacity=.7) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,z)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, width, 6, false), new THREE.MeshBasicMaterial({ color, transparent:true, opacity })); parent.add(mesh); return mesh;
}

function createAnatomicalBackdrops() {
  brainBackdrop = new THREE.Group(); brainBackdrop.name = 'cerebral-anatomy-backdrop';
  const tissue = new THREE.Mesh(new THREE.ExtrudeGeometry(tissueShape(), { depth:.24, bevelEnabled:true, bevelSegments:2, bevelSize:.035, bevelThickness:.04 }), new THREE.MeshStandardMaterial({ color:'#bd8584', roughness:.79, metalness:0 }));
  tissue.position.z=-.31; tissue.name='cortex-shell'; tissue.material.transparent=true; brainBackdrop.add(tissue);
  // Gyri travel across the lateral surface and give the silhouette a recognizably folded cortex.
  const folds = [
    [[-1.88,.47],[-1.72,.58],[-1.55,.40],[-1.31,.48],[-1.19,.78]], [[-1.72,.95],[-1.4,.85],[-1.1,1.00],[-.91,.86],[-.62,.97]],
    [[-1.04,1.28],[-.82,1.08],[-.54,1.30],[-.25,1.19],[.02,1.31]], [[.25,1.29],[.42,1.07],[.69,1.15],[.92,.94],[1.19,1.0]],
    [[1.22,.80],[1.49,.93],[1.74,.68],[1.91,.48],[1.72,.25]], [[1.83,.04],[1.56,.15],[1.35,-.02],[1.10,.12],[.94,.31]],
    [[.91,-.30],[.65,-.12],[.40,-.31],[.20,-.18],[-.04,-.10]], [[.24,.41],[.40,.61],[.67,.47],[.85,.63],[1.08,.52]],
    [[-.34,.39],[-.57,.50],[-.76,.30],[-1.00,.40],[-1.17,.20]], [[-1.55,-.15],[-1.28,-.05],[-1.08,-.25],[-.80,-.11],[-.55,-.24]],
    [[-.31,-.48],[-.06,-.34],[.16,-.53],[.40,-.39],[.65,-.50]], [[.78,.81],[.55,.91],[.38,.77],[.12,.90],[-.09,.82]],
  ];
  folds.forEach(points=>{const fold=addSurfaceStroke(brainBackdrop,points,'#8e5e62',.012,.015,.52);fold.name='brain-gyrus';});
  const cerebellumShape=new THREE.Shape(); cerebellumShape.moveTo(.78,-.55); cerebellumShape.bezierCurveTo(.77,-.87,1.02,-1.15,1.50,-1.12); cerebellumShape.bezierCurveTo(1.94,-1.10,2.04,-.81,1.83,-.60); cerebellumShape.bezierCurveTo(1.57,-.42,1.08,-.42,.78,-.55);
  const cerebellum=new THREE.Mesh(new THREE.ExtrudeGeometry(cerebellumShape,{depth:.24,bevelEnabled:true,bevelSegments:2,bevelSize:.04,bevelThickness:.035}),new THREE.MeshStandardMaterial({color:'#d3a183',roughness:.82})); cerebellum.position.z=-.28; brainBackdrop.add(cerebellum);
  for(let i=0;i<7;i++){const y=-.67-i*.055;addSurfaceStroke(brainBackdrop,[[.91,y],[1.17,y-.05],[1.43,y-.025],[1.72,y-.07],[1.87,y-.02]],'#986d61',.009,.02,.7);}
  const stemShape=new THREE.Shape(); stemShape.moveTo(.18,-.61);stemShape.bezierCurveTo(.32,-.86,.30,-1.08,.44,-1.28);stemShape.bezierCurveTo(.59,-1.49,.46,-1.74,.24,-1.82);stemShape.lineTo(-.02,-1.80);stemShape.bezierCurveTo(.01,-1.51,-.12,-1.23,-.16,-.96);stemShape.bezierCurveTo(-.19,-.78,-.06,-.63,.18,-.61);
  const stem=new THREE.Mesh(new THREE.ExtrudeGeometry(stemShape,{depth:.23,bevelEnabled:true,bevelSegments:2,bevelSize:.04,bevelThickness:.035}),new THREE.MeshStandardMaterial({color:'#cf927c',roughness:.82}));stem.position.z=-.25;brainBackdrop.add(stem);
  brainRoot.add(brainBackdrop);

  skullBackdrop = new THREE.Group(); skullBackdrop.name='skull-anatomy-backdrop';
  const cranium=new THREE.Mesh(new THREE.ExtrudeGeometry(skullShape(),{depth:.3,bevelEnabled:true,bevelSegments:3,bevelSize:.055,bevelThickness:.045}),new THREE.MeshStandardMaterial({color:'#c7b892',roughness:.72,metalness:.02,transparent:true,opacity:.87})); cranium.position.z=-.18;skullBackdrop.add(cranium);
  const socketMat=new THREE.MeshBasicMaterial({color:'#26323a',side:THREE.DoubleSide});
  const socket1=new THREE.Mesh(new THREE.CircleGeometry(.24,32),socketMat);socket1.scale.set(1.24,.86,1);socket1.position.set(-1.30,-.29,.16);skullBackdrop.add(socket1);
  const socket2=new THREE.Mesh(new THREE.CircleGeometry(.19,32),socketMat);socket2.scale.set(1.2,.85,1);socket2.position.set(-.74,-.32,.16);skullBackdrop.add(socket2);
  addSurfaceStroke(skullBackdrop,[[-1.77,.32],[-1.55,.17],[-1.32,.12],[-1.11,.20]],'#887b60',.025,.18,.9);
  addSurfaceStroke(skullBackdrop,[[-1.32,-.48],[-1.08,-.69],[-.72,-.72],[-.44,-.60],[.0,-.57]],'#887b60',.025,.18,.9);
  addSurfaceStroke(skullBackdrop,[[.15,-.59],[.12,-.77],[-.12,-.90],[-.45,-.93]],'#887b60',.02,.18,.8);
  brainRoot.add(skullBackdrop);
}

function pointOnFront(x, y) {
  return new THREE.Vector3(x, y, Math.sqrt(Math.max(.06, 1 - x * x - y * y)) * .99);
}

function addFoldLines(group, data) {
  const lineColor = new THREE.Color(data.color).lerp(new THREE.Color('#f2ebdd'), .48);
  for (let i = 0; i < 4; i++) {
    const offset = (i - 1.5) * .16;
    const pts = [];
    for (let j = 0; j <= 12; j++) {
      const x = clamp(offset + (j / 12 - .5) * .22, -.72, .72);
      const y = clamp((j / 12 - .5) * .95 + .035 * Math.sin(j * .55 + i), -.82, .82);
      const p = pointOnFront(x, y);
      pts.push(new THREE.Vector3(p.x * data.scale[0], p.y * data.scale[1], p.z * data.scale[2]));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, .011 * Math.max(...data.scale), 5, false), new THREE.MeshBasicMaterial({ color: lineColor, transparent: true, opacity: .34 }));
    line.userData.structureId = group.userData.structureId; group.add(line);
  }
}

function localCurve(group, points, color, tube = .027, opacity = .9) {
  const offset = new THREE.Vector3(...group.userData.homePosition).multiplyScalar(-1);
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z).add(offset)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, tube, 8, false), new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }));
  mesh.userData.structureId = group.userData.structureId;
  group.add(mesh);
}

function addStructure(id, data) {
  const group = new THREE.Group();
  group.name = id;
  group.userData.structureId = id;
  group.userData.homePosition = data.position;
  if (PATCH_IDS.has(id)) addPatch(group, id, data);
  else if (!PATH_ONLY_IDS.has(id)) {
    const material = new THREE.MeshStandardMaterial({ color: data.color, roughness: .67, metalness: .015, emissive: data.color, emissiveIntensity: .055, side: THREE.DoubleSide });
    const shell = new THREE.Mesh(brainGeometry, material);
    shell.scale.set(...data.scale);
    shell.userData.structureId = id;
    group.add(shell);
    if (id === 'amygdala') {
      const opposite = new THREE.Mesh(brainGeometry, material.clone()); opposite.scale.set(data.scale[0]*.92,data.scale[1]*.9,data.scale[2]); opposite.position.set(.30,-.08,-.19); opposite.userData.structureId=id; group.add(opposite);
    }
  }
  group.position.set(...data.position);
  if (['central-sulcus','lateral-sulcus','longitudinal-fissure','coronal-suture','sagittal-suture','lambdoid-suture','squamous-suture'].includes(id)) {
    group.position.set(0,0,0); group.userData.homePosition = [0,0,0];
    const paths = {
      'coronal-suture': [[-.60,.92,.22],[-.37,1.20,.23],[-.12,1.34,.24],[.05,1.31,.23]],
      'sagittal-suture': [[-.88,1.48,.22],[-.42,1.53,.23],[.10,1.54,.23],[.66,1.44,.23],[1.05,1.27,.22]],
      'lambdoid-suture': [[1.00,1.25,.22],[1.29,1.05,.23],[1.50,.82,.23],[1.70,.60,.22]],
      'squamous-suture': [[-.10,.28,.22],[.30,.17,.23],[.70,.10,.23],[1.05,.03,.22]],
    };
    if (paths[id]) localCurve(group,paths[id],data.color,.035,.96);
  }
  if (id === 'hippocampus') {
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([-.67 + t * 1.34, -.05 + .21 * Math.sin(t * Math.PI * 1.45), .03 + .08 * Math.sin(t * Math.PI)]); }
    localCurve(group, pts.map(([x,y,z]) => [data.position[0] + x * data.scale[0], data.position[1] + y * data.scale[1], data.position[2] + z * data.scale[2]]), '#ffe0a1', .026);
  }
  if (id === 'cingulate') {
    const pts=[]; for(let i=0;i<=24;i++){const t=i/24;pts.push([-0.83+1.66*t, .13+.21*Math.sin(t*Math.PI), .10]);}
    localCurve(group,pts.map(([x,y,z])=>[data.position[0]+x*data.scale[0],data.position[1]+y*data.scale[1],data.position[2]+z*data.scale[2]]),'#ffeab0',.035);
  }
  if (id === 'central-sulcus') {
    group.position.set(0,0,0);
    group.userData.homePosition = [0,0,0];
    localCurve(group, [[-.20,1.28,.08],[-.07,.9,.09],[.02,.52,.09],[.12,.16,.09],[.24,-.1,.08]],data.color,.035);
  }
  if (id === 'lateral-sulcus') {
    group.position.set(0,0,0);
    group.userData.homePosition = [0,0,0];
    localCurve(group,[[-1.13,-.15,.07],[-.72,-.24,.09],[-.22,-.28,.09],[.34,-.25,.09],[.88,-.18,.07]],data.color,.04);
  }
  if (id === 'longitudinal-fissure') {
    group.position.set(0,0,0);
    group.userData.homePosition = [0,0,0];
    localCurve(group,[[-2.12,1.05,.08],[-1.48,1.35,.08],[-.58,1.48,.08],[.42,1.45,.08],[1.38,1.22,.08],[2.02,.9,.08]],data.color,.033,.88);
  }
  brainRoot.add(group);
  const anchor = new THREE.Vector3(...data.position);
  if (id === 'central-sulcus') anchor.set(.02,.51,.1);
  if (id === 'lateral-sulcus') anchor.set(-.05,-.26,.1);
  if (id === 'longitudinal-fissure') anchor.set(0,1.42,.1);
  if (id === 'coronal-suture') anchor.set(-.26,1.17,.18);
  if (id === 'sagittal-suture') anchor.set(.12,1.55,.15);
  if (id === 'lambdoid-suture') anchor.set(1.48,.85,.18);
  if (id === 'squamous-suture') anchor.set(.55,.1,.18);
  if (['frontal','parietal','temporal','occipital','insula'].includes(id)) anchor.z += data.scale[2] * .92;
  if (id === 'left-hemisphere') anchor.z += .8;
  if (id === 'right-hemisphere') anchor.z -= .7;
  records.set(id, { id, data, group, anchor, target: new THREE.Vector3(...data.position) });
}
Object.entries(STRUCTURES).forEach(([id, data]) => addStructure(id, data));
createAnatomicalBackdrops();

function renderCategories() {
  const nav = document.querySelector('#category-list'); nav.replaceChildren();
  CATEGORIES.forEach((category, index) => {
    const button = document.createElement('button'); button.className = `category-button${category.id === currentCategory ? ' active' : ''}`; button.dataset.category = category.id;
    button.style.setProperty('--category-color', category.color);
    const count=category.id==='actions'?ACTION_CASES.length:category.ids.length;
    button.innerHTML = `<span class="category-icon">${category.icon}</span><span class="category-label">${category.label}</span><span class="category-count">${String(count).padStart(2,'0')}</span>`;
    button.addEventListener('click', () => setCategory(category.id)); nav.append(button);
  });
  document.querySelector('.step-count').textContent = `01 — ${String(CATEGORIES.length).padStart(2,'0')}`;
  renderActionCases();
}

function renderActionCases(){
  caseButtonGrid.replaceChildren();
  ACTION_CASES.forEach(item=>{
    const button=document.createElement('button');button.type='button';button.className=`case-button${currentActionCase?.id===item.id?' active':''}`;button.title=item.title;
    const index=document.createElement('span');index.className='case-number';index.textContent=`CASO ${Number(item.number)}`;
    const label=document.createElement('span');label.className='case-label';label.textContent=item.label;
    button.append(index,label);button.setAttribute('aria-pressed',String(currentActionCase?.id===item.id));
    button.addEventListener('click',()=>selectActionCase(item.id));caseButtonGrid.append(button);
  });
}

function selectActionCase(id){
  currentActionCase=ACTION_CASES.find(item=>item.id===id);
  targetProgress=0;slider.value='0';isPlaying=false;setCategory('actions');
}

function setCategory(id) {
  currentCategory = id; selectedId = null; renderCategories();
  const category = CATEGORIES.find(c => c.id === id);
  const isActions=id==='actions';
  const actionIds=isActions?(currentActionCase?.zones??[]):[];
  document.querySelector('#anatomy-mode').hidden = id !== 'sulci';
  casePicker.hidden=!isActions;
  document.querySelector('.workspace').classList.toggle('action-mode',isActions);
  const allowed = isActions ? actionIds : id === 'sulci' ? (sulciView === 'brain' ? category.ids.slice(0,3) : category.ids.slice(3)) : category.ids;
  for (const [structureId, rec] of records) rec.group.visible = allowed.includes(structureId);
  brainBackdrop.visible = id !== 'hemispheres' && !(id === 'sulci' && sulciView === 'skull');
  skullBackdrop.visible = id === 'sulci' && sulciView === 'skull';
  brainBackdrop.traverse(node=>{
    if(node.name==='cortex-shell'){node.material.opacity=['limbic','other'].includes(id) ? .56 : isActions ? .72 : 1;node.material.needsUpdate=true;}
    if(node.name==='brain-gyrus') node.material.opacity=['limbic','other'].includes(id) ? .24 : isActions ? .3 : .52;
  });
  createLabels(category, allowed);
  const suffix = id === 'sulci' ? (sulciView === 'brain' ? ' · CEREBRO' : ' · CRÁNEO') : '';
  document.querySelector('#view-title').textContent = (isActions ? `CASOS POR ACCIÓN · CASO ${Number(currentActionCase.number)}` : id === 'sulci' ? (sulciView === 'brain' ? 'SURCOS CORTICALES' : 'SUTURAS DEL CRÁNEO') : category.label).toLocaleUpperCase('es');
  document.querySelector('#model-chip-label').textContent = isActions ? `CASO ${Number(currentActionCase.number)} · ZONAS PARTICIPANTES` : `${category.label.toLocaleUpperCase('es')}${suffix} · VISTA LATERAL`;
  if(isActions) updateCaseInfo(currentActionCase); else updateInfo(null);
  slider.value = String(targetProgress * 100); updateSliderUI();
}

function updateCaseInfo(item){
  document.querySelector('#info-kicker').textContent=`CASO ${Number(item.number)} · RED FUNCIONAL`;
  document.querySelector('#info-name').textContent=item.title.replace(/^CASO \d+: /,'');
  document.querySelector('#info-subtitle').textContent='Varias regiones colaboran; el esquema destaca las más relevantes.';
  document.querySelector('#info-description').textContent=item.description;
  document.querySelector('.fact-label').textContent='SECUENCIA DE LA ACCIÓN';
  document.querySelectorAll('.fact-label')[1].textContent='NEUROTRANSMISORES ASOCIADOS';
  document.querySelector('#info-function').textContent=item.process;
  document.querySelector('#info-neuro').textContent=item.neurotransmitters;
  document.querySelector('#info-symbol').textContent=item.symbol;
}

function createLabels(category, allowed = category.ids) {
  labelsLayer.replaceChildren(); labelNodes.clear();
  allowed.forEach(id => {
    const rec = records.get(id); if (!rec) return;
    const el = document.createElement('div'); el.className = 'scene-label'; el.textContent = rec.data.short;
    el.style.setProperty('--label-color', rec.data.color); labelsLayer.append(el); labelNodes.set(id, el);
  });
}

function updateInfo(id) {
  for (const rec of records.values()) rec.group.traverse(node => { if (node.material?.emissive) node.material.emissiveIntensity = .055; });
  const name = document.querySelector('#info-name');
  if (!id) {
    document.querySelector('#info-kicker').textContent = 'GUÍA ANATÓMICA';
    name.textContent = currentCategory === 'lobes' ? 'Una vista para orientarte' : CATEGORIES.find(c => c.id === currentCategory)?.label ?? 'El cerebro';
    document.querySelector('#info-subtitle').textContent = 'Selecciona una estructura para comenzar';
    document.querySelector('#info-description').textContent = currentCategory === 'sulci' && sulciView === 'skull'
      ? 'Vista del cráneo en perfil. Las líneas muestran suturas óseas: la coronal, sagital, lambdoidea y escamosa. Cambia a “Surcos cerebrales” para explorar los pliegues de la corteza.'
      : currentCategory === 'sulci'
        ? 'Los surcos y las fisuras son pliegues de la corteza cerebral; no son marcas del cráneo. Selecciona “Suturas del cráneo” para comparar las uniones entre sus huesos.'
        : currentCategory === 'limbic'
          ? 'Vista medial esquemática del encéfalo. Los colores muestran estructuras límbicas y regiones vecinas para que puedas ubicarlas dentro de una silueta reconocible.'
          : 'Elige una región coloreada para ver su nombre, función y neurotransmisores. La silueta conserva referencias anatómicas para orientar cada área.';
    document.querySelector('#info-function').textContent = 'Coordina actividad cognitiva, sensorial y motora.';
    document.querySelector('.fact-label').textContent='FUNCIÓN PRINCIPAL';
    document.querySelectorAll('.fact-label')[1].textContent='NEUROTRANSMISORES';
    document.querySelector('#info-neuro').textContent = '— Explora una estructura';
    document.querySelector('#info-symbol').textContent = '◎';
    return;
  }
  const d = STRUCTURES[id]; selectedId = id;
  document.querySelector('.fact-label').textContent='FUNCIÓN PRINCIPAL';
  document.querySelectorAll('.fact-label')[1].textContent='NEUROTRANSMISORES';
  document.querySelector('#info-kicker').textContent = d.category.toLocaleUpperCase('es');
  name.textContent = d.name;
  document.querySelector('#info-subtitle').textContent = d.subtitle;
  document.querySelector('#info-description').textContent = d.definition;
  document.querySelector('#info-function').textContent = d.function;
  document.querySelector('#info-neuro').textContent = d.neurotransmitters;
  document.querySelector('#info-symbol').textContent = CATEGORIES.find(c=>c.ids.includes(id))?.icon ?? '◎';
  for (const [labelId, el] of labelNodes) el.classList.toggle('selected', labelId === id);
  const rec = records.get(id);
  if (rec) rec.group.traverse(node => { if (node.material?.emissive) { node.material.emissiveIntensity = node === rec.group.children[0] ? .18 : .055; } });
}

function visibleIds() {
  if(currentCategory==='actions') return currentActionCase?.zones??[];
  const ids = CATEGORIES.find(c => c.id === currentCategory).ids;
  return currentCategory === 'sulci' ? (sulciView === 'brain' ? ids.slice(0,3) : ids.slice(3)) : ids;
}
function updateTargets() {
  const ids = visibleIds();
  ids.forEach((id, index) => {
    const rec = records.get(id), d = rec.data, origin = new THREE.Vector3(...rec.group.userData.homePosition);
    const vector = new THREE.Vector3(...(d.explode ?? [d.position[0] * .45, d.position[1] * .4, d.position[2] > 0 ? .65 : -.65]));
    const stagger = ids.length > 1 ? (index / (ids.length - 1)) * .10 : 0;
    const p = smooth(clamp((targetProgress - stagger) / (1 - stagger), 0, 1));
    rec.target.copy(origin).addScaledVector(vector, p);
  });
}

function updateSliderUI() {
  const pct = Math.round(Number(slider.value));
  const actionMode=currentCategory==='actions';
  slider.style.setProperty('--slider-progress', `${pct}%`);
  progressText.textContent = `${pct}%`;
  stateText.textContent = actionMode ? (pct < 8 ? 'Red de zonas participantes' : pct > 92 ? 'Zonas resaltadas separadas' : 'Zonas en separación') : pct < 8 ? 'Cerebro ensamblado' : pct > 92 ? 'Estructuras separadas' : 'Estructuras en separación';
  progressLabel.textContent = actionMode ? (pct < 8 ? 'Las zonas se iluminan en la red cerebral' : pct > 92 ? 'Zonas activas distribuidas para comparar' : 'Separación de las zonas participantes') : pct < 8 ? 'Vista anatómica integrada' : pct > 92 ? 'Piezas anatómicas separadas' : 'Las estructuras se desplazan progresivamente';
  playText.textContent = isPlaying ? 'Pausar' : pct >= 98 ? 'Reintegrar' : pct <= 2 ? actionMode ? 'Separar zonas' : 'Desarmar' : 'Continuar';
  play.querySelector('.play-icon').textContent = isPlaying ? 'Ⅱ' : pct >= 98 ? '◀' : '▶';
  play.setAttribute('aria-label', isPlaying ? 'Pausar animación' : pct >= 98 ? actionMode ? 'Reintegrar zonas' : 'Ensamblar cerebro' : actionMode ? 'Separar zonas' : 'Desarmar cerebro');
}

slider.addEventListener('input', () => { targetProgress = Number(slider.value) / 100; isPlaying = false; updateTargets(); updateSliderUI(); });
document.querySelectorAll('.mode-option').forEach(button => button.addEventListener('click', () => {
  sulciView = button.dataset.anatomy;
  document.querySelectorAll('.mode-option').forEach(option => option.classList.toggle('active', option === button));
  targetProgress = 0; slider.value = '0'; isPlaying = false;
  setCategory('sulci');
}));
play.addEventListener('click', () => {
  if (isPlaying) { isPlaying = false; updateSliderUI(); return; }
  playDirection = targetProgress >= .98 ? -1 : 1;
  isPlaying = true;
  updateSliderUI();
});

function updateCamera() {
  pitch = clamp(pitch, -1.3, 1.3);
  camera.position.set(radius * Math.sin(yaw) * Math.cos(pitch), radius * Math.sin(pitch), radius * Math.cos(yaw) * Math.cos(pitch));
  camera.lookAt(0, .05, 0);
}
function sizeRenderer() {
  const rect = wrap.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / rect.height; camera.updateProjectionMatrix();
}
new ResizeObserver(sizeRenderer).observe(wrap); sizeRenderer(); updateCamera();

wrap.addEventListener('pointerdown', event => {
  if (event.target !== canvas) return;
  drag = { x: event.clientX, y: event.clientY, moved: false, yaw, pitch };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (!drag) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
  yaw = drag.yaw - dx * .006; pitch = drag.pitch + dy * .005; updateCamera();
});
canvas.addEventListener('pointerup', event => {
  if (!drag) return;
  const didMove = drag.moved; drag = null;
  if (!didMove) pickStructure(event);
});
canvas.addEventListener('pointercancel', () => { drag = null; });
canvas.addEventListener('wheel', event => { event.preventDefault(); radius = clamp(radius + Math.sign(event.deltaY) * .32, 4.4, 10.3); updateCamera(); }, { passive: false });

function pickStructure(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const allowed = new Set(visibleIds());
  const hits = raycaster.intersectObjects(brainRoot.children.filter(g => g.visible).flatMap(g => g.children), false);
  const hit = hits.find(item => allowed.has(item.object.userData.structureId));
  if (hit) { updateInfo(hit.object.userData.structureId); document.querySelector('#scene-hint').style.opacity = '.28'; }
  else if (!selectedId) toast('Selecciona una pieza coloreada para abrir su ficha.');
}

function toast(message) {
  const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('visible');
  clearTimeout(lastToast); lastToast = setTimeout(() => el.classList.remove('visible'), 2400);
}

document.querySelector('#zoom-in').addEventListener('click', () => { radius = clamp(radius - .55, 4.4, 10.3); updateCamera(); });
document.querySelector('#zoom-out').addEventListener('click', () => { radius = clamp(radius + .55, 4.4, 10.3); updateCamera(); });
document.querySelector('#center-view').addEventListener('click', () => { radius = 7.15; yaw = -.13; pitch = .075; updateCamera(); });
document.querySelector('#reset-view').addEventListener('click', () => { radius = 7.15; yaw = -.13; pitch = .075; targetProgress = 0; isPlaying = false; slider.value = '0'; updateTargets(); updateCamera(); updateSliderUI(); toast('Vista restablecida.'); });
document.querySelector('#view-toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  if (button.dataset.mode === 'superior') { button.dataset.mode = 'lateral'; yaw = -.13; pitch = .075; button.querySelector('.button-text').textContent = 'Vista lateral'; document.querySelector('#model-chip-label').textContent = `${CATEGORIES.find(c=>c.id===currentCategory).label.toLocaleUpperCase('es')} · VISTA LATERAL`; }
  else { button.dataset.mode = 'superior'; yaw = 0; pitch = 1.25; button.querySelector('.button-text').textContent = 'Vista superior'; document.querySelector('#model-chip-label').textContent = `${CATEGORIES.find(c=>c.id===currentCategory).label.toLocaleUpperCase('es')} · VISTA SUPERIOR`; }
  updateCamera();
});
const modal = document.querySelector('#help-modal');
document.querySelector('#help-button').addEventListener('click', () => { modal.hidden = false; });
document.querySelector('#close-help').addEventListener('click', () => { modal.hidden = true; });
document.querySelector('#modal-ok').addEventListener('click', () => { modal.hidden = true; });
modal.addEventListener('click', event => { if (event.target === modal) modal.hidden = true; });
window.addEventListener('keydown', event => { if (event.key === 'Escape') modal.hidden = true; });

function updateLabels() {
  const width = wrap.clientWidth, height = wrap.clientHeight;
  const visible = [];
  for (const [id, element] of labelNodes) {
    const rec = records.get(id);
    const point = rec.anchor.clone();
    if (targetProgress > .01) {
      const origin = new THREE.Vector3(...rec.group.userData.homePosition), delta = rec.group.position.clone().sub(origin);
      point.add(delta);
    }
    point.project(camera);
    const x = (point.x * .5 + .5) * width, y = (-point.y * .5 + .5) * height;
    const onScreen = point.z < 1 && x > 24 && x < width - 24 && y > 22 && y < height - 28;
    element.style.left = `${x}px`; element.style.top = `${y}px`; element.style.opacity = onScreen ? '1' : '0';
    if (onScreen) visible.push({ element, x, y, width: element.offsetWidth, height: Math.max(16,element.offsetHeight) });
  }
  visible.sort((a,b)=>a.y-b.y);
  for(let i=1;i<visible.length;i++){
    const current=visible[i], previous=visible[i-1];
    const overlaps= Math.abs(current.x-previous.x) < (current.width+previous.width)*.43 + 8 && current.y-previous.y < Math.max(current.height,previous.height)+2;
    if(overlaps) current.y=previous.y+Math.max(current.height,previous.height)+3;
    if(current.y>height-24) current.y=height-24;
    current.element.style.top=`${current.y}px`;
  }
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), .05);
  if (isPlaying) {
    targetProgress = clamp(targetProgress + dt * .23 * playDirection, 0, 1);
    if (targetProgress >= .999) { targetProgress = 1; isPlaying = false; }
    if (targetProgress <= .001) { targetProgress = 0; isPlaying = false; }
    slider.value = String(Math.round(targetProgress * 100)); updateSliderUI();
  }
  updateTargets();
  for (const rec of records.values()) {
    rec.group.position.lerp(rec.target, 1 - Math.exp(-dt * 7.5));
    if (rec.group.visible && currentCategory === 'lobes' && targetProgress < .03) rec.group.rotation.y = Math.sin(performance.now() * .00045 + rec.data.position[0]) * .014;
    else rec.group.rotation.y = 0;
  }
  if(currentCategory==='actions'){
    const pulse=.16+.12*(.5+.5*Math.sin(performance.now()*.004));
    for(const id of visibleIds()) records.get(id)?.group.traverse(node=>{if(node.material?.emissive)node.material.emissiveIntensity=pulse;});
  }
  brainRoot.rotation.y = 0;
  updateLabels();
  renderer.render(scene, camera);
}

renderCategories();
setCategory(currentCategory);
updateSliderUI();
requestAnimationFrame(() => { document.querySelector('#loader').classList.add('hidden'); });
animate();
