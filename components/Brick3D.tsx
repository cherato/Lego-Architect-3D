import React, { useMemo } from 'react';
import { Box, Cylinder } from '@react-three/drei';
import { AVAILABLE_BRICKS, PALETTE } from '../constants';

// Workaround for missing Three.js JSX type definitions
const Group: any = 'group';
const MeshStandardMaterial: any = 'meshStandardMaterial';
const MeshPhysicalMaterial: any = 'meshPhysicalMaterial';

interface Brick3DProps {
  typeId: string;
  position: [number, number, number];
  rotation: number;
  color: string;
  isGhost?: boolean;
  onClick?: (e: any) => void;
  onPointerMove?: (e: any) => void;
}

const Brick3D: React.FC<Brick3DProps> = ({ typeId, position, rotation, color, isGhost, onClick, onPointerMove }) => {
  const brickType = useMemo(() => AVAILABLE_BRICKS.find(b => b.id === typeId)!, [typeId]);
  const colorInfo = useMemo(() => PALETTE.find(p => p.value === color), [color]);
  const isTransparent = colorInfo?.isTransparent || false;
  
  // Determine actual dimension based on rotation
  const width = rotation % Math.PI ? brickType.depth : brickType.width;
  const depth = rotation % Math.PI ? brickType.width : brickType.depth;
  const height = brickType.height;

  const studs = useMemo(() => {
    const s = [];
    // Local start positions
    const startX = -width / 2 + 0.5;
    const startZ = -depth / 2 + 0.5;

    for (let i = 0; i < width; i++) {
      for (let j = 0; j < depth; j++) {
        s.push([startX + i, height / 2 + 0.1, startZ + j]);
      }
    }
    return s;
  }, [width, depth, height]);

  const MaterialComponent = isTransparent ? MeshPhysicalMaterial : MeshStandardMaterial;
  const materialProps = isTransparent 
    ? {
        color: color,
        transparent: true,
        opacity: isGhost ? 0.4 : 0.6,
        roughness: 0.1,
        metalness: 0.1,
        transmission: 0.6, // Glass effect
        thickness: 1,
      }
    : {
        color: color,
        transparent: isGhost,
        opacity: isGhost ? 0.5 : 1,
        roughness: 0.2,
        metalness: 0.1,
      };

  const isRound = brickType.shape === 'round';

  return (
    <Group position={[position[0], position[1] + height / 2, position[2]]} onClick={onClick} onPointerMove={onPointerMove}>
      {/* Main Block Body */}
      {isRound ? (
         <Cylinder
            args={[0.5 - 0.02, 0.5 - 0.02, height, 32]}
            castShadow
            receiveShadow
         >
            <MaterialComponent {...materialProps} />
         </Cylinder>
      ) : (
        <Box 
          args={[width - 0.05, height, depth - 0.05]} 
          castShadow 
          receiveShadow
        >
          <MaterialComponent {...materialProps} />
        </Box>
      )}
      
      {/* Studs */}
      {studs.map((pos, idx) => (
        <Cylinder 
          key={idx} 
          position={[pos[0], height / 2, pos[2]] as [number, number, number]} 
          args={[0.3, 0.3, 0.2, 16]}
          castShadow
          receiveShadow
        >
          <MaterialComponent {...materialProps} />
        </Cylinder>
      ))}
    </Group>
  );
};

export default Brick3D;