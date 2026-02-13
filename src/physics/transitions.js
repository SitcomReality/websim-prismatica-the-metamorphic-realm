import * as THREE from 'three';

export class PhaseTransitionManager {
  constructor(tetrahedralMesh, sphSystem) {
    this.tetMesh = tetrahedralMesh;
    this.sphSystem = sphSystem;
  }
  
  update(deltaTime, temperature) {
    this.checkMelting(temperature);
    this.checkSolidification(temperature);
  }
  
  checkMelting(globalTemp) {
    const tetsToRemove = [];
    
    for (let i = 0; i < this.tetMesh.tetrahedra.length; i++) {
      const tet = this.tetMesh.tetrahedra[i];
      
      // Check if temperature exceeds melting point
      if (tet.temperature > tet.materialType.meltingPoint) {
        // Convert tet to particles
        this.meltTetrahedron(tet);
        tetsToRemove.push(i);
      }
    }
    
    // Remove melted tetrahedra
    for (let i = tetsToRemove.length - 1; i >= 0; i--) {
      this.tetMesh.tetrahedra.splice(tetsToRemove[i], 1);
    }
  }
  
  meltTetrahedron(tet) {
    // Spawn SPH particles at tet vertices
    const [i0, i1, i2, i3] = tet.indices;
    const positions = [
      this.tetMesh.vertices[i0],
      this.tetMesh.vertices[i1],
      this.tetMesh.vertices[i2],
      this.tetMesh.vertices[i3]
    ];
    
    for (let pos of positions) {
      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.5
      );
      this.sphSystem.addParticle(pos, velocity, tet.materialType);
    }
  }
  
  checkSolidification(globalTemp) {
    // Group nearby cold particles and convert to tetrahedra
    // This is a simplified version - full implementation would use spatial hashing
    const coldParticles = this.sphSystem.particles.filter(
      p => globalTemp < p.materialType.meltingPoint * 0.8
    );
    
    // For now, just a placeholder for the solidification logic
  }
}