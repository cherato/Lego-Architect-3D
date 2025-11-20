import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Canvas, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import Brick3D from './Brick3D';
import { PlacedBrick, BrickType } from '../types';
import { AVAILABLE_BRICKS } from '../constants';

// Workaround for missing Three.js JSX type definitions
const Color: any = 'color';
const AmbientLight: any = 'ambientLight';
const DirectionalLight: any = 'directionalLight';
const Group: any = 'group';
const Mesh: any = 'mesh';
const PlaneGeometry: any = 'planeGeometry';
const MeshBasicMaterial: any = 'meshBasicMaterial';

interface LegoSceneProps {
  bricks: PlacedBrick[];
  selectedBrickId: string;
  selectedColor: string;
  onPlaceBrick: (brick: PlacedBrick) => void;
  onRemoveBrick: (brickId: string) => void;
}

interface Dimensions {
  width: number;
  depth: number;
  height: number;
}

const LegoScene: React.FC<LegoSceneProps> = ({ 
  bricks, 
  selectedBrickId, 
  selectedColor, 
  onPlaceBrick,
  onRemoveBrick 
}) => {
  const [hoverPos, setHoverPos] = useState<[number, number, number] | null>(null);
  const [rotation, setRotation] = useState(0);
  const [heightLevelOffset, setHeightLevelOffset] = useState(0);
  const [isColliding, setIsColliding] = useState(false);
  
  const controlsRef = useRef<any>(null);

  // --- Helper: Get Brick Dimensions based on Rotation ---
  const getBrickDims = (typeId: string, rot: number): Dimensions => {
    const def = AVAILABLE_BRICKS.find(b => b.id === typeId);
    if (!def) return { width: 1, depth: 1, height: 1 };
    
    const isRotated = Math.abs(rot) > 0.1;
    return {
      width: isRotated ? def.depth : def.width,
      depth: isRotated ? def.width : def.depth,
      height: def.height
    };
  };

  // --- Collision Detection ---
  const checkCollision = (pos: [number, number, number], currentTypeId: string, currentRot: number): boolean => {
    const ghostDims = getBrickDims(currentTypeId, currentRot);
    const ghostBox = new THREE.Box3();
    
    // Shrink slightly to allow touching faces
    const tolerance = 0.02; 

    ghostBox.setFromCenterAndSize(
      new THREE.Vector3(...pos).add(new THREE.Vector3(0, ghostDims.height / 2, 0)), 
      new THREE.Vector3(ghostDims.width - tolerance, ghostDims.height - tolerance, ghostDims.depth - tolerance)
    );

    for (const brick of bricks) {
      const bDims = getBrickDims(brick.typeId, brick.rotation);
      const bBox = new THREE.Box3();
      bBox.setFromCenterAndSize(
        new THREE.Vector3(...brick.position).add(new THREE.Vector3(0, bDims.height / 2, 0)),
        new THREE.Vector3(bDims.width - tolerance, bDims.height - tolerance, bDims.depth - tolerance)
      );

      if (ghostBox.intersectsBox(bBox)) {
        return true;
      }
    }
    return false;
  };

  // --- Keyboard Controls ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'r') {
        setRotation(prev => (prev === 0 ? Math.PI / 2 : 0));
      }
      // Manual height adjustments (Units of plates: 0.4)
      if (e.key === '+' || e.key === '=') {
        setHeightLevelOffset(prev => prev + 1);
      }
      if (e.key === '-' || e.key === '_') {
        setHeightLevelOffset(prev => prev - 1); // Allow going negative relative to contact point? Maybe not.
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Reset offset on brick change
  useEffect(() => {
    setHeightLevelOffset(0);
  }, [selectedBrickId]);

  // --- Pointer Move (Snapping & Stacking Logic) ---
  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!e.point) return;

    const def = AVAILABLE_BRICKS.find(b => b.id === selectedBrickId);
    if (!def) return;

    const dims = getBrickDims(selectedBrickId, rotation);

    // Snapping Logic:
    // Odd width (1, 3, 5) -> Center is on Integer (0, 1, 2)
    // Even width (2, 4) -> Center is on Half-Integer (0.5, 1.5)
    const snap = (val: number, size: number) => {
      const isEven = size % 2 === 0;
      if (isEven) {
        return Math.floor(val) + 0.5;
      } else {
        return Math.round(val);
      }
    };

    const x = snap(e.point.x, dims.width);
    const z = snap(e.point.z, dims.depth);
    
    let yBase = 0;

    // Detect what we are hovering over
    // e.object might be the ground plane or a brick mesh
    // Note: We rely on the event data to know if we hit another brick
    const object = e.object;
    
    // Check if we hit a brick (Look up in our bricks list by some means, or rely on Object3D user data if set, 
    // but checking parent helps since Brick3D is a Group)
    let hitBrickId: string | undefined;
    
    // Find the Group parent which represents the Brick3D
    let curr: THREE.Object3D | null = object;
    while (curr) {
       // We could attach userData to the group in Brick3D to identify it easily
       // For now, let's assume if it's not the ground plane, it's a brick
       if (curr.parent?.type === 'Scene') break; // Top level
       curr = curr.parent;
    }
    
    // Logic: 
    // If normal.y > 0.5, we are on top of something.
    // Calculate Y based on the thing below.
    
    if (e.face && e.face.normal.y > 0.5) {
      // We are on top of a surface
      if (object.userData?.isGround) {
         yBase = 0;
      } else {
         // We are likely on top of another brick
         // The raycast point.y is exactly on the surface
         yBase = e.point.y;
      }
    } else {
      // Side collision or undefined, default to floor if close, or keep logic simple
      yBase = 0;
    }

    // Apply manual offset (Plate height = 0.4)
    const PLATE_HEIGHT = 0.4;
    const finalY = yBase + (heightLevelOffset * PLATE_HEIGHT);

    const finalPos: [number, number, number] = [x, Math.max(0, finalY), z];

    // Check Collision
    const colliding = checkCollision(finalPos, selectedBrickId, rotation);
    setIsColliding(colliding);
    setHoverPos(finalPos);
  };

  const handleCanvasClick = (e: any) => {
    // This catches clicks on empty space
    if (e.button === 2) return; // Right click handled separately or ignored
  }

  const handlePointerDown = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    
    // Right Click to remove
    if (e.button === 2) {
      // Traverse up to find the brick ID if we clicked a mesh
      let obj = e.object;
      while (obj && !obj.userData.brickId) {
        if (obj.parent) obj = obj.parent;
        else break;
      }
      
      if (obj && obj.userData.brickId) {
        onRemoveBrick(obj.userData.brickId);
      }
      return;
    }

    // Left Click to place
    if (e.button === 0 && hoverPos && !isColliding) {
      const newBrick: PlacedBrick = {
        id: crypto.randomUUID(),
        typeId: selectedBrickId,
        position: hoverPos,
        rotation: rotation,
        color: selectedColor
      };
      onPlaceBrick(newBrick);
    }
  };

  return (
    <Canvas 
      shadows 
      camera={{ position: [8, 8, 8], fov: 50 }}
      onContextMenu={(e) => e.preventDefault()} // Disable browser context menu
    >
      <Color attach="background" args={['#f0f4f8']} />
      <AmbientLight intensity={0.6} />
      <DirectionalLight 
        position={[15, 25, 10]} 
        intensity={1.1} 
        castShadow 
        shadow-mapSize={[2048, 2048]}
      />
      <Environment preset="city" />

      <Group onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}>
        {/* Render Placed Bricks */}
        {bricks.map(brick => (
          <Brick3D
            key={brick.id}
            typeId={brick.typeId}
            position={brick.position}
            rotation={brick.rotation}
            color={brick.color}
            // Embed ID in userData for click detection
            // @ts-ignore
            userData={{ brickId: brick.id }} 
          />
        ))}

        {/* Ghost Brick */}
        {hoverPos && (
          <Brick3D
            typeId={selectedBrickId}
            position={hoverPos}
            rotation={rotation}
            color={isColliding ? '#ef4444' : selectedColor} // Red if colliding
            isGhost
            // @ts-ignore
            userData={{ isGhost: true }}
          />
        )}

        {/* Invisible Ground Plane for Raycasting */}
        <Mesh 
          rotation={[-Math.PI / 2, 0, 0]} 
          position={[0, -0.01, 0]} 
          visible={false}
          // @ts-ignore
          userData={{ isGround: true }}
        >
          <PlaneGeometry args={[100, 100]} />
          <MeshBasicMaterial />
        </Mesh>

        <Grid 
          position={[0, 0.01, 0]} 
          args={[100, 100]} 
          cellSize={1} 
          cellThickness={0.6} 
          cellColor="#9ca3af" 
          sectionSize={4} 
          sectionThickness={1.2}
          sectionColor="#4b5563"
          fadeDistance={40}
          infiniteGrid
        />
        
        <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={40} blur={2} far={4.5} />
      </Group>

      <OrbitControls 
        ref={controlsRef}
        makeDefault 
        minPolarAngle={0} 
        maxPolarAngle={Math.PI / 2.1} 
        minDistance={2}
        maxDistance={50}
      />
    </Canvas>
  );
};

export default LegoScene;