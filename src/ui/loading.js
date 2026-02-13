export class LoadingScreen {
  constructor() {
    this.element = document.getElementById('loading-screen');
    this.bar = document.getElementById('loading-bar');
    this.text = document.getElementById('loading-text');
  }
  
  show() {
    this.element.classList.add('active');
  }
  
  hide() {
    this.element.classList.remove('active');
  }
  
  updateProgress(progress, message) {
    this.bar.style.width = `${progress * 100}%`;
    if (message) {
      this.text.textContent = message;
    }
  }
}