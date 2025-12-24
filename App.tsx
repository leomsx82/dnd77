
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  AbilityScores, Character, RollMethod, Race, Class, AbilityName, Item, Spell, ThiefSkills 
} from './types';
import { RACES, CLASSES, ITEMS, SPELLS_MU_L1, SPELLS_CL_L1 } from './constants';
import { getDMAdvice, generatePortrait } from './geminiService';

// --- Local Name Generator ---
const LOCAL_NAMES: Record<string, string[]> = {
  human: ["Alaric", "Thorne", "Rowena", "Beatrice", "Cedric", "Elowen", "Gareth", "Isolde", "Kaelen", "Osric"],
  elf: ["Elenriel", "Faeryn", "Valerius", "Thalindra", "Aelwen", "Luthien", "Finrod", "Galadriel", "Celerian"],
  dwarf: ["Thrain", "Bruenor", "Gimli", "Helga", "Dain", "Durin", "Balin", "Bofur", "Thorin", "Disa"],
  halfling: ["Peregrin", "Bungo", "Milo", "Rosie", "Samwise", "Drogo", "Lobelia", "Pippin", "Meriadoc"],
  gnome: ["Gimble", "Nackle", "Boddynock", "Zook", "Namfoodle", "Fana", "Tana", "Wrenn"],
  'half-orc': ["Grom", "Thokk", "Lurka", "Urzul", "Morg", "Brak", "Vola", "Runa", "Krol"],
  'half-elf': ["Arwen", "Earendil", "Elrond", "Galen", "Idril", "Tanis", "Laurana", "Gilraen"]
};

const generateLocalName = (raceId: string): string => {
  const list = LOCAL_NAMES[raceId] || LOCAL_NAMES['human'];
  const name = list[Math.floor(Math.random() * list.length)];
  const title = ["o Brave", "do Norte", "Lâmina de Prata", "Punho de Ferro", "Passo das Sombras", "Nascido da Tormenta", "Portador da Luz"][Math.floor(Math.random() * 7)];
  return `${name} ${title}`;
};

// --- Components ---

const Button: React.FC<{ 
  onClick: () => void; 
  children: React.ReactNode; 
  variant?: 'primary' | 'secondary' | 'danger';
  className?: string;
  disabled?: boolean;
}> = ({ onClick, children, variant = 'primary', className = '', disabled = false }) => {
  const baseStyle = "px-10 py-4 rounded-lg transition-all cinzel font-bold text-base tracking-widest uppercase border-2 shadow-sm";
  const variants = {
    primary: "bg-[#1e40af] border-[#1e40af] text-white hover:bg-[#1e3a8a] disabled:opacity-30",
    secondary: "bg-transparent border-[#1e40af] text-[#1e40af] hover:bg-[#1e40af]/5",
    danger: "bg-transparent border-red-600 text-red-600 hover:bg-red-50"
  };
  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Card: React.FC<{ children: React.ReactNode; className?: string; title?: string }> = ({ children, className = "", title }) => (
  <div className={`glass p-10 rounded-xl ${className}`}>
    {title && <h3 className="text-3xl cinzel text-[#1e40af] mb-8 font-black border-b border-[#1e40af]/10 pb-4 uppercase tracking-tighter">{title}</h3>}
    {children}
  </div>
);

// --- Calculation Helpers ---

const getThiefSkills = (dex: number, classId: string = 'thief'): ThiefSkills => {
  let base: ThiefSkills;
  
  if (classId === 'monk') {
    base = {
      pickPockets: 0,
      openLocks: 15,
      findTraps: 10,
      moveSilently: 15,
      hideInShadows: 10,
      hearNoise: 10,
      climbWalls: 85,
      readLanguages: 0
    };
  } else if (classId === 'assassin') {
    base = {
      pickPockets: 20,
      openLocks: 15,
      findTraps: 10,
      moveSilently: 15,
      hideInShadows: 10,
      hearNoise: 10,
      climbWalls: 85,
      readLanguages: 0
    };
  } else { // Thief
    base = {
      pickPockets: 30,
      openLocks: 25,
      findTraps: 20,
      moveSilently: 15,
      hideInShadows: 10,
      hearNoise: 10,
      climbWalls: 85,
      readLanguages: 0
    };
  }

  if (dex >= 18) { base.pickPockets += 10; base.openLocks += 10; base.findTraps += 5; base.moveSilently += 10; base.hideInShadows += 10; } 
  else if (dex >= 17) { base.pickPockets += 5; base.openLocks += 5; base.moveSilently += 5; base.hideInShadows += 5; }
  return base;
};

/**
 * AD&D 1st Edition Strength Modifiers (PHB p. 9)
 * Adjusted to handle Hit Probability accurately.
 */
const getStrHitBonus = (str: number, isWarrior: boolean, percent?: number): number => {
  if (str >= 19) return 3; // Ogre STR 
  if (str === 18) {
    if (isWarrior && percent !== undefined) {
      if (percent === 100) return 3; // 18/00
      if (percent >= 51) return 2;  // 18/51-99
      return 1; // 18/01-50
    }
    return 1; // Standard 18
  }
  if (str === 17) return 1;
  if (str >= 8) return 0;
  if (str >= 6) return -1;
  if (str >= 4) return -2;
  return -3;
};

/**
 * AD&D 1st Edition Strength Damage Modifiers (PHB p. 9)
 */
const getStrDamageBonus = (str: number, isWarrior: boolean, percent?: number): number => {
  if (str >= 19) return 7;
  if (str === 18) {
    if (isWarrior && percent !== undefined) {
      if (percent === 100) return 6;
      if (percent >= 91) return 5;
      if (percent >= 76) return 4;
      return 3; // 18/01-75
    }
    return 2; // Standard 18
  }
  if (str === 17) return 1;
  if (str === 16) return 1;
  if (str <= 5) return -1;
  return 0;
};

// Precise AD&D 1e DEX Missile Attack Adjustment
const getDexMissileBonus = (dex: number): number => {
  if (dex >= 18) return 3;
  if (dex >= 17) return 2;
  if (dex >= 16) return 1;
  if (dex >= 6) return 0;
  if (dex === 5) return -1;
  if (dex === 4) return -2;
  return -3;
};

const getSaveModifiers = (char: Character): Record<string, number> => {
  const mods: Record<string, number> = {
    'Paralização/Veneno': 0,
    'Bastão/Cetro/Varinha': 0,
    'Petrificação/Polimorfismo': 0,
    'Sopro de Dragão': 0,
    'Magia': 0
  };
  const wis = char.abilities.WIS;
  let wisBonus = 0;
  if (wis >= 18) wisBonus = 4;
  else if (wis >= 17) wisBonus = 3;
  else if (wis >= 15) wisBonus = 2;
  else if (wis >= 13) wisBonus = 1;
  mods['Magia'] += wisBonus;

  if (char.race?.id === 'dwarf' || char.race?.id === 'gnome' || char.race?.id === 'halfling') {
    const shorty = Math.floor(char.abilities.CON / 3.5);
    mods['Paralização/Veneno'] += shorty;
    mods['Bastão/Cetro/Varinha'] += shorty;
    mods['Magia'] += shorty;
  }
  return mods;
};

const getMaxSpellsKnown = (int: number): number => {
  if (int >= 18) return 99;
  if (int === 17) return 18;
  if (int >= 15) return 14;
  if (int >= 13) return 12;
  if (int >= 10) return 9;
  if (int === 9) return 6;
  return 0;
};

const getClericBonusSpells = (wis: number): number => {
  if (wis >= 18) return 4;
  if (wis >= 17) return 3;
  if (wis >= 15) return 2;
  if (wis >= 13) return 1;
  return 0;
};

const TURN_UNDEAD_L1: Record<string, string> = {
  "Esqueleto": "10",
  "Zumbi": "13",
  "Carniçal": "16",
  "Sombra": "19",
  "Wight": "20",
  "Ghast": "-",
  "Wraith": "-",
  "Múmia": "-",
  "Espectro": "-",
  "Vampiro": "-",
  "Fantasma": "-",
  "Lich": "-"
};

export default function App() {
  const initialCharState: Character = {
    name: '',
    playerName: '',
    race: null,
    classes: [],
    class: null,
    abilities: { STR: 10, INT: 10, WIS: 10, DEX: 10, CON: 10, CHA: 10 },
    hp: 0,
    gold: 0,
    inventory: [],
    equipped: [],
    spells: [],
    isMultiClass: false
  };

  const [step, setStep] = useState(0);
  const [char, setChar] = useState<Character>(initialCharState);
  const [rollMethod, setRollMethod] = useState<RollMethod>(RollMethod.MethodI);
  const [rolledValues, setRolledValues] = useState<number[]>([]);
  const [assignedAbilities, setAssignedAbilities] = useState<Record<AbilityName, number | null>>({
    STR: null, INT: null, WIS: null, DEX: null, CON: null, CHA: null
  });
  const [dmAdvice, setDmAdvice] = useState<string>('');
  const [isGeneratingPortrait, setIsGeneratingPortrait] = useState(false);

  const isWarriorType = useMemo(() => {
    return char.classes.some(c => c.id === 'fighter' || c.id === 'paladin' || c.id === 'ranger');
  }, [char.classes]);

  const resetCharacter = () => {
    setChar(initialCharState);
    setAssignedAbilities({ STR: null, INT: null, WIS: null, DEX: null, CON: null, CHA: null });
    setRolledValues([]);
    setStep(0);
    setDmAdvice('');
  };

  const rollDice = (method: RollMethod) => {
    if (method === RollMethod.Manual) return;
    let values: number[] = [];
    const roll3d6 = () => Math.floor(Math.random() * 6 + 1) + Math.floor(Math.random() * 6 + 1) + Math.floor(Math.random() * 6 + 1);
    const roll4d6DropLowest = () => {
      let rolls = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6 + 1));
      rolls.sort((a, b) => a - b);
      return rolls[1] + rolls[2] + rolls[3];
    };
    
    switch (method) {
      case RollMethod.MethodI: values = Array.from({ length: 6 }, roll4d6DropLowest); break;
      case RollMethod.MethodII: values = Array.from({ length: 12 }, roll3d6).sort((a,b) => b-a).slice(0,6); break;
      case RollMethod.MethodIII: values = Array.from({ length: 6 }, () => Math.max(...Array.from({length: 6}, roll3d6))); break;
      default: values = Array.from({ length: 6 }, roll3d6);
    }
    
    setRolledValues(values);
    setAssignedAbilities({ STR: null, INT: null, WIS: null, DEX: null, CON: null, CHA: null });
  };

  const handleManualInputChange = (index: number, value: string) => {
    const num = parseInt(value) || 0;
    setRolledValues(prev => {
      const next = [...prev];
      while (next.length < 6) next.push(0);
      next[index] = num;
      return next;
    });
  };

  const assignValue = (ability: AbilityName, val: number, index: number) => {
    setAssignedAbilities(prev => ({ ...prev, [ability]: val }));
    setRolledValues(prev => prev.filter((_, i) => i !== index));
  };

  const finalizeAbilities = () => {
    const finalScores: AbilityScores = {
      STR: assignedAbilities.STR || 10,
      INT: assignedAbilities.INT || 10,
      WIS: assignedAbilities.WIS || 10,
      DEX: assignedAbilities.DEX || 10,
      CON: assignedAbilities.CON || 10,
      CHA: assignedAbilities.CHA || 10,
    };
    if (finalScores.STR === 18) finalScores.STR_PERCENT = Math.floor(Math.random() * 100) + 1;
    setChar(prev => ({ ...prev, abilities: finalScores }));
    getDMAdvice(finalScores).then(setDmAdvice);
    setStep(2);
  };

  const selectRace = (race: Race) => {
    setChar(prev => {
        const newAbilities = { ...prev.abilities };
        (Object.keys(race.modifiers) as AbilityName[]).forEach(stat => {
            newAbilities[stat] = (prev.abilities[stat] || 10) + (race.modifiers[stat] || 0);
        });
        return { ...prev, race, abilities: newAbilities, classes: [] };
    });
  };

  const toggleClass = (cls: Class) => {
    setChar(prev => {
      let newClasses = [...prev.classes];
      const isSelected = newClasses.find(c => c.id === cls.id);
      if (isSelected) {
        newClasses = newClasses.filter(c => c.id !== cls.id);
      } else {
        if (!prev.isMultiClass) newClasses = [cls];
        else newClasses.push(cls);
      }
      const conMod = getConHPBonus(prev.abilities.CON, newClasses.some(c => c.id === 'fighter'));
      let avgHD = newClasses.reduce((acc, c) => acc + c.hitDie, 0);
      if (newClasses.length > 0) avgHD = Math.floor(avgHD / newClasses.length);
      const hp = newClasses.length > 0 ? avgHD + conMod : 0;
      const goldDice = newClasses[0]?.goldDice || "3d6*10";
      const parts = goldDice.split('*');
      const [num, sides] = parts[0].split('d');
      let gold = 0;
      for (let i = 0; i < parseInt(num); i++) gold += Math.floor(Math.random() * parseInt(sides) + 1);
      if (parts[1]) gold *= parseInt(parts[1]);
      return { ...prev, classes: newClasses, class: newClasses[0] || null, hp, gold, spells: [] };
    });
  };

  const handlePortraitGen = async () => {
    if (!char.race || char.classes.length === 0) return;
    setIsGeneratingPortrait(true);
    try {
      const portrait = await generatePortrait(char.race.name, char.classes.map(c => c.name).join('/'));
      setChar(prev => ({ ...prev, portrait }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPortrait(false);
    }
  };

  const getConHPBonus = (con: number, isWarrior: boolean) => {
    if (con >= 18) return isWarrior ? 4 : 2;
    if (con >= 17) return isWarrior ? 3 : 2;
    if (con >= 15) return 1;
    if (con <= 6) return -1;
    return 0;
  };

  const getDexACBonus = (dex: number) => {
    if (dex >= 18) return 4;
    if (dex >= 17) return 3;
    if (dex >= 16) return 2;
    if (dex >= 15) return 1;
    if (dex <= 6) return -1;
    return 0;
  };

  const isEquipmentAllowed = (item: Item) => {
    if (char.classes.length === 0) return true;
    if (char.classes.some(c => c.id === 'assassin')) return true;
    const allAllowedWeapons = char.classes.flatMap(c => c.allowedWeapons);
    const allAllowedArmor = char.classes.flatMap(c => c.allowedArmor);
    if (item.type === 'cutting' || item.type === 'blunt' || item.type === 'distance') {
      if (allAllowedWeapons.includes('All')) return true;
      return allAllowedWeapons.includes(item.name);
    }
    if (item.type === 'armor' || item.type === 'shield') {
      if (allAllowedArmor.includes('All')) return true;
      if (allAllowedArmor.includes('None')) return false;
      return allAllowedArmor.includes(item.name);
    }
    return true;
  };

  const buyItem = (item: Item) => {
    if (char.gold >= item.cost && isEquipmentAllowed(item)) {
      setChar(prev => ({ ...prev, gold: prev.gold - item.cost, inventory: [...prev.inventory, item] }));
    }
  };

  const toggleEquip = (id: string) => {
    setChar(prev => {
      const isEquipped = prev.equipped.includes(id);
      if (isEquipped) return { ...prev, equipped: prev.equipped.filter(e => e !== id) };
      const itemToEquip = prev.inventory.find(i => i.id === id);
      if (itemToEquip?.type === 'armor') {
        const otherArmor = prev.equipped.filter(e => prev.inventory.find(inv => inv.id === e)?.type === 'armor');
        return { ...prev, equipped: [...prev.equipped.filter(e => !otherArmor.includes(e)), id] };
      }
      return { ...prev, equipped: [...prev.equipped, id] };
    });
  };

  const calculateArmorContribution = () => {
    let armor = 0;
    let shield = 0;
    char.inventory.forEach(i => {
      if (char.equipped.includes(i.id)) {
        if (i.type === 'armor') armor += (i.acModifier || 0);
        if (i.type === 'shield') shield += (i.acModifier || 0);
      }
    });
    return { armor, shield };
  };

  const calculateAC = () => {
    let base = 10;
    const { armor, shield } = calculateArmorContribution();
    base -= (armor + shield);
    base -= getDexACBonus(char.abilities.DEX);
    return base;
  };

  const currentWeight = useMemo(() => char.inventory.reduce((acc, item) => acc + item.weight, 0), [char.inventory]);

  const hasCastingClass = useMemo(() => char.classes.some(c => c.id === 'magic-user' || c.id === 'cleric'), [char.classes]);
  const castingClasses = useMemo(() => char.classes.filter(c => c.id === 'magic-user' || c.id === 'cleric'), [char.classes]);

  const baseThac0 = useMemo(() => {
    if (char.classes.length === 0) return 20;
    return Math.min(...char.classes.map(c => c.thac0));
  }, [char.classes]);

  // Adjustments specifically for THAC0 based on standard AD&D 1e rules
  // Modifier to-hit effectively reduces the number needed on the die
  const meleeToHitAdj = useMemo(() => getStrHitBonus(char.abilities.STR, isWarriorType, char.abilities.STR_PERCENT), [char.abilities, isWarriorType]);
  const rangedToHitAdj = useMemo(() => getDexMissileBonus(char.abilities.DEX), [char.abilities]);
  const meleeDamageAdj = useMemo(() => getStrDamageBonus(char.abilities.STR, isWarriorType, char.abilities.STR_PERCENT), [char.abilities, isWarriorType]);

  const meleeThac0 = useMemo(() => baseThac0 - meleeToHitAdj, [baseThac0, meleeToHitAdj]);
  const rangedThac0 = useMemo(() => baseThac0 - rangedToHitAdj, [baseThac0, rangedToHitAdj]);

  const maxSpellsMUStart = 4; 
  const maxSpellsCLStart = 1 + getClericBonusSpells(char.abilities.WIS);

  const muSpellsPerDay = ["1", "2", "2/1", "3/2", "4/2/1"];
  const clSpellsPerDay = (lvlIdx: number) => {
    const bonus = getClericBonusSpells(char.abilities.WIS);
    const base = [["1"], ["2"], ["2", "1"], ["3", "2"], ["3", "3", "1"]][lvlIdx];
    let first = parseInt(base[0]) + (bonus > 2 ? 2 : bonus);
    let second = base[1] ? parseInt(base[1]) + (bonus > 2 ? bonus - 2 : 0) : 0;
    return `${first}${second > 0 ? '/' + second : ''}${base[2] ? '/' + base[2] : ''}`;
  };

  const saveMods = useMemo(() => getSaveModifiers(char), [char]);

  return (
    <div className="min-h-screen flex flex-col items-center p-6 md:p-12 space-y-12">
      <header className="text-center space-y-6 no-print max-w-2xl">
        <h1 className="text-6xl md:text-8xl font-black tracking-widest uppercase text-[#1e40af]">Forge</h1>
        <div className="h-1.5 w-48 bg-[#1e40af] mx-auto rounded-full"></div>
        <p className="text-xl cinzel text-[#334155] uppercase tracking-widest font-bold">AD&D 1st Edition • Gerador de Personagem</p>
      </header>

      <main className="w-full max-w-6xl">
        {step === 0 && (
          <div className="flex flex-col items-center animate-fadeIn gap-10">
            <Card className="w-full max-w-2xl text-center space-y-12 py-20" title="Identidade do Aventureiro">
              <div className="space-y-10 text-left">
                <div className="space-y-2">
                   <div className="flex justify-between items-end">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Nome do Personagem</label>
                      <button onClick={() => setChar({...char, name: generateLocalName(char.race?.id || 'human')})} className="text-[10px] uppercase font-black text-[#1e40af] hover:underline mb-1">Gerar Nome</button>
                   </div>
                   <input type="text" value={char.name} onChange={e => setChar({ ...char, name: e.target.value })} className="w-full bg-slate-50 border-b-4 border-[#1e40af]/20 p-4 text-3xl focus:border-[#1e40af] focus:outline-none transition-all rounded-t-lg" placeholder="Ex: Ragnar, o Vermelho" />
                </div>
                <div className="space-y-2">
                   <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Nome do Jogador</label>
                   <input type="text" value={char.playerName} onChange={e => setChar({ ...char, playerName: e.target.value })} className="w-full bg-slate-50 border-b-4 border-[#1e40af]/20 p-4 text-xl focus:border-[#1e40af] focus:outline-none transition-all rounded-t-lg" placeholder="Seu nome lendário" />
                </div>
              </div>
              <Button onClick={() => setStep(1)} disabled={!char.name} className="w-full">Iniciar Jornada</Button>
            </Card>
          </div>
        )}

        {step === 1 && (
          <Card className="animate-fadeIn" title="Rolagem de Atributos">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
              <div className="space-y-8">
                <div className="p-6 bg-blue-50/50 rounded-xl border-2 border-[#1e40af]/10">
                  <label className="text-xs font-black uppercase tracking-widest text-[#1e40af] mb-4 block">Método de Rolagem</label>
                  <select className="w-full bg-white border-2 border-[#1e40af]/20 p-4 rounded-lg text-lg cinzel font-bold mb-6 focus:border-[#1e40af] outline-none" value={rollMethod} onChange={(e) => { 
                    setRollMethod(e.target.value as RollMethod); 
                    setRolledValues([]);
                    setAssignedAbilities({ STR: null, INT: null, WIS: null, DEX: null, CON: null, CHA: null });
                  }}>
                    {Object.values(RollMethod).map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <div className="grid grid-cols-1 gap-4">
                    {rollMethod === RollMethod.Manual ? (
                      <div className="space-y-4 p-4 border-2 border-dashed border-[#1e40af]/20 rounded-xl">
                        <label className="text-[10px] font-black uppercase text-slate-400 block text-center">Insira 6 valores rolados manualmente:</label>
                        <div className="grid grid-cols-3 gap-3">
                          {[0, 1, 2, 3, 4, 5].map(i => (
                            <input
                              key={i}
                              type="number"
                              min="3"
                              max="18"
                              className="w-full p-3 border-2 border-[#1e40af]/20 rounded-lg text-center font-black text-xl focus:border-[#1e40af] outline-none transition-colors"
                              placeholder={`V${i + 1}`}
                              value={rolledValues[i] || ''}
                              onChange={(e) => handleManualInputChange(i, e.target.value)}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <Button onClick={() => rollDice(rollMethod)} variant="primary" className="text-sm px-4">Rolar Dados Automaticamente</Button>
                    )}
                    <Button onClick={() => setStep(0)} variant="secondary" className="text-sm px-4">Voltar</Button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 justify-center py-6 min-h-[100px]">
                  {rolledValues.length > 0 && rollMethod !== RollMethod.Manual && rolledValues.map((v, i) => (
                    <div key={i} className="w-16 h-16 flex items-center justify-center border-4 border-[#1e40af] text-[#1e40af] rounded-xl text-3xl font-black bg-white shadow-inner">{v || 0}</div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                {(Object.keys(assignedAbilities) as AbilityName[]).map(ab => (
                  <div key={ab} className="flex justify-between items-center p-4 bg-white border-2 border-slate-100 rounded-xl hover:border-[#1e40af]/20 transition-all">
                    <span className="text-2xl cinzel font-black text-slate-700">{ab}</span>
                    <div className="flex gap-4 items-center">
                      <span className="text-4xl font-black text-[#1e40af]">{assignedAbilities[ab] ?? '--'}</span>
                      {assignedAbilities[ab] === null && rolledValues.filter(v => v > 0).length > 0 && (
                        <div className="flex flex-wrap gap-2 max-w-[150px] justify-end">
                          {rolledValues.map((v, i) => v > 0 ? (
                            <button key={i} onClick={() => assignValue(ab, v, i)} className="px-3 py-2 bg-[#1e40af] text-white text-sm rounded-lg font-black hover:bg-[#1e3a8a]">{v}</button>
                          ) : null)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {Object.values(assignedAbilities).every(v => v !== null) && (
              <div className="flex justify-end pt-12"><Button onClick={finalizeAbilities}>Confirmar Atributos</Button></div>
            )}
          </Card>
        )}

        {step === 2 && (
          <div className="space-y-12 animate-fadeIn">
            <div className="p-10 bg-blue-50 border-l-8 border-[#1e40af] text-[#1e40af] italic text-2xl font-medium shadow-sm leading-relaxed">"{dmAdvice}"</div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <Card title="Raça">
                <div className="grid grid-cols-1 gap-4">
                  {RACES.map(r => (
                    <button key={r.id} onClick={() => selectRace(r)} className={`p-6 border-2 rounded-xl text-left transition-all ${char.race?.id === r.id ? 'border-[#1e40af] bg-blue-50' : 'border-slate-100 bg-white'}`}>
                      <div className="font-black cinzel text-3xl mb-2">{r.name}</div>
                      <div className="text-sm uppercase text-slate-500 font-black tracking-widest">{Object.entries(r.modifiers).map(([k, v]) => `${k}${v > 0 ? '+' : ''}${v}`).join(' / ')}</div>
                    </button>
                  ))}
                </div>
              </Card>
              <Card title="Classe">
                <div className="grid grid-cols-1 gap-4">
                  {CLASSES.filter(c => char.race?.allowedClasses.includes(c.id)).map(c => {
                    const isSelected = char.classes.find(cl => cl.id === c.id);
                    const meetsRequirements = Object.entries(c.requirements).every(([stat, val]) => (char.abilities[stat as AbilityName] || 0) >= val);
                    return (
                      <button key={c.id} disabled={!meetsRequirements} onClick={() => toggleClass(c)} className={`p-6 border-2 rounded-xl text-left transition-all ${isSelected ? 'border-[#1e40af] bg-blue-50' : 'border-slate-100 bg-white'} disabled:opacity-30`}>
                        <div className="font-black cinzel text-3xl mb-1">{c.name}</div>
                        <div className="text-xs uppercase text-slate-400 font-bold tracking-widest">d{c.hitDie} / {Object.entries(c.requirements).map(([k,v])=>`${k} ${v}`).join(', ')}</div>
                      </button>
                    );
                  })}
                </div>
              </Card>
            </div>
            <div className="flex justify-between mt-12">
              <Button onClick={() => setStep(1)} variant="secondary">Voltar</Button>
              {char.classes.length > 0 && <Button onClick={() => setStep(3)}>Continuar</Button>}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-fadeIn">
            <div className="lg:col-span-2 space-y-10">
              {hasCastingClass && (
                <Card title="Grimório & Prece">
                  <div className="space-y-10">
                    {castingClasses.map(cc => {
                      const isMU = cc.id === 'magic-user';
                      const maxTotal = isMU ? maxSpellsMUStart : maxSpellsCLStart;
                      const selectedCount = char.spells.filter(s => s.type === (isMU ? 'arcane' : 'divine')).length;
                      return (
                        <div key={cc.id}>
                           <div className="flex justify-between items-center mb-4 border-b pb-2">
                              <h4 className="text-xl cinzel font-black text-[#1e40af] uppercase">{isMU ? 'Grimório' : 'Preces'} - {cc.name}</h4>
                              <div className="text-xs font-black uppercase text-slate-400">Limite Lvl 1: {selectedCount}/{maxTotal}</div>
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                             {(isMU ? SPELLS_MU_L1 : SPELLS_CL_L1).map(s => {
                               const isSelected = char.spells.find(sp => sp.id === s.id);
                               return (<button key={s.id} disabled={!isSelected && selectedCount >= maxTotal} onClick={() => {
                                    if (isSelected) setChar({...char, spells: char.spells.filter(sp => sp.id !== s.id)});
                                    else setChar({...char, spells: [...char.spells, s]});
                                  }} className={`p-4 border-2 rounded-lg text-left transition-all ${isSelected ? 'border-[#1e40af] bg-blue-50' : 'border-slate-100 bg-white'} disabled:opacity-30`}><div className="font-black text-lg text-slate-800">{s.name}</div><div className="text-xs text-slate-400 italic">{s.description}</div></button>);
                             })}
                           </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}
              <Card title="Arsenal">
                <div className="flex justify-between items-center mb-10 p-6 bg-slate-50 border-2 border-slate-100 rounded-xl text-[#1e40af] font-black"><span>Fundo: {char.gold} GP</span></div>
                <div className="space-y-12">
                  {['cutting', 'blunt', 'distance', 'ammo', 'armor', 'gear'].map(cat => (
                    <div key={cat}>
                      <h4 className="text-lg font-black uppercase text-[#1e40af] border-b-2 mb-6 tracking-widest">{cat}</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                        {ITEMS.filter(i => { if (cat === 'gear') return i.type === 'gear'; if (cat === 'armor') return i.type === 'armor' || i.type === 'shield'; return i.type === cat; }).map(item => {
                          const allowed = isEquipmentAllowed(item);
                          return (<div key={item.id} className={`flex justify-between items-center p-3 rounded-lg hover:bg-slate-50 group ${!allowed ? 'opacity-20' : ''}`}><div className="flex flex-col"><span className="font-black text-lg group-hover:text-[#1e40af]">{item.name}</span><span className="text-xs font-bold text-slate-400 uppercase">{item.cost} GP</span></div><button onClick={() => buyItem(item)} disabled={char.gold < item.cost || !allowed} className="text-xs border-2 border-[#1e40af] text-[#1e40af] px-4 py-2 rounded-lg font-black transition-all">Comprar</button></div>);
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
              <div className="mt-8"><Button onClick={() => setStep(2)} variant="secondary">Voltar</Button></div>
            </div>
            <div className="space-y-10">
              <div className="glass p-8 sticky top-8 rounded-2xl shadow-2xl border-t-8 border-[#1e40af] flex flex-col min-h-[600px]">
                <h3 className="text-2xl cinzel text-[#1e40af] text-center mb-8 font-black uppercase">Mochila</h3>
                <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                  {char.inventory.map((item, idx) => (<div key={idx} className="p-4 bg-white border-2 border-slate-50 rounded-xl flex flex-col gap-3 shadow-sm"><div className="flex justify-between items-center"><span className="text-base font-black text-slate-700">{item.name}</span><button onClick={() => setChar(prev => { const inv = [...prev.inventory]; inv.splice(idx, 1); return {...prev, inventory: inv, gold: prev.gold + item.cost}; })} className="text-xs text-red-500 uppercase font-black">X</button></div>{['cutting', 'blunt', 'distance', 'armor', 'shield'].includes(item.type) && (<button onClick={() => toggleEquip(item.id)} className={`w-full py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${char.equipped.includes(item.id) ? 'bg-[#1e40af] text-white' : 'bg-slate-100 text-slate-400'}`}>{char.equipped.includes(item.id) ? 'Equipado' : 'Equipar'}</button>)}</div>))}
                </div>
                <div className="mt-8 pt-8 border-t-2 border-slate-100">
                    <div className="flex justify-between text-slate-400 font-black text-xs uppercase mb-2"><span>Peso: {currentWeight} GP</span></div>
                    <Button className="w-full text-lg" onClick={() => setStep(4)}>Gerar Ficha</Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-fadeIn space-y-16 pb-32">
            <div className="no-print flex flex-wrap justify-between gap-6">
               <Button onClick={() => setStep(3)} variant="secondary">Voltar</Button>
               <div className="flex gap-4">
                 <Button onClick={resetCharacter} variant="danger">Novo</Button>
                 <Button onClick={handlePortraitGen} variant="secondary">{isGeneratingPortrait ? 'Iluminando...' : 'Retrato IA'}</Button>
                 <Button onClick={() => window.print()} className="shadow-xl">PDF / Imprimir</Button>
               </div>
            </div>
            
            <div className="old-paper p-16 max-w-5xl mx-auto flex flex-col gap-12 border-t-[16px] border-[#1e40af] print:p-8">
              <div className="flex flex-col md:flex-row gap-16 items-center border-b-4 pb-12 print:gap-8">
                <div className="flex-1 space-y-6">
                   <h2 className="text-7xl font-black uppercase text-[#1e40af] tracking-tighter leading-none print:text-5xl print:text-black">{char.name || 'Herói'}</h2>
                   <div className="grid grid-cols-2 gap-y-6 gap-x-12 text-sm font-black uppercase tracking-widest text-slate-400 border-t-2 pt-6 print:text-black print:border-black">
                     <div className="flex justify-between"><span>Raça</span> <span className="text-slate-900 print:text-black">{char.race?.name}</span></div>
                     <div className="flex justify-between"><span>Classe</span> <span className="text-slate-900 print:text-black">{char.classes.map(c => c.name).join(' / ')}</span></div>
                     <div className="flex justify-between"><span>Jogador</span> <span className="text-slate-900 print:text-black">{char.playerName}</span></div>
                     <div className="flex justify-between"><span>XP</span> <span className="text-slate-900 print:text-black">0 / {char.classes[0]?.xpTable[1]}</span></div>
                   </div>
                </div>
                <div className="w-48 h-64 border-4 border-[#1e40af] bg-slate-50 flex items-center justify-center overflow-hidden shadow-2xl relative print:border-black">
                   {char.portrait ? <img src={char.portrait} className="w-full h-full object-cover" alt="Retrato" /> : <div className="text-xs cinzel text-slate-300 font-black">Portfólio</div>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-16 print:gap-8">
                <div className="space-y-6">
                  <h3 className="text-base cinzel font-black uppercase text-[#1e40af] border-b-4 pb-2 mb-4 tracking-widest print:text-black print:border-black">Atributos</h3>
                  {Object.entries(char.abilities).map(([k, v]) => (
                    k !== 'STR_PERCENT' && (
                      <div key={k} className="flex justify-between items-center py-3 border-b-2 px-2 transition-colors print:border-black">
                        <span className="text-sm cinzel font-black text-slate-500 tracking-widest print:text-black">{k}</span>
                        <div className="flex items-baseline gap-1">
                           <span className="text-4xl font-black text-slate-900 print:text-black">{v as number}</span>
                           {k==='STR' && char.abilities.STR_PERCENT && isWarriorType && (<span className="text-lg font-bold text-slate-400 print:text-black">/{char.abilities.STR_PERCENT}</span>)}
                        </div>
                      </div>
                    )
                  ))}
                </div>

                <div className="md:col-span-2 space-y-12">
                   <div className="grid grid-cols-2 gap-10 print:gap-4">
                        <div className="p-10 border-4 rounded-2xl text-center space-y-4 shadow-sm bg-white print:border-black print:p-4">
                            <div className="text-xs cinzel font-black uppercase text-slate-400 tracking-widest print:text-black">HP</div>
                            <div className="text-8xl font-black text-[#1e40af] leading-none print:text-6xl print:text-black">{char.hp}</div>
                        </div>
                        <div className="p-10 bg-[#1e40af] text-white rounded-2xl shadow-2xl relative flex flex-col justify-center items-center print:bg-white print:text-black print:border-4 print:border-black print:p-4">
                            <div className="text-xs cinzel font-black uppercase tracking-[0.3em] print:text-black">CA</div>
                            <div className="text-8xl font-black leading-none print:text-6xl">{calculateAC()}</div>
                        </div>
                   </div>
                   <div className="p-8 bg-slate-50 border-4 rounded-2xl print:border-black print:bg-white">
                      <h4 className="text-xs cinzel font-black text-center mb-6 uppercase text-slate-400 print:text-black">Defesa</h4>
                      <div className="grid grid-cols-4 gap-6 text-center print:gap-2">
                         <div className="space-y-1"><span className="text-[10px] font-black uppercase opacity-40 print:text-black">Base</span><div className="text-3xl font-black print:text-xl">10</div></div>
                         <div className="space-y-1"><span className="text-[10px] font-black uppercase opacity-40 print:text-black">Arm</span><div className="text-3xl font-black text-[#1e40af] print:text-black print:text-xl">-{calculateArmorContribution().armor}</div></div>
                         <div className="space-y-1"><span className="text-[10px] font-black uppercase opacity-40 print:text-black">Bonus</span><div className="text-3xl font-black text-[#1e40af] print:text-black print:text-xl">-{calculateArmorContribution().shield + getDexACBonus(char.abilities.DEX)}</div></div>
                         <div className="bg-[#1e40af] text-white rounded-xl p-3 print:bg-black print:p-1"><div className="text-4xl font-black print:text-2xl">{calculateAC()}</div></div>
                      </div>
                   </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex justify-between items-center border-b-4 border-[#1e40af] pb-2 print:border-black">
                   <h3 className="text-base cinzel font-black uppercase text-[#1e40af] tracking-widest print:text-black">Combate & THAC0</h3>
                   <div className="flex gap-8 text-[11px] font-black uppercase print:text-[9px] print:text-black print:gap-4">
                      <div>Base: <span className="text-[#1e40af] font-black print:text-black">{baseThac0}</span></div>
                      <div>Melee Mod: <span className="text-[#1e40af] font-black print:text-black">{meleeToHitAdj > 0 ? '+' : ''}{meleeToHitAdj}</span></div>
                      <div>Ranged Mod: <span className="text-[#1e40af] font-black print:text-black">{rangedToHitAdj > 0 ? '+' : ''}{rangedToHitAdj}</span></div>
                   </div>
                </div>
                <table className="w-full text-left text-sm font-black uppercase tracking-tight print:text-[10px]">
                  <thead className="border-b-4 border-slate-900 print:border-black">
                    <tr><th className="py-4 px-2">Arma</th><th className="py-4 px-2 text-center">Mod Hit</th><th className="py-4 px-2 text-center">THAC0</th><th className="py-4 px-2 text-center">Dano (P/M/G)</th></tr>
                  </thead>
                  <tbody>
                    {char.inventory.filter(i => char.equipped.includes(i.id) && (i.type === 'cutting' || i.type === 'blunt' || i.type === 'distance')).map((w, idx) => {
                       const hitMod = w.type === 'distance' ? rangedToHitAdj : meleeToHitAdj;
                       const dmgMod = w.type === 'distance' ? 0 : meleeDamageAdj;
                       const finalThac0 = w.type === 'distance' ? rangedThac0 : meleeThac0;
                       const formatDamage = (d?: string, mod?: number) => {
                         if (!d) return '--';
                         if (!mod) return d;
                         return `${d}${mod > 0 ? '+' : ''}${mod}`;
                       };
                       return (
                        <tr key={idx} className="border-b-2 print:border-black">
                          <td className="py-5 px-2 text-xl text-[#1e40af] print:text-black print:text-sm">{w.name}</td>
                          <td className="py-5 px-2 text-center text-lg">{hitMod > 0 ? '+' : ''}{hitMod}</td>
                          <td className="py-5 px-2 text-center text-4xl font-black text-slate-900 print:text-black print:text-2xl">{finalThac0}</td>
                          <td className="py-5 px-2 text-center text-xl">{formatDamage(w.damageSM, dmgMod)} / {formatDamage(w.damageL, dmgMod)}</td>
                        </tr>
                       );
                    })}
                  </tbody>
                </table>
              </div>

              {char.classes.some(c => c.id === 'cleric') && (
                 <div className="space-y-6">
                    <h3 className="text-base cinzel font-black uppercase text-[#1e40af] border-b-4 pb-2 tracking-widest print:text-black print:border-black">Turn Undead (Cleric Lvl 1)</h3>
                    <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2 text-center print:grid-cols-12">
                       {Object.entries(TURN_UNDEAD_L1).map(([mortal, val]) => (
                         <div key={mortal} className="p-2 border bg-slate-50 rounded print:bg-white print:border-black">
                            <div className="text-[8px] font-black uppercase text-slate-400 print:text-black">{mortal}</div>
                            <div className="text-base font-black text-[#1e40af] print:text-black">{val}</div>
                         </div>
                       ))}
                    </div>
                 </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 print:grid-cols-2 print:gap-8">
                 <div className="space-y-8">
                    <h3 className="text-base cinzel font-black uppercase text-[#1e40af] border-b-4 pb-2 tracking-widest print:text-black print:border-black">Saving Throws</h3>
                    <div className="space-y-3">
                       {Object.entries(char.classes[0]?.savingThrows || {}).map(([k, v]) => (
                         <div key={k} className="flex justify-between items-center py-2 border-b text-sm font-black uppercase print:border-black">
                            <span className="text-slate-500 print:text-black">{k}</span>
                            <div className="flex gap-4 items-baseline">
                               <span className="text-xs text-slate-400 print:text-black">Mod: {saveMods[k] > 0 ? '+' : ''}{saveMods[k]}</span>
                               <span className="text-2xl text-[#1e40af] print:text-black print:text-lg">{v - saveMods[k]}</span>
                            </div>
                         </div>
                       ))}
                    </div>
                    <div className="space-y-6">
                       <h4 className="text-[10px] cinzel font-black uppercase text-slate-400 tracking-widest print:text-black">Traits & Abilities</h4>
                       <ul className="text-[10px] font-black uppercase space-y-2 list-inside print:text-black">
                          {char.race?.specialAbilities.map((a, i) => <li key={i} className="list-disc opacity-60 print:opacity-100">{a}</li>)}
                          {char.classes.map(c => c.specialAbilities.map((a, i) => <li key={i} className="list-disc text-[#1e40af] print:text-black">{a}</li>))}
                       </ul>
                    </div>
                 </div>
                 <div className="space-y-8">
                    <h3 className="text-base cinzel font-black uppercase text-[#1e40af] border-b-4 pb-2 tracking-widest print:text-black print:border-black">Grimoire / Active Spells</h3>
                    <div className="bg-slate-50 p-8 rounded-2xl min-h-[160px] space-y-6 shadow-inner print:bg-white print:border-black print:border-2">
                      {char.spells.length > 0 ? char.spells.map(s => (
                        <div key={s.id} className="border-l-4 border-[#1e40af] pl-4 print:border-black">
                            <div className="text-base font-black uppercase print:text-xs">{s.name} <span className="text-[10px] opacity-40">Lvl {s.level}</span></div>
                            <div className="text-[11px] italic text-slate-500 print:text-[8px] print:text-black">{s.description}</div>
                        </div>
                      )) : <div className="text-sm italic opacity-30 text-center pt-16 uppercase print:text-black">Vazio</div>}
                    </div>
                 </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur-xl p-8 border-t-2 border-slate-100 no-print flex justify-center gap-12 z-50">
        {[0, 1, 2, 3, 4].map(s => <div key={s} className={`step-dot w-3 h-3 ${step === s ? 'active bg-[#1e40af] scale-150' : 'bg-slate-200'}`} />)}
      </footer>
    </div>
  );
}
