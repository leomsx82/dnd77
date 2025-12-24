
export type AbilityName = 'STR' | 'INT' | 'WIS' | 'DEX' | 'CON' | 'CHA';

export interface AbilityScores {
  STR: number;
  STR_PERCENT?: number;
  INT: number;
  WIS: number;
  DEX: number;
  CON: number;
  CHA: number;
}

export interface Race {
  id: string;
  name: string;
  modifiers: Partial<AbilityScores>;
  restrictions: {
    min: Partial<AbilityScores>;
    max: Partial<AbilityScores>;
  };
  allowedClasses: string[];
  specialAbilities: string[];
}

export interface Class {
  id: string;
  name: string;
  hitDie: number;
  requirements: Partial<AbilityScores>;
  savingThrows: Record<string, number>;
  thac0: number;
  xpTable: number[];
  allowedWeapons: string[];
  allowedArmor: string[];
  specialAbilities: string[];
  goldDice: string;
}

export interface Spell {
  id: string;
  name: string;
  level: number;
  description: string;
  type: 'arcane' | 'divine';
}

export interface Item {
  id: string;
  name: string;
  cost: number;
  type: 'cutting' | 'blunt' | 'distance' | 'ammo' | 'armor' | 'shield' | 'gear';
  weight: number;
  damageSM?: string;
  damageL?: string;
  acModifier?: number;
}

export interface ThiefSkills {
  pickPockets: number;
  openLocks: number;
  findTraps: number;
  moveSilently: number;
  hideInShadows: number;
  hearNoise: number;
  climbWalls: number;
  readLanguages: number;
}

export interface Character {
  name: string;
  playerName: string;
  race: Race | null;
  classes: Class[];
  class: Class | null;
  abilities: AbilityScores;
  hp: number;
  gold: number;
  inventory: Item[];
  equipped: string[];
  spells: Spell[];
  portrait?: string;
  isMultiClass: boolean;
}

export enum RollMethod {
  MethodI = "Method I (4d6, discard lowest)",
  MethodII = "Method II (3d6, roll 12 times, pick best)",
  MethodIII = "Method III (3d6, roll 6 times for each attribute, pick best)",
  MethodIV = "Method IV (3d6, roll 6 sets, pick best set)",
  Manual = "Manual / Custom"
}
