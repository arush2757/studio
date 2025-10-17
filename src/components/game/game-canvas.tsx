'use client';

import { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import type { GameData, BuildingType } from '@/types';

interface GameCanvasProps {
  gameData: GameData;
  selectedBuilding: BuildingType | null;
  onPlaceBuilding: (x: number, z: number) => void;
  isLoading: boolean;
}

const GRID_SIZE = 8;
const CELL_SIZE = 10;
const GRID_DIMENSION = GRID_SIZE * CELL_SIZE;

const GameCanvas = ({ gameData, selectedBuilding, onPlaceBuilding, isLoading }: GameCanvasProps) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const buildingsGroupRef = useRef<THREE.Group | null>(null);
  const hoverCubeRef = useRef<THREE.Mesh | null>(null);
  const raycastPlaneRef = useRef<THREE.Mesh | null>(null);

  // Memoized function to create building meshes
  const createBuildingMesh = useCallback((type: BuildingType) => {
    let mesh: THREE.Mesh | THREE.Group;
    switch (type) {
      case 'solar':
        const solarPanel = new THREE.BoxGeometry(CELL_SIZE * 0.8, 0.5, CELL_SIZE * 0.8);
        const solarMaterial = new THREE.MeshStandardMaterial({ color: '#3F51B5' });
        mesh = new THREE.Mesh(solarPanel, solarMaterial);
        mesh.position.y = 0.25;
        break;
      case 'park':
        const parkGroup = new THREE.Group();
        const ground = new THREE.Mesh(
            new THREE.BoxGeometry(CELL_SIZE * 0.9, 0.2, CELL_SIZE * 0.9),
            new THREE.MeshStandardMaterial({ color: '#388E3C' })
        );
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.5, 0.5, 4, 8),
            new THREE.MeshStandardMaterial({ color: '#8D6E63' })
        );
        trunk.position.y = 2;
        const leaves = new THREE.Mesh(
            new THREE.SphereGeometry(2.5, 8, 8),
            new THREE.MeshStandardMaterial({ color: '#66BB6A' })
        );
        leaves.position.y = 5;
        parkGroup.add(ground, trunk, leaves);
        mesh = parkGroup;
        break;
      case 'housing':
        const housingBlock = new THREE.BoxGeometry(CELL_SIZE * 0.7, 20, CELL_SIZE * 0.7);
        const housingMaterial = new THREE.MeshStandardMaterial({ color: '#A0A0A0' });
        mesh = new THREE.Mesh(housingBlock, housingMaterial);
        mesh.position.y = 10;
        break;
      default:
        return null;
    }
    
    mesh.traverse(child => {
        if(child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    return mesh;
  }, []);

  // Initialize Scene
  useEffect(() => {
    if (!mountRef.current || rendererRef.current) return;

    const currentMount = mountRef.current;
    
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F5F5DC');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.set(GRID_DIMENSION * 0.8, GRID_DIMENSION, GRID_DIMENSION * 0.8);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;
    
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.shadowMap.enabled = true;
    currentMount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(-50, 80, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.top = GRID_DIMENSION;
    directionalLight.shadow.camera.bottom = -GRID_DIMENSION;
    directionalLight.shadow.camera.left = -GRID_DIMENSION;
    directionalLight.shadow.camera.right = GRID_DIMENSION;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const groundPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(GRID_DIMENSION, GRID_DIMENSION),
      new THREE.MeshStandardMaterial({ color: '#D2B48C', side: THREE.DoubleSide })
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.receiveShadow = true;
    scene.add(groundPlane);

    const raycastPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(GRID_DIMENSION, GRID_DIMENSION),
        new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
    );
    raycastPlane.rotation.x = -Math.PI / 2;
    raycastPlane.position.y = 0.01;
    scene.add(raycastPlane);
    raycastPlaneRef.current = raycastPlane;

    const gridHelper = new THREE.GridHelper(GRID_DIMENSION, GRID_SIZE);
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

    const hoverGeometry = new THREE.BoxGeometry(CELL_SIZE, 0.5, CELL_SIZE);
    const hoverMaterial = new THREE.MeshBasicMaterial({ color: 0x3F51B5, transparent: true, opacity: 0.5 });
    hoverCubeRef.current = new THREE.Mesh(hoverGeometry, hoverMaterial);
    hoverCubeRef.current.position.y = 0.25;
    hoverCubeRef.current.visible = false;
    scene.add(hoverCubeRef.current);
    
    buildingsGroupRef.current = new THREE.Group();
    scene.add(buildingsGroupRef.current);

    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();
    
    const handleResize = () => {
        if (!currentMount || !rendererRef.current || !cameraRef.current) return;
        const cam = cameraRef.current;
        const renderer = rendererRef.current;

        cam.aspect = currentMount.clientWidth / currentMount.clientHeight;
        cam.updateProjectionMatrix();
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (rendererRef.current) {
        rendererRef.current.dispose();
        if (currentMount) {
            currentMount.removeChild(rendererRef.current.domElement);
        }
        rendererRef.current = null;
      }
      sceneRef.current?.clear();
    };
  }, []);

  // Update buildings when gameData changes
  useEffect(() => {
    if (!buildingsGroupRef.current || !gameData) return;

    while (buildingsGroupRef.current.children.length > 0) {
      buildingsGroupRef.current.remove(buildingsGroupRef.current.children[0]);
    }

    gameData.grid.forEach((cell, index) => {
      if (cell) {
        const x = index % GRID_SIZE;
        const z = Math.floor(index / GRID_SIZE);
        const buildingMesh = createBuildingMesh(cell);
        if (buildingMesh) {
          buildingMesh.position.x = x * CELL_SIZE - GRID_DIMENSION / 2 + CELL_SIZE / 2;
          buildingMesh.position.z = z * CELL_SIZE - GRID_DIMENSION / 2 + CELL_SIZE / 2;
          buildingsGroupRef.current?.add(buildingMesh);
        }
      }
    });
  }, [gameData, createBuildingMesh]);


  // Handle Mouse Move and Click
  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onMouseMove = (event: MouseEvent) => {
        const plane = raycastPlaneRef.current;
        const cam = cameraRef.current;
        const hoverCube = hoverCubeRef.current;
        if (!currentMount || !plane || !cam || !hoverCube || !gameData) return;
        
        const rect = currentMount.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        raycaster.setFromCamera(mouse, cam);
        const intersects = raycaster.intersectObject(plane);

        if (intersects.length > 0 && selectedBuilding) {
            const { point } = intersects[0];
            const x = Math.floor((point.x + GRID_DIMENSION / 2) / CELL_SIZE);
            const z = Math.floor((point.z + GRID_DIMENSION / 2) / CELL_SIZE);
            
            if (x >= 0 && x < GRID_SIZE && z >= 0 && z < GRID_SIZE) {
                const index = z * GRID_SIZE + x;
                if (!gameData.grid[index]) {
                    hoverCube.position.set(
                        x * CELL_SIZE - GRID_DIMENSION / 2 + CELL_SIZE / 2,
                        0.25,
                        z * CELL_SIZE - GRID_DIMENSION / 2 + CELL_SIZE / 2
                    );
                    hoverCube.visible = true;
                } else {
                    hoverCube.visible = false;
                }
            } else {
                hoverCube.visible = false;
            }
        } else {
            hoverCube.visible = false;
        }
    };

    const onClick = (event: MouseEvent) => {
        const plane = raycastPlaneRef.current;
        const cam = cameraRef.current;
        if (!currentMount || !selectedBuilding || isLoading || !plane || !cam || !gameData) return;
        
        const rect = currentMount.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, cam);
        const intersects = raycaster.intersectObject(plane);

        if (intersects.length > 0) {
            const { point } = intersects[0];
            const x = Math.floor((point.x + GRID_DIMENSION / 2) / CELL_SIZE);
            const z = Math.floor((point.z + GRID_DIMENSION / 2) / CELL_SIZE);
            
            if (x >= 0 && x < GRID_SIZE && z >= 0 && z < GRID_SIZE) {
              const index = z * GRID_SIZE + x;
              if (gameData.grid[index] === null) {
                  onPlaceBuilding(x, z);
              }
            }
        }
    };
    
    currentMount.addEventListener('mousemove', onMouseMove);
    currentMount.addEventListener('click', onClick);

    return () => {
      currentMount.removeEventListener('mousemove', onMouseMove);
      currentMount.removeEventListener('click', onClick);
    };
  }, [selectedBuilding, isLoading, gameData, onPlaceBuilding]);

  return <div ref={mountRef} className="w-full h-full rounded-lg" style={{ minHeight: '500px' }} />;
};

export default GameCanvas;