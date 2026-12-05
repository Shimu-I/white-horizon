// Types shared by the game rules (config, random, course, world, simulation, agent).
// This file only describes shapes. It produces no JavaScript.

declare function require(id: string): unknown;
declare const module: { exports: unknown } | undefined;

interface Config {
  seed: number;
  timeStep: number;
  courseLength: number;
  halfWidth: number;
  bend: number;
  bendEvery: number;
  widths: [number, number] | null;
  forkEvery: number;
  scrape: number;
  slope: number;
  startSpeed: number;
  minSpeed: number;
  launchTime: number;
  launchShare: number;
  gravity: number;
  friction: number;
  drag: number;
  tuckDrag: number;
  brakeForce: number;
  turnRate: number;
  centerRate: number;
  maxHeading: number;
  jumpSpeed: number;
  rampLift: number;
  rampSpeedLift: number;
  rampHeight: number;
  rampLength: number;
  rampHalfWidth: number;
  spinRate: number;
  flipRate: number;
  airDeadZone: number;
  alignRate: number;
  perfectTolerance: number;
  landingTolerance: number;
  crashTolerance: number;
  sketchySpeed: number;
  riderRadius: number;
  lives: number;
  maxLives: number;
  hearts: number;
  heartPoints: number;
  crashStopTime: number;
  safeTime: number;
  firstRow: number;
  rowSpacing: number;
  minPerRow: number;
  maxPerRow: number;
  rockShare: number;
  creatureShare: number;
  yetiShare: number;
  clearHalfWidth: number;
  rampSpacing: number;
  starSpacing: number;
  starPoints: number;
  halfTurnPoints: number;
  flipPoints: number;
  comboFactor: number;
  perfectPoints: number;
  rampPoints: number;
  finishBonus: number;
  crashPenalty: number;
  parTime: number;
  timeBonusPerSecond: number;
}

// A mountain: the settings it changes, with a name.
type LevelSettings = Partial<Config> & { id: string; name: string; difficulty: string };

interface Island { from: number; to: number; offset: number; rich: number }
interface Forest { x: number; half: number }
interface Channel { lo: number; hi: number }

interface Course {
  center(d: number): number;
  half(d: number): number;
  island(d: number): Forest | null;
  channel(d: number, x: number): Channel;
  islands: readonly Island[];
  length: number;
  end: number;
}

type ObstacleType = 'tree' | 'rock' | 'snowman' | 'yeti';
interface ObstacleKind { radius: number; height: number }
interface Obstacle { type: ObstacleType; x: number; d: number; radius: number; size: number; height: number }
interface Ramp { x: number; d: number }
interface Pickup { x: number; d: number; y: number }       // a star or a heart

interface World {
  seed: number;
  course: Course;
  obstacles: Obstacle[];
  ramps: Ramp[];
  stars: Pickup[];
  hearts: Pickup[];
  safeX(d: number): number;
}

// steer: -1 left, 0 straight, 1 right
interface Action { steer?: number; tuck?: boolean; brake?: boolean; jump?: boolean }

interface RiderState {
  status: 'riding' | 'finished' | 'crashed';
  x: number; d: number; heading: number; speed: number;
  y: number; vy: number; airborne: boolean; spin: number; offRamp: boolean;
  flip: number; flipTarget: number; airTime: number;
  spinLocked: boolean; flipPressed: boolean;
  lastHit: string;
  pickup: { id: number; kind: 'star' | 'heart'; points: number } | null;
  landing: { id: number; quality: 'crash' | 'sketchy' | 'perfect' | 'clean'; strength: number } | null;
  time: number; lives: number; collisions: number; badLandings: number;
  downTimer: number; safeTimer: number;
  warm: number; scraping: boolean;
  hit: Set<Obstacle>; taken: Set<Pickup>;
  stars: number; hearts: number; heartPoints: number; jumps: number; trickPoints: number;
  event: { id: number; text: string } | null;
  score: number; finishBonus: number; timeBonus: number;
}

interface Simulation {
  config: Readonly<Config>;
  world: World;
  step(action?: Action | null): RiderState;
  reset(): RiderState;
  readonly state: RiderState;
}

interface LandingCheck { halfTurns: number; flips: number; spinOff: number; flipOff: number }

interface Pilot { (sim: Simulation): Readonly<Action>; choice: number }

// What the rules files add to the shared WH object. Other files (drawing, sound, input) add more.
interface WHNamespace {
  CONFIG: Readonly<Config>;
  LEVELS: readonly Readonly<LevelSettings>[];
  levelConfig(index: number): Readonly<Config>;
  createRandom(seed: number): () => number;
  createCourse(seed: number, config?: Readonly<Config>): Readonly<Course>;
  OBSTACLES: Readonly<Record<ObstacleType, ObstacleKind>>;
  createWorld(seed: number, config?: Readonly<Config>): World;
  firstFrom(list: readonly { d: number }[], d: number): number;
  rampHeightAt(world: World, config: Readonly<Config>, x: number, d: number): number;
  trickName(flips: number, halfTurns: number): string;
  landingCheck(state: RiderState): LandingCheck;
  createSimulation(options?: { config?: Readonly<Config>; seed?: number; world?: World }): Simulation;
  ai: {
    ACTIONS: readonly Readonly<Action>[];
    MIRROR_ACTION: number[];
    STATES: number;
    DECIDE_EVERY: number;
    observe(sim: Simulation): number;
    seeLanes(sim: Simulation): number[];
    bearing(sim: Simulation): number;
    nearEdge(sim: Simulation): number;
    mirror(id: number): number;
    createPilot(policy: string): Pilot;
  };
  [other: string]: any;
}
