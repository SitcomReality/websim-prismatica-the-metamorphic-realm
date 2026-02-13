import * as THREE from 'three';

export class TetrahedralMesh {
  constructor(rng, materialLib) {
    this.rng = rng;
    this.materialLib = materialLib;
    this.mesh = new THREE.Group();
    
    this.vertices = [];
    this.tetrahedra = [];
    this.materials = [];
  }
  
  generate() {
    // Create a grid of tetrahedral elements
    const size = 20;
    const resolution = 8;
    const spacing = size / resolution;
    
    // Generate vertices
    for (let x = 0; x <= resolution; x++) {
      for (let y = 0; y <= resolution; y++) {
        for (let z = 0; z <= resolution; z++) {
          const height = this.rng.random() * 3;
          this.vertices.push(new THREE.Vector3(
            x * spacing - size / 2,
            y * spacing - size / 2 + height,
            z * spacing - size / 2
          ));
        }
      }
    }
    
    // Generate tetrahedra from grid
    const dim = resolution + 1;
    for (let x = 0; x < resolution; x++) {
      for (let y = 0; y < resolution; y++) {
        for (let z = 0; z < resolution; z++) {
          const i = x + y * dim + z * dim * dim;
          
          // Create 5 tetrahedra per cube
          this.addTetrahedron([i, i + 1, i + dim, i + dim * dim]);
          this.addTetrahedron([i + 1, i + dim + 1, i + dim, i + dim * dim + 1]);
          this.addTetrahedron([i + dim, i + dim + 1, i + dim * dim, i + dim * dim + 1]);
          this.addTetrahedron([i + dim * dim, i + dim * dim + 1, i + 1, i + dim]);
          this.addTetrahedron([i + 1, i + dim, i + dim + 1, i + dim * dim + 1]);
        }
      }
    }
  }
  
  addTetrahedron(indices) {
    this.tetrahedra.push({
      indices: indices,
      materialType: null,
      temperature: 20,
      targetTemperature: 20,
      deformation: new THREE.Matrix3(),
      neighbors: []
    });
  }
  
  assignMaterials() {
    // Assign materials to tetrahedra
    for (let tet of this.tetrahedra) {
      tet.materialType = this.materialLib.getRandom(this.rng);
    }
    
    // Build neighbor relationships
    this.buildNeighbors();
    
    this.updateVisuals();
  }
  
  buildNeighbors() {
    // Find tetrahedra that share vertices
    for (let i = 0; i < this.tetrahedra.length; i++) {
      const tet1 = this.tetrahedra[i];
      tet1.neighbors = [];
      
      for (let j = 0; j < this.tetrahedra.length; j++) {
        if (i === j) continue;
        const tet2 = this.tetrahedra[j];
        
        // Count shared vertices
        const sharedVerts = tet1.indices.filter(idx => tet2.indices.includes(idx)).length;
        if (sharedVerts >= 3) {
          tet1.neighbors.push(j);
        }
      }
    }
  }
  
  updateVisuals() {
    // Clear existing meshes
    this.mesh.clear();
    
    // Create visual representation
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const colors = [];
    
    for (let tet of this.tetrahedra) {
      const [i0, i1, i2, i3] = tet.indices;
      const v0 = this.vertices[i0];
      const v1 = this.vertices[i1];
      const v2 = this.vertices[i2];
      const v3 = this.vertices[i3];
      
      // Temperature-based color shifting
      const baseColor = new THREE.Color(tet.materialType.color);
      const heatIntensity = Math.max(0, Math.min(1, 
        (tet.temperature - 20) / (tet.materialType.meltingPoint - 20)
      ));
      
      const heatColor = new THREE.Color(0xFF6B9D);
      const coolColor = new THREE.Color(0x60A5FA);
      
      const color = baseColor.clone();
      if (tet.temperature > 30) {
        color.lerp(heatColor, heatIntensity * 0.5);
      } else if (tet.temperature < 15) {
        color.lerp(coolColor, Math.min(1, (20 - tet.temperature) / 10));
      }
      
      // Create 4 triangular faces
      const faces = [
        [v0, v1, v2],
        [v0, v1, v3],
        [v0, v2, v3],
        [v1, v2, v3]
      ];
      
      for (let face of faces) {
        for (let v of face) {
          positions.push(v.x, v.y, v.z);
          colors.push(color.r, color.g, color.b);
        }
      }
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    
    const material = new THREE.MeshPhongMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      shininess: 30,
      transparent: true,
      opacity: 0.85
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    this.mesh.add(mesh);
  }
  
  initializePhysics() {
    // Initialize FEM physics for each tetrahedron
    for (let tet of this.tetrahedra) {
      tet.restVolume = this.calculateVolume(tet);
    }
  }
  
  calculateVolume(tet) {
    const [i0, i1, i2, i3] = tet.indices;
    const v0 = this.vertices[i0];
    const v1 = this.vertices[i1];
    const v2 = this.vertices[i2];
    const v3 = this.vertices[i3];
    
    const a = new THREE.Vector3().subVectors(v1, v0);
    const b = new THREE.Vector3().subVectors(v2, v0);
    const c = new THREE.Vector3().subVectors(v3, v0);
    
    return Math.abs(a.dot(b.cross(c))) / 6;
  }
  
  update(deltaTime) {
    // Temperature diffusion
    for (let tet of this.tetrahedra) {
      // Diffuse temperature to neighbors
      let avgNeighborTemp = tet.temperature;
      let count = 1;
      
      for (let neighborIdx of tet.neighbors) {
        const neighbor = this.tetrahedra[neighborIdx];
        if (neighbor) {
          avgNeighborTemp += neighbor.temperature;
          count++;
        }
      }
      
      avgNeighborTemp /= count;
      const diffusionRate = 0.5;
      tet.targetTemperature = tet.temperature + (avgNeighborTemp - tet.temperature) * diffusionRate * deltaTime;
    }
    
    // Apply temperature changes
    for (let tet of this.tetrahedra) {
      tet.temperature = tet.targetTemperature;
      
      // Gradual cooling toward ambient
      const ambientTemp = 20;
      const coolingRate = 0.2;
      tet.temperature += (ambientTemp - tet.temperature) * coolingRate * deltaTime;
    }
    
    this.updateVisuals();
  }
  
  heatTetrahedron(index, amount) {
    if (index >= 0 && index < this.tetrahedra.length) {
      this.tetrahedra[index].temperature += amount;
    }
  }
  
  getTetrahedronAtPoint(point) {
    // Simple closest tetrahedral center check
    let closestIdx = -1;
    let closestDist = Infinity;
    
    for (let i = 0; i < this.tetrahedra.length; i++) {
      const tet = this.tetrahedra[i];
      const center = new THREE.Vector3();
      
      for (let idx of tet.indices) {
        center.add(this.vertices[idx]);
      }
      center.multiplyScalar(0.25);
      
      const dist = center.distanceTo(point);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }
    
    return closestIdx;
  }
}