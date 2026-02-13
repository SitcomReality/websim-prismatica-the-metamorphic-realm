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