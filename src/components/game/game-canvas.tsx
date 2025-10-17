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
  const groundPlaneRef = useRef<THREE.Mesh | null>(null); // This is an invisible plane for raycasting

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
        }
    });

    return mesh;
  }, []);

  // Function to update all buildings in the scene
  const updateBuildings = useCallback(() => {
    if (!buildingsGroupRef.current || !gameData) return;

    // Clear existing buildings
    while (buildingsGroupRef.current.children.length > 0) {
      buildingsGroupRef.current.remove(buildingsGroupRef.current.children[0]);
    }

    // Add new buildings from gameData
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


  // Effect to initialize the Three.js scene
  useEffect(() => {
    if (!mountRef.current || rendererRef.current) return;
    
    let animationFrameId: number;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F5F5DC');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, mountRef.current!.clientWidth / mountRef.current!.clientHeight, 0.1, 1000);
    camera.position.set(GRID_DIMENSION * 0.8, GRID_DIMENSION * 0.9, GRID_DIMENSION * 0.8);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;
    
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current!.clientWidth, mountRef.current!.clientHeight);
    renderer.shadowMap.enabled = true;
    mountRef.current!.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(-30, 50, 30);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.top = GRID_DIMENSION;
    directionalLight.shadow.camera.bottom = -GRID_DIMENSION;
    directionalLight.shadow.camera.left = -GRID_DIMENSION;
    directionalLight.shadow.camera.right = GRID_DIMENSION;
    scene.add(directionalLight);

    // Visible ground plane
    const visibleGroundGeometry = new THREE.PlaneGeometry(GRID_DIMENSION, GRID_DIMENSION);
    const visibleGroundMaterial = new THREE.MeshStandardMaterial({ color: '#D2B48C', side: THREE.DoubleSide });
    const visibleGroundPlane = new THREE.Mesh(visibleGroundGeometry, visibleGroundMaterial);
    visibleGroundPlane.rotation.x = -Math.PI / 2;
    visibleGroundPlane.receiveShadow = true;
    scene.add(visibleGroundPlane);

    // Invisible ground plane for raycasting, slightly above the visible one
    const groundGeometry = new THREE.PlaneGeometry(GRID_DIMENSION, GRID_DIMENSION);
    const groundMaterial = new THREE.MeshStandardMaterial({ visible: false });
    const groundPlane = new THREE.Mesh(groundGeometry, groundMaterial);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = 0.01;
    scene.add(groundPlane);
    groundPlaneRef.current = groundPlane;

    const gridHelper = new THREE.GridHelper(GRID_DIMENSION, GRID_SIZE);
    gridHelper.position.y = 0.02; // Position it just above the ground
    scene.add(gridHelper);

    buildingsGroupRef.current = new THREE.Group();
    scene.add(buildingsGroupRef.current);

    const hoverGeometry = new THREE.BoxGeometry(CELL_SIZE, 0.5, CELL_SIZE);
    const hoverMaterial = new THREE.MeshBasicMaterial({ color: 0x3F51B5, transparent: true, opacity: 0.5 });
    hoverCubeRef.current = new THREE.Mesh(hoverGeometry, hoverMaterial);
    hoverCubeRef.current.position.y = 0.25;
    hoverCubeRef.current.visible = false;
    scene.add(hoverCubeRef.current);

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();
    
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onMouseMove = (event: MouseEvent) => {
        if (!mountRef.current || !groundPlaneRef.current || !cameraRef.current || !hoverCubeRef.current || !gameData) return;
        
        const rect = mountRef.current.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        raycaster.setFromCamera(mouse, cameraRef.current);
        const intersects = raycaster.intersectObject(groundPlaneRef.current);

        if (intersects.length > 0 && selectedBuilding) {
            const { point } = intersects[0];
            const x = Math.floor((point.x + GRID_DIMENSION / 2) / CELL_SIZE);
            const z = Math.floor((point.z + GRID_DIMENSION / 2) / CELL_SIZE);
            
            if (x >= 0 && x < GRID_SIZE && z >= 0 && z < GRID_SIZE) {
                const index = z * GRID_SIZE + x;
                if (!gameData.grid[index]) {
                    hoverCubeRef.current.position.set(
                        x * CELL_SIZE - GRID_DIMENSION / 2 + CELL_SIZE / 2,
                        0.25,
                        z * CELL_SIZE - GRID_DIMENSION / 2 + CELL_SIZE / 2
                    );
                    hoverCubeRef.current.visible = true;
                } else {
                    hoverCubeRef.current.visible = false;
                }
            } else {
                hoverCubeRef.current.visible = false;
            }
        } else {
            hoverCubeRef.current.visible = false;
        }
    };

    const onClick = (event: MouseEvent) => {
        if (!mountRef.current || !selectedBuilding || isLoading || !groundPlaneRef.current || !cameraRef.current || !gameData) return;
        
        const rect = mountRef.current.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, cameraRef.current);
        const intersects = raycaster.intersectObject(groundPlaneRef.current);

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
    
    const currentMount = mountRef.current;
    currentMount?.addEventListener('mousemove', onMouseMove);
    currentMount?.addEventListener('click', onClick);

    const handleResize = () => {
        if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
        const cam = cameraRef.current;
        const renderer = rendererRef.current;

        cam.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        cam.updateProjectionMatrix();
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      currentMount?.removeEventListener('mousemove', onMouseMove);
      currentMount?.removeEventListener('click', onClick);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (rendererRef.current) {
        rendererRef.current.dispose();
        mountRef.current?.removeChild(rendererRef.current.domElement);
        rendererRef.current = null;
      }
      if(sceneRef.current) {
        sceneRef.current.clear();
      }
    };
  }, [selectedBuilding, gameData, isLoading, onPlaceBuilding]);

  // Effect to update buildings when gameData changes
  useEffect(() => {
    updateBuildings();
  }, [gameData, updateBuildings]);

  // Effect to control hover cube visibility
  useEffect(() => {
    if (hoverCubeRef.current) {
        hoverCubeRef.current.visible = !!selectedBuilding && !isLoading && gameData.turn < 15;
    }
  }, [selectedBuilding, isLoading, gameData?.turn]);

  return <div ref={mountRef} className="w-full h-full rounded-lg" style={{ minHeight: '500px' }} />;
};

export default GameCanvas;

    