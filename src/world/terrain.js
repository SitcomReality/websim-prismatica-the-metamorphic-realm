import * as THREE from 'three';
import { TetrahedralMesh } from '../physics/tetrahedral.js';
import { MaterialLibrary } from './materials.js';

export class TerrainManager {
  constructor(rng) {
    this.rng = rng;
    this.scene = new THREE.Scene();
    this.tetrahedralMesh = null;
    this.materialLib = new MaterialLibrary();
    
    this.setupScene();
  }
  
  setupScene() {
    // Add ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);
    
    // Add directional light
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 5);
    this.scene.add(dirLight);
    
    // Add point lights with colors
    const colors = [0xFF6B9D, 0xC084FC, 0x60A5FA, 0x34D399, 0xFCD34D];
    for (let i = 0; i < 5; i++) {
      const light = new THREE.PointLight(colors[i], 0.5, 30);
      const angle = (i / 5) * Math.PI * 2;
      light.position.set(
        Math.cos(angle) * 15,
        5 + Math.sin(i) * 3,
        Math.sin(angle) * 15
      );
      this.scene.add(light);
    }
  }
  
  async generate() {
    this.tetrahedralMesh = new TetrahedralMesh(this.rng, this.materialLib);
    this.tetrahedralMesh.generate();
    this.scene.add(this.tetrahedralMesh.mesh);
  }
  
  initializeMaterials() {
    this.tetrahedralMesh.assignMaterials();
  }
  
  initializePhysics() {
    this.tetrahedralMesh.initializePhysics();
  }
  
  update(deltaTime) {
    if (this.tetrahedralMesh) {
      this.tetrahedralMesh.update(deltaTime);
    }
  }
}