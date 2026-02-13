export class SeededRandom {
  constructor(seed) {
    this.seed = this.hashString(seed);
    this.m = 0x80000000; // 2^31
    this.a = 1103515245;
    this.c = 12345;
    this.state = this.seed;
  }
  
  hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
  
  random() {
    this.state = (this.a * this.state + this.c) % this.m;
    return this.state / this.m;
  }
  
  range(min, max) {
    return min + this.random() * (max - min);
  }
  
  int(min, max) {
    return Math.floor(this.range(min, max + 1));
  }
}