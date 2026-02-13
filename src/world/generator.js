import { TerrainManager } from './terrain.js';
import { SeededRandom } from '../utils/rng.js';

export class WorldGenerator {
  constructor(state) {
    this.state = state;
  }
  
  async generate() {
    const rng = new SeededRandom(this.state.seed);
    const terrain = new TerrainManager(rng);
    await terrain.generate();
    return terrain;
  }
}