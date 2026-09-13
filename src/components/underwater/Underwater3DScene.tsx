
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Camera, 
  ShieldAlert, 
  Radio, 
  ChevronRight,
  Eye,
  Waves
} from 'lucide-react';
import { AUVTelemetry, AnomalyItem, MissionScenario } from '../../types/survey';
import { formatConfidence } from '../../utils/formatters';

interface Underwater3DSceneProps {
  telemetry: AUVTelemetry;
  scenario: MissionScenario;
  activeAnomaly: AnomalyItem | null;
  onOpenDecisionModal: () => void;
}

export type CameraMode = 'CHASE' | 'ORBIT' | 'SONAR_CAM' | 'TOP_DOWN';

export const Underwater3DScene: React.FC<Underwater3DSceneProps> = ({
  telemetry,
  scenario,
  activeAnomaly,
  onOpenDecisionModal
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('CHASE');
  const [showWireframe, setShowWireframe] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const auvMeshRef = useRef<THREE.Group | null>(null);
  const sonarConeRef = useRef<THREE.Mesh | null>(null);
  const propsLeftRef = useRef<THREE.Mesh | null>(null);
  const propsRightRef = useRef<THREE.Mesh | null>(null);

  // Marine Animals
  const seaTurtleRef = useRef<THREE.Group | null>(null);
  const dolphinRef = useRef<THREE.Group | null>(null);
  const mantaRayRef = useRef<THREE.Group | null>(null);
  const sharkRef = useRef<THREE.Group | null>(null);
  const dugongRef = useRef<THREE.Group | null>(null);
  const ghostNetMeshRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 850;
    const height = container.clientHeight || 580;

    // 1. Scene setup with authentic deep ocean blue fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0284c7); // Vivid deep ocean blue
    scene.fog = new THREE.FogExp2(0x0369a1, 0.024);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 300);
    camera.position.set(0, 3.8, 11);
    cameraRef.current = camera;

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Underwater Lighting & Sunlight Caustic Shimmer
    const ambientLight = new THREE.AmbientLight(0xbae6fd, 1.1);
    scene.add(ambientLight);

    const sunBeamLight = new THREE.DirectionalLight(0xffffff, 2.5);
    sunBeamLight.position.set(12, 35, 12);
    sunBeamLight.castShadow = true;
    scene.add(sunBeamLight);

    // 5. Procedural Seabed Bathymetry Terrain
    const terrainWidth = 150;
    const terrainDepth = 150;
    const terrainGeo = new THREE.PlaneGeometry(terrainWidth, terrainDepth, 90, 90);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = Math.sin(vx * 0.07) * Math.cos(vz * 0.07) * 1.8 + Math.sin(vx * 0.25) * 0.28;
      posAttr.setY(i, vy - 3.4);
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x075985,
      roughness: 0.85,
      metalness: 0.08,
      wireframe: showWireframe,
      flatShading: true
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // 6. Detailed 3D AUV Submersible
    const auvGroup = new THREE.Group();
    auvMeshRef.current = auvGroup;

    // Fuselage
    const bodyGeo = new THREE.CylinderGeometry(0.55, 0.55, 3.2, 24);
    bodyGeo.rotateZ(Math.PI / 2);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, // Survey Yellow
      roughness: 0.3,
      metalness: 0.5
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    auvGroup.add(bodyMesh);

    // Sensor Nose Dome
    const noseGeo = new THREE.SphereGeometry(0.55, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    noseGeo.rotateZ(-Math.PI / 2);
    noseGeo.translate(1.6, 0, 0);
    const noseMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.1,
      metalness: 0.8
    });
    const noseMesh = new THREE.Mesh(noseGeo, noseMat);
    auvGroup.add(noseMesh);

    // Dual Thrusters
    const thrusterGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.8, 16);
    thrusterGeo.rotateZ(Math.PI / 2);
    const thrusterMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 });

    const thrusterLeft = new THREE.Mesh(thrusterGeo, thrusterMat);
    thrusterLeft.position.set(-1.4, 0.2, 0.65);
    auvGroup.add(thrusterLeft);

    const thrusterRight = new THREE.Mesh(thrusterGeo, thrusterMat);
    thrusterRight.position.set(-1.4, 0.2, -0.65);
    auvGroup.add(thrusterRight);

    // Propellers
    const propGeo = new THREE.BoxGeometry(0.04, 0.38, 0.08);
    const propMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
    const propLeft = new THREE.Mesh(propGeo, propMat);
    propLeft.position.set(-1.85, 0.2, 0.65);
    auvGroup.add(propLeft);
    propsLeftRef.current = propLeft;

    const propRight = new THREE.Mesh(propGeo, propMat);
    propRight.position.set(-1.85, 0.2, -0.65);
    auvGroup.add(propRight);
    propsRightRef.current = propRight;

    // Searchlights
    const spotLight = new THREE.SpotLight(0xffffff, 4.5, 36, Math.PI / 6, 0.45);
    spotLight.position.set(1.6, -0.1, 0);
    spotLight.target.position.set(16, -3, 0);
    auvGroup.add(spotLight);
    auvGroup.add(spotLight.target);

    // 7. Active Sweeping Sonar Conical Beam
    const sonarConeGeo = new THREE.ConeGeometry(5.8, 13, 32, 1, true);
    sonarConeGeo.rotateZ(-Math.PI / 2);
    sonarConeGeo.translate(6.5, -1.8, 0);
    const sonarConeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide
    });
    const sonarCone = new THREE.Mesh(sonarConeGeo, sonarConeMat);
    auvGroup.add(sonarCone);
    sonarConeRef.current = sonarCone;

    scene.add(auvGroup);

    // 8. 3D Tangled Ghost Net Model
    const ghostNetGroup = new THREE.Group();
    ghostNetMeshRef.current = ghostNetGroup;

    const netGeo = new THREE.DodecahedronGeometry(1.8, 2);
    const netMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.9,
      wireframe: true
    });
    const netCore = new THREE.Mesh(netGeo, netMat);
    ghostNetGroup.add(netCore);

    // Orange buoys
    for (let b = 0; b < 5; b++) {
      const buoyGeo = new THREE.SphereGeometry(0.25, 12, 12);
      const buoyMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.3 });
      const buoy = new THREE.Mesh(buoyGeo, buoyMat);
      buoy.position.set(
        (Math.random() - 0.5) * 2.2,
        0.8 + Math.random() * 0.8,
        (Math.random() - 0.5) * 2.2
      );
      ghostNetGroup.add(buoy);
    }

    // Steel snag pipe anchor
    const pipeGeo = new THREE.CylinderGeometry(0.35, 0.35, 6, 16);
    pipeGeo.rotateZ(Math.PI / 3);
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7 });
    const pipeMesh = new THREE.Mesh(pipeGeo, pipeMat);
    pipeMesh.position.set(0, -0.6, 0);
    ghostNetGroup.add(pipeMesh);

    // Scientific Bounding Frame
    const boxGeo = new THREE.BoxGeometry(4.4, 3.4, 4.4);
    const boxEdges = new THREE.EdgesGeometry(boxGeo);
    const boxLineMat = new THREE.LineBasicMaterial({ color: 0xef4444, linewidth: 2 });
    const hazardBox = new THREE.LineSegments(boxEdges, boxLineMat);
    ghostNetGroup.add(hazardBox);

    ghostNetGroup.position.set(16, -2.4, 0);
    scene.add(ghostNetGroup);

    // 9. LARGE RECOGNIZABLE MARINE ANIMALS
    // Animal 1: Sea Turtle (Chelonia mydas)
    const turtleGroup = new THREE.Group();
    seaTurtleRef.current = turtleGroup;

    const shellGeo = new THREE.SphereGeometry(1.1, 16, 16);
    shellGeo.scale(1.2, 0.45, 0.9);
    const shellMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    turtleGroup.add(shell);

    // Head
    const tHeadGeo = new THREE.SphereGeometry(0.35, 12, 12);
    tHeadGeo.scale(1.2, 0.8, 0.8);
    const tHeadMat = new THREE.MeshStandardMaterial({ color: 0x15803d });
    const tHead = new THREE.Mesh(tHeadGeo, tHeadMat);
    tHead.position.set(1.4, 0.05, 0);
    turtleGroup.add(tHead);

    // Flippers
    const flipperGeo = new THREE.BoxGeometry(0.8, 0.08, 0.45);
    const flipperMat = new THREE.MeshStandardMaterial({ color: 0x14532d });
    const fLeft = new THREE.Mesh(flipperGeo, flipperMat);
    fLeft.position.set(0.6, -0.1, 0.8);
    fLeft.rotateY(0.4);
    turtleGroup.add(fLeft);

    const fRight = new THREE.Mesh(flipperGeo, flipperMat);
    fRight.position.set(0.6, -0.1, -0.8);
    fRight.rotateY(-0.4);
    turtleGroup.add(fRight);

    turtleGroup.position.set(9, 1.8, 5);
    scene.add(turtleGroup);

    // Animal 2: Dolphin (Tursiops truncatus)
    const dolGroup = new THREE.Group();
    dolphinRef.current = dolGroup;
    const dolBodyGeo = new THREE.CylinderGeometry(0.2, 0.55, 3.4, 16);
    dolBodyGeo.rotateZ(Math.PI / 2);
    const dolMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.3 });
    const dolBody = new THREE.Mesh(dolBodyGeo, dolMat);
    dolGroup.add(dolBody);

    // Dorsal Fin
    const dFinGeo = new THREE.ConeGeometry(0.4, 0.7, 4);
    dFinGeo.rotateZ(-0.4);
    const dFin = new THREE.Mesh(dFinGeo, dolMat);
    dFin.position.set(-0.2, 0.7, 0);
    dolGroup.add(dFin);

    dolGroup.position.set(20, 4.5, -6);
    scene.add(dolGroup);

    // Animal 3: Giant Manta Ray (Mobula birostris)
    const mantaGroup = new THREE.Group();
    mantaRayRef.current = mantaGroup;
    const mantaBodyGeo = new THREE.ConeGeometry(2.4, 0.3, 5);
    mantaBodyGeo.rotateZ(Math.PI / 2);
    const mantaMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const mantaMesh = new THREE.Mesh(mantaBodyGeo, mantaMat);
    mantaGroup.add(mantaMesh);
    mantaGroup.position.set(24, 3.2, -10);
    scene.add(mantaGroup);

    // Animal 4: Reef Shark (Carcharhinus perezi)
    const sharkGroup = new THREE.Group();
    sharkRef.current = sharkGroup;
    const sharkBodyGeo = new THREE.CylinderGeometry(0.15, 0.45, 3.2, 16);
    sharkBodyGeo.rotateZ(Math.PI / 2);
    const sharkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4 });
    const sharkBody = new THREE.Mesh(sharkBodyGeo, sharkMat);
    sharkGroup.add(sharkBody);

    const sFinGeo = new THREE.ConeGeometry(0.35, 0.8, 4);
    sFinGeo.rotateZ(-0.3);
    const sFin = new THREE.Mesh(sFinGeo, sharkMat);
    sFin.position.set(0.1, 0.65, 0);
    sharkGroup.add(sFin);

    sharkGroup.position.set(14, 0.5, -8);
    scene.add(sharkGroup);

    // Animal 5: Dugong
    const dugongGroup = new THREE.Group();
    dugongRef.current = dugongGroup;
    const dugBodyGeo = new THREE.SphereGeometry(0.75, 16, 16);
    dugBodyGeo.scale(2.2, 1.1, 1.1);
    const dugMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.7 });
    const dugBody = new THREE.Mesh(dugBodyGeo, dugMat);
    dugongGroup.add(dugBody);
    dugongGroup.position.set(18, -1.8, 7);
    scene.add(dugongGroup);

    // 10. Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Thrusters
      if (propsLeftRef.current) propsLeftRef.current.rotation.x += 0.35;
      if (propsRightRef.current) propsRightRef.current.rotation.x -= 0.35;

      // Buoyancy movement
      if (auvMeshRef.current) {
        auvMeshRef.current.position.y = Math.sin(elapsed * 1.4) * 0.14;
      }

      // Sonar beam pulse
      if (sonarConeRef.current) {
        const pulse = 0.22 + Math.sin(elapsed * 4) * 0.08;
        (sonarConeRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;
      }

      // Swim Turtle
      if (seaTurtleRef.current) {
        seaTurtleRef.current.position.x = 9 + Math.sin(elapsed * 0.4) * 4;
        seaTurtleRef.current.position.y = 1.8 + Math.sin(elapsed * 0.8) * 0.3;
        seaTurtleRef.current.rotation.y = Math.sin(elapsed * 0.4) * 0.2;
      }

      // Swim Dolphin
      if (dolphinRef.current) {
        dolphinRef.current.position.x = 20 - (elapsed * 3.5) % 50;
        dolphinRef.current.position.y = 4.5 + Math.sin(elapsed * 1.8) * 0.7;
        dolphinRef.current.rotation.z = Math.sin(elapsed * 1.8) * 0.15;
      }

      // Swim Manta Ray
      if (mantaRayRef.current) {
        mantaRayRef.current.position.x = 24 - (elapsed * 2) % 55;
        mantaRayRef.current.position.y = 3.2 + Math.sin(elapsed * 0.6) * 0.5;
      }

      // Swim Shark
      if (sharkRef.current) {
        sharkRef.current.position.x = 14 + Math.sin(elapsed * 0.5) * 5;
        sharkRef.current.position.z = -8 + Math.cos(elapsed * 0.5) * 2;
        sharkRef.current.rotation.y = -elapsed * 0.5;
      }

      // Swim Dugong
      if (dugongRef.current) {
        dugongRef.current.position.x = 18 + Math.sin(elapsed * 0.3) * 3;
      }

      // Camera view modes
      if (cameraRef.current && auvMeshRef.current) {
        const auvPos = auvMeshRef.current.position;
        if (cameraMode === 'CHASE') {
          cameraRef.current.position.set(auvPos.x - 7, auvPos.y + 3.2, auvPos.z + 5.5);
          cameraRef.current.lookAt(auvPos.x + 8, auvPos.y - 1, auvPos.z);
        } else if (cameraMode === 'SONAR_CAM') {
          cameraRef.current.position.set(auvPos.x + 1.8, auvPos.y, auvPos.z);
          cameraRef.current.lookAt(auvPos.x + 15, auvPos.y - 2, auvPos.z);
        } else if (cameraMode === 'TOP_DOWN') {
          cameraRef.current.position.set(auvPos.x + 4, auvPos.y + 14, auvPos.z);
          cameraRef.current.lookAt(auvPos.x + 4, auvPos.y, auvPos.z);
        } else {
          // Free Orbit
          cameraRef.current.position.set(
            Math.sin(elapsed * 0.2) * 12,
            4 + Math.sin(elapsed * 0.3) * 2,
            Math.cos(elapsed * 0.2) * 12
          );
          cameraRef.current.lookAt(auvPos.x, auvPos.y, auvPos.z);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [cameraMode, showWireframe]);

  return (
    <div className="white-panel relative w-full h-[620px] overflow-hidden flex flex-col shadow-sm">
      {/* Panel Header */}
      <div className="white-panel-header">
        <div className="flex items-center gap-2">
          <Waves className="w-4 h-4 text-sky-600" />
          <span>AUV Operating Environment Telemetry (Real-Time 3D)</span>
        </div>

        <div className="flex items-center gap-1.5">
          {(['CHASE', 'SONAR_CAM', 'TOP_DOWN', 'ORBIT'] as CameraMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setCameraMode(mode)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold transition-all shadow-sm ${
                cameraMode === mode
                  ? 'bg-sky-600 text-white'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {mode.replace('_', ' ')}
            </button>
          ))}

          <button
            onClick={() => setShowWireframe(!showWireframe)}
            className={`px-2 py-1 rounded text-[11px] font-mono font-bold border transition-colors shadow-sm ${
              showWireframe ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            Bathymetry Grid
          </button>
        </div>
      </div>

      {/* 3D Canvas Mount */}
      <div className="flex-1 relative">
        <div ref={mountRef} className="w-full h-full" />

        {/* Anomaly Target Callout (Docked Top-Right) */}
        {activeAnomaly && (
          <div className="absolute top-4 right-4 z-10 bg-white/95 border border-rose-300 p-4 rounded-xl max-w-xs text-xs font-mono shadow-xl">
            <div className="flex items-center gap-1.5 text-rose-600 font-bold mb-1">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>SPATIAL ACOUSTIC TARGET</span>
            </div>
            <div className="text-sm font-black text-slate-900 mb-1">
              {activeAnomaly.label}
            </div>
            <p className="text-[11px] text-slate-600 mb-2 font-sans">
              {activeAnomaly.description}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px] mb-3">
              <div>
                <span className="text-slate-500 block">CONFIDENCE</span>
                <strong className="text-emerald-700 font-bold">{formatConfidence(activeAnomaly.confidence)}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">DIVER SAFETY</span>
                <strong className="text-rose-600 font-bold">{activeAnomaly.diverSafety.safetyStatus}</strong>
              </div>
            </div>
            <button
              onClick={onOpenDecisionModal}
              className="w-full py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase shadow-sm transition-colors"
            >
              Operator Protocol Action
            </button>
          </div>
        )}

        {/* Bottom Telemetry Bar */}
        <div className="absolute bottom-4 left-4 right-4 z-10 bg-white/95 border border-slate-200 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-700 shadow-md">
          <div className="flex items-center gap-3">
            <span className="text-sky-700 font-black">
              Active Sonar Swath: 12m Conical Beam
            </span>
            <span className="text-slate-300">|</span>
            <span>Vehicle Depth: <strong className="text-slate-900">{telemetry.depth} m</strong></span>
            <span className="text-slate-300">|</span>
            <span>Altitude: <strong className="text-slate-900">{telemetry.altitude} m</strong></span>
          </div>

          <div className="flex items-center gap-3 text-[11px]">
            <span>Water Temp: <strong className="text-sky-700">{telemetry.waterTempCelsius}°C</strong></span>
            <span>Turbidity: <strong className="text-sky-700">{telemetry.turbidityNtu} NTU</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};
