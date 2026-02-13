import { SplashScreen } from './ui/splash.js';
import { LoadingScreen } from './ui/loading.js';
import { GameEngine } from './core/engine.js';
import { GameState } from './core/state.js';

class App {
  constructor() {
    this.state = new GameState();
    this.splash = new SplashScreen();
    this.loading = new LoadingScreen();
    this.engine = null;
    
    this.init();
  }
  
  init() {
    this.splash.onStart = (seed) => this.startGame(seed);
  }
  
  async startGame(seed) {
    this.state.seed = seed;
    this.splash.hide();
    this.loading.show();
    
    // Initialize game engine
    this.engine = new GameEngine(this.state);
    
    // Generate world with progress updates
    await this.engine.generateWorld((progress, message) => {
      this.loading.updateProgress(progress, message);
    });
    
    // Smooth transition to game
    this.loading.hide();
    document.getElementById('game-screen').classList.add('active');
    
    this.engine.start();
  }
}

// Start the application
new App();