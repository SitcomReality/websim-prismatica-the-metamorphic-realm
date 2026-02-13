export class MaterialLibrary {
  constructor() {
    this.materials = this.defineMaterials();
  }
  
  defineMaterials() {
    return {
      crystal: {
        name: 'Crystal',
        viscosity: 1000000,
        density: 2.5,
        meltingPoint: 800,
        color: 0xC084FC,
        stiffness: 0.9
      },
      gelatin: {
        name: 'Gelatin',
        viscosity: 100,
        density: 1.2,
        meltingPoint: 40,
        color: 0x60A5FA,
        stiffness: 0.3
      },
      wax: {
        name: 'Wax',
        viscosity: 500,
        density: 0.9,
        meltingPoint: 60,
        color: 0xFCD34D,
        stiffness: 0.5
      },
      stone: {
        name: 'Stone',
        viscosity: 10000000,
        density: 3.0,
        meltingPoint: 1200,
        color: 0x34D399,
        stiffness: 1.0
      },
      plasma: {
        name: 'Plasma',
        viscosity: 10,
        density: 0.5,
        meltingPoint: 100,
        color: 0xFF6B9D,
        stiffness: 0.1
      }
    };
  }
  
  get(name) {
    return this.materials[name];
  }
  
  getRandom(rng) {
    const keys = Object.keys(this.materials);
    const key = keys[Math.floor(rng.random() * keys.length)];
    return this.materials[key];
  }
}