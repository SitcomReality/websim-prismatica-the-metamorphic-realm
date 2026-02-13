export class SplashScreen {
  constructor() {
    this.element = document.getElementById('splash-screen');
    this.startButton = document.getElementById('start-button');
    this.seedInput = document.getElementById('seed-input');
    this.onStart = null;
    
    this.init();
  }
  
  init() {
    this.startButton.addEventListener('click', () => {
      const seed = this.seedInput.value.trim() || Date.now().toString();
      if (this.onStart) {
        this.onStart(seed);
      }
    });
    
    this.seedInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.startButton.click();
      }
    });
  }
  
  hide() {
    this.element.classList.remove('active');
  }
  
  show() {
    this.element.classList.add('active');
  }
}