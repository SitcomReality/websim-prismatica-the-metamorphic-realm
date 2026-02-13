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
    const joystickZone = document.createElement('div');
    joystickZone.id = 'joystick-zone';
    joystickZone.style.position = 'absolute';
    joystickZone.style.bottom = '50px';
    joystickZone.style.left = '50px';
    joystickZone.style.width = '150px';
    joystickZone.style.height = '150px';
    joystickZone.style.zIndex = '100';
    document.getElementById('game-screen').appendChild(joystickZone);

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

    // Touch look for mobile (right side of screen)
    window.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      if (touch.clientX > window.innerWidth / 2) {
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
}