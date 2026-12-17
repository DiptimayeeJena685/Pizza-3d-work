"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { CHEESE_OPTIONS, SAUCE_OPTIONS } from "../../utils/billing";

const sizeScale = { small: 0.82, medium: 1, large: 1.18, "extra-large": 1.35 };

const seededRandom = (seed) => {
  let value = 0;
  for (let index = 0; index < seed.length; index += 1) value = (value * 31 + seed.charCodeAt(index)) % 100000;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
};

function toppingPositions(id, coverage, radius) {
  const random = seededRandom(`${id}-${coverage}`);
  return Array.from({ length: id === "basil" || id === "extra-cheese" ? 7 : 8 }, (_, index) => {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * radius;
    let x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    if (coverage === "left") x = -Math.abs(x);
    if (coverage === "right") x = Math.abs(x);
    return [x, z, index];
  });
}

function CameraRig({ view, zoom, resetToken, controlsRef }) {
  const { camera } = useThree();
  useEffect(() => {
    const distance = 7.8 - zoom * 0.7;
    if (view === "top") camera.position.set(0, distance, 0.1);
    else camera.position.set(distance * 0.74, distance * 0.7, distance * 0.78);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [camera, controlsRef, resetToken, view, zoom]);
  return null;
}

function ToppingPiece({ id, position, index }) {
  const dropRef = useRef(null);
  const started = useRef(false);
  useFrame((_, delta) => {
    if (!dropRef.current) return;
    if (!started.current) {
      dropRef.current.position.y = 0.58;
      started.current = true;
    }
    dropRef.current.position.y = THREE.MathUtils.damp(dropRef.current.position.y, 0, 5.5, delta);
  });

  const tilt = (index % 3 - 1) * 0.16;
  const color = {
    tomato: "#e86645",
    mushroom: "#b98b67",
    onion: "#c89ab8",
    capsicum: "#6ca64d",
    corn: "#f4c944",
    "black-olives": "#2a2221",
    paneer: "#f5e4b4",
    jalapeno: "#3f9a50",
    basil: "#2e7848",
    pepperoni: "#b93e32",
    chicken: "#bc6d45",
    "bbq-chicken": "#713b2c",
    sausage: "#934534",
    "extra-cheese": "#ffe08a",
  }[id] || "#eab45b";

  if (id === "mushroom") {
    return <group ref={dropRef} position={position} rotation={[0, 0, tilt]} scale={0.9}>
      <mesh position={[0, 0.07, 0]} castShadow><sphereGeometry args={[0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={color} roughness={0.84} /></mesh>
      <mesh position={[0, -0.015, 0]} castShadow><cylinderGeometry args={[0.055, 0.07, 0.12, 10]} /><meshStandardMaterial color="#e4c59a" roughness={0.8} /></mesh>
    </group>;
  }
  if (id === "black-olives" || id === "jalapeno" || id === "onion") {
    return <mesh ref={dropRef} position={position} rotation={[Math.PI / 2, 0, tilt]} castShadow>
      <torusGeometry args={[id === "onion" ? 0.1 : 0.09, id === "onion" ? 0.026 : 0.035, 8, 18]} />
      <meshStandardMaterial color={color} roughness={0.7} metalness={id === "black-olives" ? 0.05 : 0} />
    </mesh>;
  }
  if (id === "basil") {
    return <mesh ref={dropRef} position={position} rotation={[0, tilt + index, 0]} scale={[0.22, 0.035, 0.12]} castShadow>
      <sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color={color} roughness={0.72} />
    </mesh>;
  }
  if (id === "corn") {
    return <mesh ref={dropRef} position={position} scale={0.75} castShadow>
      <sphereGeometry args={[0.09, 12, 10]} /><meshStandardMaterial color={color} roughness={0.64} />
    </mesh>;
  }
  if (id === "paneer") {
    return <mesh ref={dropRef} position={position} rotation={[tilt, tilt * 0.5, index]} scale={0.7} castShadow>
      <boxGeometry args={[0.22, 0.2, 0.13]} /><meshStandardMaterial color={color} roughness={0.78} />
    </mesh>;
  }
  if (id === "capsicum" || id === "tomato") {
    return <mesh ref={dropRef} position={position} rotation={[0.08, tilt, index]} scale={[0.18, 0.055, 0.1]} castShadow>
      <sphereGeometry args={[1, 16, 8]} /><meshStandardMaterial color={color} roughness={0.66} />
    </mesh>;
  }
  return <mesh ref={dropRef} position={position} rotation={[0, 0, tilt]} castShadow>
    <cylinderGeometry args={[id === "extra-cheese" ? 0.14 : 0.16, id === "extra-cheese" ? 0.14 : 0.16, id === "extra-cheese" ? 0.035 : 0.045, 24]} />
    <meshStandardMaterial color={color} roughness={0.62} />
  </mesh>;
}

function ToppingLayer({ id, coverage, radius, z }) {
  const pieces = useMemo(() => toppingPositions(id, coverage, radius), [coverage, id, radius]);
  return <group position={[0, z, 0]}>
    {pieces.map(([x, zPosition, index]) => <ToppingPiece key={`${id}-${index}`} id={id} index={index} position={[x, 0, zPosition]} />)}
  </group>;
}

function Pizza({ config, layersExpanded }) {
  const scale = sizeScale[config.size] || 1;
  const radius = 2.2 * scale;
  const layerGap = layersExpanded ? 0.16 : 0;
  const sauceColor = SAUCE_OPTIONS.find((item) => item.id === config.sauce)?.color || "#d94f36";
  const cheeseColor = CHEESE_OPTIONS.find((item) => item.id === config.cheese)?.color || "#ffe7a1";
  return <group>
    <mesh position={[0, 0, 0]} receiveShadow castShadow>
      <cylinderGeometry args={[radius * 0.98, radius * 1.01, 0.28, 64]} />
      <meshStandardMaterial color="#d69a59" roughness={0.91} />
    </mesh>
    <mesh position={[0, 0.18 + layerGap, 0]} receiveShadow castShadow>
      <cylinderGeometry args={[radius * 0.89, radius * 0.91, 0.045, 64]} />
      <meshStandardMaterial color={sauceColor} roughness={0.74} />
    </mesh>
    <mesh position={[0, 0.22 + layerGap * 1.45, 0]} receiveShadow>
      <cylinderGeometry args={[radius * 0.87, radius * 0.88, 0.075, 64]} />
      <meshStandardMaterial color={cheeseColor} roughness={0.52} />
    </mesh>
    <mesh position={[0, 0.22 + layerGap * 1.45, 0]} rotation={[Math.PI / 2, 0, Math.PI / 4]}>
      <torusGeometry args={[radius * 0.88, 0.075, 8, 64]} />
      <meshStandardMaterial color={cheeseColor} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.26 + layerGap * 2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <torusGeometry args={[radius * 0.91, config.crust === "thin" ? 0.13 : 0.19, 16, 64]} />
      <meshStandardMaterial color={config.crust === "cheese-burst" ? "#f4bf52" : "#c77b3d"} roughness={0.76} />
    </mesh>
    {Object.entries(config.toppings || {}).map(([id, coverage]) => <ToppingLayer key={`${id}-${coverage}`} id={id} coverage={coverage} radius={radius * 0.74} z={0.31 + layerGap * 2.2} />)}
  </group>;
}

function SceneContents({ config, autoRotate, view, zoom, resetToken, layersExpanded }) {
  const controlsRef = useRef(null);
  return <>
    <CameraRig view={view} zoom={zoom} resetToken={resetToken} controlsRef={controlsRef} />
    <ambientLight intensity={1.35} />
    <directionalLight castShadow position={[4, 5, 7]} intensity={3.2} color="#fff1d5" shadow-mapSize={[1024, 1024]} />
    <directionalLight position={[-4, 1, 4]} intensity={1.3} color="#ff875b" />
    <pointLight position={[0, -2, 3]} intensity={0.8} color="#ffd47e" />
    <group rotation={[0, 0, 0]}>
      <Pizza config={config} layersExpanded={layersExpanded} />
    </group>
    <mesh position={[0, -0.27, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[3.25, 64]} />
      <meshStandardMaterial color="#26211d" roughness={0.9} metalness={0.05} />
    </mesh>
    <ContactShadows position={[0, -0.24, 0]} opacity={0.52} scale={6.5} blur={2.3} far={4.4} />
    <OrbitControls ref={controlsRef} makeDefault enablePan={false} minDistance={4.4} maxDistance={10} autoRotate={autoRotate} autoRotateSpeed={0.8} enableDamping dampingFactor={0.08} />
  </>;
}

export default function PizzaScene(props) {
  return <Canvas className="pizza-canvas" shadows dpr={[1, 1.7]} gl={{ antialias: true, alpha: true }} camera={{ position: [5.4, 5.2, 5.8], fov: 35 }}>
    <SceneContents {...props} />
  </Canvas>;
}
