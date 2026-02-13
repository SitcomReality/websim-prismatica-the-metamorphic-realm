import * as THREE from 'three';

export class SPHSystem {
  constructor() {
    this.particles = [];
    this.smoothingRadius = 0.5;
    this.restDensity = 1000;
    this.pressureConstant = 100;
    this.viscosity = 0.01;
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
    }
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