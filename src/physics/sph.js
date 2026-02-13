import * as THREE from 'three';

export class SPHSystem {
  constructor() {
    this.particles = [];
    this.smoothingRadius = 0.5;
    this.restDensity = 1000;
    this.pressureConstant = 100;
    this.viscosity = 0.01;
    this.particleMesh = null;
  }
  
  addParticle(position, velocity, materialType) {
    this.particles.push({
      position: position.clone(),
      velocity: velocity.clone(),
      force: new THREE.Vector3(),
      density: this.restDensity,
      pressure: 0,
      materialType: materialType
    });
  }
  
  update(deltaTime) {
    this.computeDensities();
    this.computeForces();
    this.integrate(deltaTime);
  }
  
  computeDensities() {
    for (let pi of this.particles) {
      pi.density = 0;
      
      for (let pj of this.particles) {
        const r = pi.position.distanceTo(pj.position);
        if (r < this.smoothingRadius) {
          pi.density += this.kernelPoly6(r);
        }
      }
      
      pi.pressure = this.pressureConstant * (pi.density - this.restDensity);
    }
  }
  
  computeForces() {
    for (let pi of this.particles) {
      pi.force.set(0, -9.8 * pi.density, 0); // Gravity
      
      for (let pj of this.particles) {
        if (pi === pj) continue;
        
        const r = pi.position.distanceTo(pj.position);
        if (r < this.smoothingRadius && r > 0) {
          // Pressure force
          const pressureForce = this.kernelSpikyGradient(pi.position, pj.position, r)
            .multiplyScalar(-(pi.pressure + pj.pressure) / (2 * pj.density));
          pi.force.add(pressureForce);
          
          // Viscosity force
          const viscosityForce = new THREE.Vector3()
            .subVectors(pj.velocity, pi.velocity)
            .multiplyScalar(this.viscosity * this.kernelViscosityLaplacian(r) / pj.density);
          pi.force.add(viscosityForce);
        }
      }
    }
  }
  
  integrate(deltaTime) {
    for (let p of this.particles) {
      p.velocity.addScaledVector(p.force, deltaTime / p.density);
      p.position.addScaledVector(p.velocity, deltaTime);
      
      // Simple boundary collision
      const bounds = 10;
      if (p.position.y < -bounds) {
        p.position.y = -bounds;
        p.velocity.y *= -0.3;
      }
      if (Math.abs(p.position.x) > bounds) {
        p.position.x = Math.sign(p.position.x) * bounds;
        p.velocity.x *= -0.3;
      }
      if (Math.abs(p.position.z) > bounds) {
        p.position.z = Math.sign(p.position.z) * bounds;
        p.velocity.z *= -0.3;
      }
    }
  }
  
  updateVisuals(scene) {
    if (this.particleMesh) {
      scene.remove(this.particleMesh);
    }
    
    if (this.particles.length === 0) return;
    
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const colors = [];
    
    for (let p of this.particles) {
      positions.push(p.position.x, p.position.y, p.position.z);
      const color = new THREE.Color(p.materialType.color);
      colors.push(color.r, color.g, color.b);
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
      size: 0.3,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true
    });
    
    this.particleMesh = new THREE.Points(geometry, material);
    scene.add(this.particleMesh);
  }
  
  kernelPoly6(r) {
    if (r >= this.smoothingRadius) return 0;
    const h = this.smoothingRadius;
    const factor = 315 / (64 * Math.PI * Math.pow(h, 9));
    return factor * Math.pow(h * h - r * r, 3);
  }
  
  kernelSpikyGradient(pi, pj, r) {
    if (r >= this.smoothingRadius || r === 0) return new THREE.Vector3();
    const h = this.smoothingRadius;
    const factor = -45 / (Math.PI * Math.pow(h, 6));
    const direction = new THREE.Vector3().subVectors(pi, pj).normalize();
    return direction.multiplyScalar(factor * Math.pow(h - r, 2));
  }
  
  kernelViscosityLaplacian(r) {
    if (r >= this.smoothingRadius) return 0;
    const h = this.smoothingRadius;
    const factor = 45 / (Math.PI * Math.pow(h, 6));
    return factor * (h - r);
  }
}