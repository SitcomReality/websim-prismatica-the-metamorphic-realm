import * as THREE from 'three';
import { Renderer } from '../rendering/renderer.js';
import { WorldGenerator } from '../world/generator.js';
import { TerrainManager } from '../world/terrain.js';
import { InputManager } from './input.js';

export class GameEngine {
  constructor(state) {
    this.state = state;
    this.renderer = new Renderer();
    this.worldGenerator = new WorldGenerator(state);
    this.terrain = null;
    this.input = new InputManager();
    
    // Camera state
    this.cameraRotation = new THREE.Euler(0, 0, 0, 'YXZ');
    this.cameraPosition = new THREE.Vector3(0, 5, 15);
    this.moveSpeed = 10;
    this.lookSensitivity = 0.002;
    this.mobileLookSensitivity = 0.005;
    
    // Raycasting for interaction
    this.raycaster = new THREE.Raycaster();
    this.raycastPoint = new THREE.Vector3();

    this.lastTime = performance.now();
    this.running = false;
  }
  
  async generateWorld(onProgress) {
    onProgress(0.1, 'Seeding reality...');
    await this.sleep(300);
    
    onProgress(0.3, 'Shaping tetrahedral lattice...');
    this.terrain = await this.worldGenerator.generate();
    await this.sleep(400);
    
    onProgress(0.6, 'Infusing materials...');
    this.terrain.initializeMaterials();
    await this.sleep(300);
    
    onProgress(0.8, 'Calibrating physics...');
    this.terrain.initializePhysics();
    await this.sleep(300);
    
    onProgress(1.0, 'Materializing realm...');
    this.renderer.setScene(this.terrain.scene);
    await this.sleep(200);
  }
  
  start() {
    this.running = true;
    this.animate();
  }
  
  animate = () => {
    if (!this.running) return;
    
    const currentTime = performance.now();
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    
    this.update(deltaTime);
    this.render();
    
    requestAnimationFrame(this.animate);
  }
  
  update(deltaTime) {
    this.state.update(deltaTime);
    
    // Handle Camera Rotation
    if (this.input.isMobile) {
      this.cameraRotation.y -= this.input.touchLook.deltaX * this.mobileLookSensitivity;
      this.cameraRotation.x -= this.input.touchLook.deltaY * this.mobileLookSensitivity;
    } else if (this.input.pointerLocked) {
      this.cameraRotation.y -= this.input.mouse.deltaX * this.lookSensitivity;
      this.cameraRotation.x -= this.input.mouse.deltaY * this.lookSensitivity;
    }
    
    // Clamp vertical rotation
    this.cameraRotation.x = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, this.cameraRotation.x));

    // Handle Movement
    const moveDir = new THREE.Vector3();
    
    if (this.input.isMobile) {
      moveDir.x = this.input.joystickData.x;
      moveDir.z = -this.input.joystickData.y;
    } else {
      if (this.input.isKeyDown('KeyW') || this.input.isKeyDown('ArrowUp')) moveDir.z -= 1;
      if (this.input.isKeyDown('KeyS') || this.input.isKeyDown('ArrowDown')) moveDir.z += 1;
      if (this.input.isKeyDown('KeyA') || this.input.isKeyDown('ArrowLeft')) moveDir.x -= 1;
      if (this.input.isKeyDown('KeyD') || this.input.isKeyDown('ArrowRight')) moveDir.x += 1;
    }
    
    if (moveDir.lengthSq() > 0) {
      if (!this.input.isMobile) moveDir.normalize();
      moveDir.applyEuler(new THREE.Euler(0, this.cameraRotation.y, 0, 'YXZ'));
      this.cameraPosition.addScaledVector(moveDir, this.moveSpeed * deltaTime);
    }

    // Apply to Renderer Camera
    this.renderer.camera.position.copy(this.cameraPosition);
    this.renderer.camera.quaternion.setFromEuler(this.cameraRotation);
    
    // Temperature interaction
    if (this.terrain && (this.input.isHeating() || this.input.isCooling())) {
      this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.renderer.camera);
      this.raycastPoint.copy(this.renderer.camera.position)
        .add(this.raycaster.ray.direction.multiplyScalar(5));
      
      const heatAmount = this.input.isHeating() ? 80 * deltaTime : -50 * deltaTime;
      this.terrain.applyHeat(this.raycastPoint, heatAmount);
    }

    if (this.terrain) {
      this.terrain.update(deltaTime);
    }
    this.input.update();
  }
  
  render() {
    this.renderer.render();
  }
  
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}