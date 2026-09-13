
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  RotateCw, 
  Compass, 
  Waves, 
  ChevronRight,
  Globe,
  Radio,
  MapPin,
  Eye
} from 'lucide-react';
import { AUVTelemetry, MissionScenario, AnomalyItem } from '../../types/survey';
import { formatCoordinatesDMS, formatConfidence } from '../../utils/formatters';

interface Globe3DViewProps {
  telemetry: AUVTelemetry;
  scenario: MissionScenario;
  detectedAnomalies: AnomalyItem[];
  onEnterUnderwater: () => void;
  onEnterSurveyHUD: () => void;
}

export const Globe3DView: React.FC<Globe3DViewProps> = ({
  telemetry,
  scenario,
  detectedAnomalies,
  onEnterUnderwater,
  onEnterSurveyHUD
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const auvMarkerRef = useRef<THREE.Mesh | null>(null);
  const pingRingRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 850;
    const height = container.clientHeight || 580;

    // 1. Scene setup (Crisp light/white surrounding atmosphere)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f9ff); // Light airy sky blue
    sceneRef.current = scene;

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 0, 16.5);
    cameraRef.current = camera;

    // 3. Renderer with antialiasing
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Natural Lighting (Sunlight + Soft Sky Fill)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.2);
    sunLight.position.set(16, 12, 18);
    scene.add(sunLight);

    const oceanFillLight = new THREE.DirectionalLight(0x7dd3fc, 1.1);
    oceanFillLight.position.set(-16, -8, -12);
    scene.add(oceanFillLight);

    // 5. Globe Group
    const globeGroup = new THREE.Group();
    globeGroupRef.current = globeGroup;
    scene.add(globeGroup);

    const globeRadius = 5.8;
    const globeGeo = new THREE.SphereGeometry(globeRadius, 64, 64);

    // Realistic Geographic Earth Canvas (Blue Oceans, Green/Brown Continents, White Cloud Swirls)
    const earthCanvas = document.createElement('canvas');
    earthCanvas.width = 2048;
    earthCanvas.height = 1024;
    const ctx = earthCanvas.getContext('2d')!;

    // Vibrant Natural Blue Oceans
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, 1024);
    oceanGrad.addColorStop(0, '#0284c7');
    oceanGrad.addColorStop(0.25, '#0ea5e9');
    oceanGrad.addColorStop(0.5, '#38bdf8');
    oceanGrad.addColorStop(0.75, '#0ea5e9');
    oceanGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, 2048, 1024);

    // Latitude & Longitude Graticule Mesh Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1;
    for (let lat = 0; lat <= 1024; lat += 64) {
      ctx.beginPath();
      ctx.moveTo(0, lat);
      ctx.lineTo(2048, lat);
      ctx.stroke();
    }
    for (let lon = 0; lon <= 2048; lon += 64) {
      ctx.beginPath();
      ctx.moveTo(lon, 0);
      ctx.lineTo(lon, 1024);
      ctx.stroke();
    }

    // Realistic Continents (Natural Green & Earth Brown)
    ctx.fillStyle = '#15803d'; // Lush green landmass
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2.5;

    // Eurasia / Europe / Asia
    ctx.beginPath();
    ctx.ellipse(1180, 410, 340, 210, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Africa
    ctx.beginPath();
    ctx.ellipse(1090, 620, 170, 220, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // North America
    ctx.beginPath();
    ctx.ellipse(480, 360, 260, 190, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // South America
    ctx.beginPath();
    ctx.ellipse(640, 660, 150, 230, 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Australia
    ctx.beginPath();
    ctx.ellipse(1620, 720, 160, 140, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cloud swirls
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(800, 300, 120, 0, Math.PI * 2);
    ctx.arc(1300, 650, 140, 0, Math.PI * 2);
    ctx.fill();

    const earthTexture = new THREE.CanvasTexture(earthCanvas);
    const globeMat = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.35,
      metalness: 0.1,
      emissive: new THREE.Color(0x0284c7),
      emissiveIntensity: 0.15
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(globeMesh);

    // Subtle atmospheric aura
    const atmosGeo = new THREE.SphereGeometry(globeRadius * 1.025, 48, 48);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      side: THREE.BackSide
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    globeGroup.add(atmosMesh);

    // Lat/Lon to Vector3 conversion
    const latLonToVector3 = (lat: number, lon: number, radius: number): THREE.Vector3 => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      return new THREE.Vector3(
        -radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
      );
    };

    // 6. 3D Survey Track Spline
    const curvePoints = scenario.waypoints.map(wp => latLonToVector3(wp.lat, wp.lon, globeRadius * 1.008));
    if (curvePoints.length > 1) {
      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.045, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.95
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      globeGroup.add(tubeMesh);
    }

    // 7. Waypoint Pins
    scenario.waypoints.forEach((wp) => {
      const pos = latLonToVector3(wp.lat, wp.lon, globeRadius * 1.012);
      const isAnomaly = !!wp.anomaly;

      const pinGeo = new THREE.SphereGeometry(isAnomaly ? 0.13 : 0.07, 16, 16);
      const pinMat = new THREE.MeshBasicMaterial({
        color: isAnomaly ? 0xef4444 : 0x10b981
      });
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.copy(pos);
      globeGroup.add(pinMesh);
    });

    // 8. Active AUV Vessel Marker & Radar Waves
    const auvGeo = new THREE.ConeGeometry(0.13, 0.38, 16);
    auvGeo.rotateX(Math.PI / 2);
    const auvMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const auvMarker = new THREE.Mesh(auvGeo, auvMat);
    globeGroup.add(auvMarker);
    auvMarkerRef.current = auvMarker;

    const ringGeo = new THREE.RingGeometry(0.1, 0.32, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    const pingRing = new THREE.Mesh(ringGeo, ringMat);
    globeGroup.add(pingRing);
    pingRingRef.current = pingRing;

    // Center Globe on current region
    globeGroup.rotation.y = -scenario.centerLon * (Math.PI / 180) - Math.PI / 2;
    globeGroup.rotation.x = scenario.centerLat * (Math.PI / 180) * 0.5;

    // Mouse drag interaction
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;

      globeGroup.rotation.y += dx * 0.005;
      globeGroup.rotation.x += dy * 0.005;
      globeGroup.rotation.x = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, globeGroup.rotation.x));

      prevMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => { isDragging = false; };

    const domElement = renderer.domElement;
    domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (autoRotate && !isDragging) {
        globeGroup.rotation.y += 0.001;
      }

      // Update AUV position
      const currentPos = latLonToVector3(telemetry.lat, telemetry.lon, globeRadius * 1.015);
      if (auvMarkerRef.current) {
        auvMarkerRef.current.position.copy(currentPos);
        auvMarkerRef.current.lookAt(0, 0, 0);
      }

      // Update radar wave
      if (pingRingRef.current) {
        pingRingRef.current.position.copy(currentPos);
        pingRingRef.current.lookAt(0, 0, 0);
        const scale = 1 + (elapsed * 2.2) % 2.6;
        pingRingRef.current.scale.set(scale, scale, scale);
        (pingRingRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - (scale - 1) / 2.6);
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
      domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [scenario]);

  return (
    <div className="white-panel relative w-full h-[620px] overflow-hidden flex flex-col shadow-sm">
      {/* Panel Header */}
      <div className="white-panel-header">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-sky-600" />
          <span>Global Oceanographic Bathymetry (WGS 84 Reference)</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span>Sector: <strong className="text-slate-900">{scenario.regionName}</strong></span>
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold border transition-colors shadow-sm ${
              autoRotate ? 'bg-sky-50 text-sky-700 border-sky-200' : 'bg-white text-slate-500 border-slate-200'
            }`}
          >
            Auto-Orbit: {autoRotate ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* 3D Canvas Mount */}
      <div className="flex-1 relative cursor-grab active:cursor-grabbing">
        <div ref={mountRef} className="w-full h-full" />

        {/* Docked Mission Coordinates Box (Top-Left) */}
        <div className="absolute top-4 left-4 z-10 bg-white/95 border border-slate-200 p-4 rounded-xl max-w-xs text-xs font-mono shadow-md">
          <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Active Survey Geolocation</div>
          <div className="text-sm font-black text-slate-900 mb-2">
            {formatCoordinatesDMS(telemetry.lat, telemetry.lon)}
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-100 text-[11px]">
            <div>
              <span className="text-slate-500 block">DEPTH</span>
              <strong className="text-slate-800">{telemetry.depth} m</strong>
            </div>
            <div>
              <span className="text-slate-500 block">SPEED</span>
              <strong className="text-slate-800">{telemetry.speedKnots} kn</strong>
            </div>
            <div>
              <span className="text-slate-500 block">SWATH</span>
              <strong className="text-sky-700">{telemetry.areaCoveredKm2} km²</strong>
            </div>
          </div>
        </div>

        {/* Bottom Center Dive Button */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3">
          <button
            onClick={onEnterUnderwater}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold font-mono text-xs tracking-wider uppercase shadow-md transition-all hover:scale-105"
          >
            <span>DIVE INTO 3D UNDERWATER ENVIRONMENT</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={onEnterSurveyHUD}
            className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-mono text-xs font-bold shadow-sm"
          >
            <Radio className="w-3.5 h-3.5 text-sky-600" />
            <span>Live Sonar Feed</span>
          </button>
        </div>
      </div>
    </div>
  );
};
