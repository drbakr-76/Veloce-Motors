import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const host = document.getElementById("configCar");
if (host) {
  const loading = host.querySelector(".three-loading");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#111820");
  scene.fog = new THREE.Fog("#111820", 11, 25);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(5.8, 3.05, 6.6);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.72, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.minDistance = 4.2;
  controls.maxDistance = 10.5;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI / 2.05;
  controls.maxAzimuthAngle = Infinity;
  controls.minAzimuthAngle = -Infinity;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.65;

  const hemi = new THREE.HemisphereLight(0xc8e2ff, 0x20252b, 2.0);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(4, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -7; key.shadow.camera.right = 7;
  key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9bdcff, 2.6);
  rim.position.set(-5, 3.5, -4);
  scene.add(rim);
  const limeFill = new THREE.PointLight(0xc6ff00, 22, 8);
  limeFill.position.set(1, 1.3, 4);
  scene.add(limeFill);
  const frontFill = new THREE.SpotLight(0xffffff, 35, 14, Math.PI / 5, .5, 1);
  frontFill.position.set(6, 5, 1);
  scene.add(frontFill);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(13, 80),
    new THREE.MeshStandardMaterial({ color: 0x10151b, roughness: .72, metalness: .15 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.045;
  floor.receiveShadow = true;
  scene.add(floor);

  const groundGlow = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 64),
    new THREE.MeshBasicMaterial({ color: 0x9fc3d8, transparent: true, opacity: .055 })
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = -0.035;
  scene.add(groundGlow);

  const car = new THREE.Group();
  scene.add(car);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0x171b21, metalness: .82, roughness: .23, clearcoat: 1, clearcoatRoughness: .12
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x11151a, metalness: .72, roughness: .28 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x101b25, metalness: .28, roughness: .12, transmission: .12, transparent: true, opacity: .92, clearcoat: 1
  });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x090b0e, roughness: .88, metalness: .02 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xaab4bd, metalness: .9, roughness: .22 });
  const darkRimMat = new THREE.MeshStandardMaterial({ color: 0x252d35, metalness: .8, roughness: .3 });
  const lightMat = new THREE.MeshStandardMaterial({ color: 0xe8f8ff, emissive: 0xbcecff, emissiveIntensity: 2.4 });
  const redLightMat = new THREE.MeshStandardMaterial({ color: 0x8e101b, emissive: 0xff102b, emissiveIntensity: 1.8 });

  function extrudedShape(points, depth, material, bevel = .04) {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelSegments: 4, steps: 1,
      bevelSize: bevel, bevelThickness: bevel, curveSegments: 12
    });
    geometry.translate(0, 0, -depth / 2);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  // Sculpted lower body and a fastback glasshouse, built as real 3D meshes.
  const lowerBody = extrudedShape([
    [-2.48,.37],[-2.34,.57],[-1.72,.68],[-1.2,.73],[1.7,.68],[2.25,.56],[2.48,.4],[2.42,.29],[-2.35,.29]
  ], 1.48, paintMat, .075);
  car.add(lowerBody);

  const cabin = extrudedShape([
    [-1.42,.68],[-.88,1.25],[-.52,1.38],[.72,1.35],[1.42,.7],[1.18,.68],[-1.22,.68]
  ], 1.08, glassMat, .035);
  cabin.position.y = .015;
  car.add(cabin);

  // Roof cap and subtle body-colored pillars.
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.12,.055,.99), paintMat);
  roof.position.set(.08,1.365,0); roof.castShadow = true; car.add(roof);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x151c23, metalness: .55, roughness: .28 });
  function barBetween(a,b,r,material) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const dir = new THREE.Vector3().subVectors(end,start);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),10),material);
    mesh.position.copy(start).add(end).multiplyScalar(.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
    mesh.castShadow=true; car.add(mesh); return mesh;
  }
  [-.52,.52].forEach(z=>{
    barBetween([-.9,1.25,z],[ -1.4,.68,z],.035,pillarMat);
    barBetween([.72,1.34,z],[1.4,.69,z],.035,pillarMat);
  });

  // Hood, rear deck, lower sill and front/rear detailing.
  const hood = new THREE.Mesh(new THREE.BoxGeometry(.92,.035,1.3), paintMat);
  hood.position.set(1.78,.64,0); hood.rotation.z=-.045; hood.castShadow=true; car.add(hood);
  const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(.52,.04,1.31), paintMat);
  rearDeck.position.set(-1.95,.64,0); rearDeck.rotation.z=.035; rearDeck.castShadow=true; car.add(rearDeck);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(3.25,.12,1.53), trimMat);
  sill.position.set(-.05,.31,0); car.add(sill);
  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(.035,.12,.62), trimMat);
  frontGrille.position.set(2.48,.39,0); car.add(frontGrille);
  const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(.08,.12,.95), trimMat);
  rearDiffuser.position.set(-2.45,.34,0); car.add(rearDiffuser);

  // LED signatures on both corners.
  [-1,1].forEach(side=>{
    const head = new THREE.Mesh(new THREE.BoxGeometry(.035,.045,.43), lightMat);
    head.position.set(2.455,.53,side*.48); car.add(head);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(.035,.055,.48), redLightMat);
    tail.position.set(-2.455,.51,side*.47); car.add(tail);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(.22,.08,.12), paintMat);
    mirror.position.set(.65,.91,side*.72); mirror.rotation.z=.12; car.add(mirror);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(.2,.025,.018), trimMat);
    handle.position.set(-.12,.68,side*.752); car.add(handle);
  });

  // Panoramic roof panel is independently switchable.
  const roofGlass = new THREE.Mesh(
    new THREE.BoxGeometry(.85,.018,.82),
    new THREE.MeshPhysicalMaterial({ color:0x07121b, metalness:.25, roughness:.08, transparent:true, opacity:.96, clearcoat:1 })
  );
  roofGlass.position.set(.08,1.4,0); roofGlass.visible = false; car.add(roofGlass);

  // Four detailed wheel assemblies with interchangeable spoke styling.
  const wheels = [];
  function makeWheel(x,z) {
    const group = new THREE.Group();
    group.position.set(x,.405,z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(.405,.405,.25,48,1,false),rubberMat);
    tire.rotation.x=Math.PI/2; tire.castShadow=true; tire.receiveShadow=true; group.add(tire);
    const outer = new THREE.Mesh(new THREE.TorusGeometry(.32,.035,12,48),rimMat);
    outer.rotation.y=Math.PI/2; outer.position.z = z>0?.132:-.132; group.add(outer);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.095,.095,.27,32),darkRimMat);
    hub.rotation.x=Math.PI/2; group.add(hub);
    const spokes = new THREE.Group(); group.add(spokes);
    const spokeCount=10;
    for(let i=0;i<spokeCount;i++){
      const spoke=new THREE.Mesh(new THREE.BoxGeometry(.035,.48,.035),rimMat);
      spoke.position.y=.12; spoke.rotation.z=i*Math.PI*2/spokeCount;
      spokes.add(spoke);
    }
    const center = new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.285,32),rimMat);
    center.rotation.x=Math.PI/2; group.add(center);
    const badge = new THREE.Mesh(new THREE.CircleGeometry(.035,24),darkRimMat);
    badge.position.z=z>0?.15:-.15; group.add(badge);
    car.add(group); wheels.push({group,spokes,outer,center});
  }
  makeWheel(-1.55,.69); makeWheel(1.55,.69);
  makeWheel(-1.55,-.69); makeWheel(1.55,-.69);

  // Slim side character line and subtle underbody glow.
  [-.755,.755].forEach(z=>{
    const line = new THREE.Mesh(new THREE.BoxGeometry(2.6,.012,.012),new THREE.MeshBasicMaterial({color:0x83909b}));
    line.position.set(-.05,.57,z); car.add(line);
  });

  const wheelStyles = {
    "Aero 19-inch": { spoke: 10, color: 0xaab4bd, scale: 1 },
    "Sport 20-inch": { spoke: 7, color: 0xd0d7dc, scale: 1.04 },
    "Performance 21-inch": { spoke: 5, color: 0xc6ff00, scale: 1.08 }
  };
  let activeWheelStyle = "Aero 19-inch";

  function setWheelStyle(name) {
    if (!wheelStyles[name] || name===activeWheelStyle) return;
    activeWheelStyle=name;
    const style=wheelStyles[name];
    wheels.forEach(w=>{
      w.spokes.clear();
      for(let i=0;i<style.spoke;i++){
        const spoke=new THREE.Mesh(new THREE.BoxGeometry(.028,.49,.032),new THREE.MeshStandardMaterial({color:style.color,metalness:.85,roughness:.22}));
        spoke.position.y=.12;spoke.rotation.z=i*Math.PI*2/style.spoke;w.spokes.add(spoke);
      }
      w.outer.scale.setScalar(style.scale);
    });
  }

  const cameraPresets = {
    front: { position: new THREE.Vector3(6.6,2.35,0.15), target: new THREE.Vector3(.1,.65,0) },
    side: { position: new THREE.Vector3(.15,2.2,8.4), target: new THREE.Vector3(0,.68,0) },
    rear: { position: new THREE.Vector3(-6.4,2.5,-.15), target: new THREE.Vector3(-.1,.65,0) }
  };
  window.setVeloceView = (view) => {
    const preset=cameraPresets[view]; if(!preset)return;
    controls.autoRotate=false;
    camera.position.copy(preset.position);
    controls.target.copy(preset.target);
    controls.update();
  };

  window.updateVeloce3D = (state) => {
    paintMat.color.set(state.color || "#171b21");
    roofGlass.visible=!!state.roof;
    trimMat.color.set(state.trim ? "#050607" : "#11151a");
    setWheelStyle(state.wheel);
  };

  const resize = () => {
    const width=host.clientWidth, height=host.clientHeight;
    if(!width||!height)return;
    camera.aspect=width/height;camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
  };
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(host); resize();

  const clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene,camera);
  }
  animate();
  if(loading) loading.remove();
  window.updateVeloce3D({color:"#171b21",roof:false,trim:false,wheel:"Aero 19-inch"});
}
