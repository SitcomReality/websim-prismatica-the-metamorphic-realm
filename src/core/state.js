export class GameState {
  constructor() {
    this.seed = null;
    this.world = null;
    this.materials = null;
    this.time = 0;
    this.temperature = 20; // Global temperature
  }
  
  update(deltaTime) {
    this.time += deltaTime;
  }
}