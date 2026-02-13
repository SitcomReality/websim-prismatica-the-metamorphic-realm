import nipplejs from 'nipplejs';

export class InputManager {
  constructor() {
    this.keys = {};
    this.mouse = { x: 0, y: 0, deltaX: 0, deltaY: 0 };
    this.pointerLocked = false;
    this.isMobile = 'ontouchstart' in window;
    this.joystickData = { x: 0, y: 0 };
    this.touchLook = { deltaX: 0, deltaY: 0 };
    this.lastTouch = null;
    this.mouseButtons = {};
    this.raycaster = null;
    this.heatZoneActive = false;
    this.coolZoneActive = false;
    
    this.init();
  }
  
  init() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
    
    if (!this.isMobile) {
      window.addEventListener('mousemove', (e) => {
        this.mouse.deltaX = e.movementX || 0;
        this.mouse.deltaY = e.movementY || 0;
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
      });
      
      window.addEventListener('mousedown', (e) => {
        this.mouseButtons[e.button] = true;
      });
      
      window.addEventListener('mouseup', (e) => {
        this.mouseButtons[e.button] = false;
      });
      
      document.addEventListener('click', () => {
        if (!this.pointerLocked && document.getElementById('game-screen').classList.contains('active')) {
          document.body.requestPointerLock();
        }
      });
      
      document.addEventListener('pointerlockchange', () => {
        this.pointerLocked = document.pointerLockElement === document.body;
      });
    } else {
      this.initMobile();
    }
  }

  initMobile() {
    const gameScreen = document.getElementById('game-screen');
    
    const joystickZone = document.createElement('div');
    joystickZone.id = 'joystick-zone';
    joystickZone.style.position = 'absolute';
    joystickZone.style.bottom = '50px';
    joystickZone.style.left = '50px';
    joystickZone.style.width = '150px';
    joystickZone.style.height = '150px';
    joystickZone.style.zIndex = '100';
    gameScreen.appendChild(joystickZone);

    const manager = nipplejs.create({
      zone: joystickZone,
      mode: 'static',
      position: { left: '75px', top: '75px' },
      color: 'white'
    });

    manager.on('move', (evt, data) => {
      this.joystickData.x = data.vector.x;
      this.joystickData.y = data.vector.y;
    });

    manager.on('end', () => {
      this.joystickData.x = 0;
      this.joystickData.y = 0;
    });

    // Heat/Cool zones for mobile
    const heatZone = document.createElement('div');
    heatZone.className = 'temp-zone heat-zone';
    heatZone.textContent = '🔥';
    gameScreen.appendChild(heatZone);

    const coolZone = document.createElement('div');
    coolZone.className = 'temp-zone cool-zone';
    coolZone.textContent = '❄️';
    gameScreen.appendChild(coolZone);

    heatZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.heatZoneActive = true;
    });

    heatZone.addEventListener('touchend', () => {
      this.heatZoneActive = false;
    });

    coolZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.coolZoneActive = true;
    });

    coolZone.addEventListener('touchend', () => {
      this.coolZoneActive = false;
    });

    // Touch look for mobile (top half of screen)
    window.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      if (touch.clientY < window.innerHeight * 0.6 && 
          touch.clientX > window.innerWidth * 0.3) {
        this.lastTouch = { x: touch.clientX, y: touch.clientY };
      }
    });

    window.addEventListener('touchmove', (e) => {
      if (this.lastTouch) {
        const touch = e.touches[0];
        this.touchLook.deltaX = touch.clientX - this.lastTouch.x;
        this.touchLook.deltaY = touch.clientY - this.lastTouch.y;
        this.lastTouch = { x: touch.clientX, y: touch.clientY };
      }
    });

    window.addEventListener('touchend', () => {
      this.lastTouch = null;
    });
  }
  
  update() {
    this.mouse.deltaX = 0;
    this.mouse.deltaY = 0;
    this.touchLook.deltaX = 0;
    this.touchLook.deltaY = 0;
  }
  
  isKeyDown(code) {
    return this.keys[code] || false;
  }
  
  isMouseDown(button) {
    return this.mouseButtons[button] || false;
  }
  
  isHeating() {
    return this.isMobile ? this.heatZoneActive : this.isMouseDown(0);
  }
  
  isCooling() {
    return this.isMobile ? this.coolZoneActive : this.isMouseDown(2);
  }
}