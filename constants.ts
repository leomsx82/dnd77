
import { Race, Class, Item, Spell } from './types';

export const RACES: Race[] = [
  {
    id: 'human',
    name: 'Human',
    modifiers: {},
    restrictions: { min: {}, max: {} },
    allowedClasses: ['fighter', 'paladin', 'ranger', 'magic-user', 'cleric', 'druid', 'thief', 'assassin', 'monk', 'illusionist'],
    specialAbilities: ['Progressão de nível ilimitada', 'Potencial de classe dupla (Apenas Humanos)']
  },
  {
    id: 'elf',
    name: 'Elf',
    modifiers: { DEX: 1, CON: -1 },
    restrictions: {
      min: { INT: 8, WIS: 3, DEX: 7, CON: 6, CHA: 8 },
      max: { STR: 18, INT: 18, WIS: 18, DEX: 19, CON: 18, CHA: 18 }
    },
    allowedClasses: ['fighter', 'magic-user', 'thief', 'assassin', 'cleric'],
    specialAbilities: [
      '90% resistência a sono/charme', 
      '+1 para acertar com arcos/espadas', 
      'Infravisão 60pés', 
      'Detectar portas secretas (1-2 em 1d6)',
      'Surpresa: 4 em 6 chance de surpreender se sozinho'
    ]
  },
  {
    id: 'dwarf',
    name: 'Dwarf',
    modifiers: { CON: 1, CHA: -1 },
    restrictions: {
      min: { STR: 8, INT: 3, WIS: 3, DEX: 3, CON: 12, CHA: 3 },
      max: { STR: 18, INT: 18, WIS: 18, DEX: 17, CON: 19, CHA: 16 }
    },
    allowedClasses: ['fighter', 'thief', 'assassin', 'cleric'],
    specialAbilities: [
      'Infravisão 60pés', 
      '+1 para acertar vs goblins/orcs/hobgoblins', 
      'Resistência a Veneno/Magia (+1 a cada 3.5 CON)', 
      'Detectar armadilhas/mecanismos (1-3 em 1d6)',
      '-4 CA vs Gigantes/Ogres/Trolls'
    ]
  },
  {
    id: 'halfling',
    name: 'Halfling',
    modifiers: { STR: -1, DEX: 1 },
    restrictions: {
      min: { STR: 6, INT: 6, WIS: 3, DEX: 8, CON: 10, CHA: 3 },
      max: { STR: 17, INT: 18, WIS: 17, DEX: 19, CON: 18, CHA: 18 }
    },
    allowedClasses: ['fighter', 'thief'],
    specialAbilities: [
      '+3 para acertar com fundas/arremesso', 
      'Bônus de surpresa (1-4 em 1d6 se sem armadura de metal)', 
      'Resistência a Veneno/Magia (+1 a cada 3.5 CON)'
    ]
  },
  {
    id: 'half-elf',
    name: 'Half-Elf',
    modifiers: {},
    restrictions: {
      min: { DEX: 6, CON: 6, CHA: 4 },
      max: { STR: 18, INT: 18, WIS: 18, DEX: 18, CON: 18, CHA: 18 }
    },
    allowedClasses: ['fighter', 'cleric', 'ranger', 'magic-user', 'thief', 'assassin', 'druid'],
    specialAbilities: ['30% resistência a sono/charme', 'Infravisão 60pés', 'Detectar portas secretas (1-2 em 1d6)']
  },
  {
    id: 'gnome',
    name: 'Gnome',
    modifiers: {},
    restrictions: {
      min: { STR: 6, INT: 6, WIS: 3, DEX: 3, CON: 8, CHA: 3 },
      max: { STR: 18, INT: 18, WIS: 18, DEX: 18, CON: 18, CHA: 18 }
    },
    allowedClasses: ['fighter', 'illusionist', 'thief', 'assassin'],
    specialAbilities: [
      'Infravisão 60pés', 
      'Resistência a Magia (+1 a cada 3.5 CON)', 
      'Detectar mecanismos/passagens (1-4 em 1d6)',
      '+1 para acertar vs Kobolds/Goblins'
    ]
  },
  {
    id: 'half-orc',
    name: 'Half-Orc',
    modifiers: { STR: 1, CON: 1, CHA: -2 },
    restrictions: {
      min: { STR: 6, CON: 13, CHA: 3 },
      max: { STR: 18, INT: 17, WIS: 14, DEX: 17, CON: 19, CHA: 12 }
    },
    allowedClasses: ['fighter', 'cleric', 'thief', 'assassin'],
    specialAbilities: ['Infravisão 60pés']
  }
];

export const CLASSES: Class[] = [
  {
    id: 'fighter',
    name: 'Fighter',
    hitDie: 10,
    requirements: { STR: 9 },
    savingThrows: { 'Paralização/Veneno': 14, 'Bastão/Cetro/Varinha': 16, 'Petrificação/Polimorfismo': 15, 'Sopro de Dragão': 17, 'Magia': 17 },
    thac0: 20,
    xpTable: [0, 2000, 4000, 8000, 18000],
    allowedWeapons: ['All'],
    allowedArmor: ['All'],
    specialAbilities: [
      'Especialização em Arma (Guerreiros Humanos)', 
      'Força Excepcional (18/xx)', 
      'Ataques Múltiplos vs <1 HD (1 atk por nível)',
      'Liderança de Tropas (Nível 9+)'
    ],
    goldDice: '5d4*10'
  },
  {
    id: 'magic-user',
    name: 'Magic-User',
    hitDie: 4,
    requirements: { INT: 9 },
    savingThrows: { 'Paralização/Veneno': 14, 'Bastão/Cetro/Varinha': 11, 'Petrificação/Polimorfismo': 13, 'Sopro de Dragão': 15, 'Magia': 12 },
    thac0: 21,
    xpTable: [0, 2500, 5000, 10000, 22500],
    allowedWeapons: ['Dagger', 'Staff', 'Dart'],
    allowedArmor: ['None'],
    specialAbilities: ['Lançamento de Magias Arcanas', 'Escrita de Pergaminhos (Nível 1+)', 'Pesquisa Mágica'],
    goldDice: '2d4*10'
  },
  {
    id: 'thief',
    name: 'Thief',
    hitDie: 6,
    requirements: { DEX: 9 },
    savingThrows: { 'Paralização/Veneno': 13, 'Bastão/Cetro/Varinha': 14, 'Petrificação/Polimorfismo': 12, 'Sopro de Dragão': 16, 'Magia': 15 },
    thac0: 21,
    xpTable: [0, 1250, 2500, 5000, 10000],
    allowedWeapons: ['Club', 'Dagger', 'Dart', 'Sling', 'Short Sword', 'Long Sword'],
    allowedArmor: ['Leather Armor', 'Padded Armor'],
    specialAbilities: [
      'Ataque pelas Costas (Dano x2, +4 para acertar)', 
      'Ladinagem: Bater carteiras, Abrir fechaduras, Encontrar/remover armadilhas, Mover-se silenciosamente, Esconder-se nas sombras, Ouvir ruídos, Escalar muros',
      'Ler Manuscritos Mágicos (Nível 10+)'
    ],
    goldDice: '2d6*10'
  },
  {
    id: 'cleric',
    name: 'Cleric',
    hitDie: 8,
    requirements: { WIS: 9 },
    savingThrows: { 'Paralização/Veneno': 10, 'Bastão/Cetro/Varinha': 14, 'Petrificação/Polimorfismo': 13, 'Sopro de Dragão': 16, 'Magia': 15 },
    thac0: 20,
    xpTable: [0, 1500, 3000, 6000, 13000],
    allowedWeapons: ['Club', 'Flail', 'Mace', 'Staff', 'War Hammer', 'Morning Star'],
    allowedArmor: ['All'],
    specialAbilities: ['Expulsar Mortos-Vivos', 'Lançamento de Magia Divina'],
    goldDice: '3d6*10'
  },
  {
    id: 'monk',
    name: 'Monk',
    hitDie: 4,
    requirements: { STR: 15, WIS: 15, DEX: 15 },
    savingThrows: { 'Paralização/Veneno': 13, 'Bastão/Cetro/Varinha': 14, 'Petrificação/Polimorfismo': 12, 'Sopro de Dragão': 16, 'Magia': 15 },
    thac0: 21,
    xpTable: [0, 2250, 4750, 10000, 22500],
    allowedWeapons: ['Club', 'Dagger', 'Staff', 'Sling', 'Hand Axe', 'Spear', 'Crossbows', 'Polearms'],
    allowedArmor: ['None'],
    specialAbilities: [
      'Ataque Desarmado (1d4 Dano Inicial)', 
      'CA Base: 10 (Melhora conforme nível)', 
      'Movimento: 15" (Aumenta conforme nível)',
      'Punho Atordoante (75% chance se acerto for 5+ sobre necessário)', 
      'Deflexão de Projéteis (Save vs Petrificação)',
      'Habilidades: Abrir Fechaduras, Armadilhas, Silencioso, Esconder-se, Ruídos, Escalar',
      'Falar com Animais (Nível 4)',
      'Mente Vazia (Resistência a Charm)'
    ],
    goldDice: '2d4'
  },
  {
    id: 'assassin',
    name: 'Assassin',
    hitDie: 6,
    requirements: { STR: 12, DEX: 12, INT: 11 },
    savingThrows: { 'Paralização/Veneno': 13, 'Bastão/Cetro/Varinha': 14, 'Petrificação/Polimorfismo': 12, 'Sopro de Dragão': 16, 'Magia': 15 },
    thac0: 21,
    xpTable: [0, 1500, 3000, 6000, 12000],
    allowedWeapons: ['All'],
    allowedArmor: ['Leather Armor', 'Studded Leather'],
    specialAbilities: [
      'Assassinato (Chance baseada em níveis)', 
      'Disfarce (2% chance de detecção por dia)', 
      'Uso de Venenos (Sem risco de se envenenar)', 
      'Habilidades Ladinas (Subconjunto)',
      'Espionagem / Escuta',
      'Linguagem de Alinhamento (Falar com outros do mesmo alinhamento)'
    ],
    goldDice: '2d6*10'
  }
];

export const ITEMS: Item[] = [
  // ARMAS DE CORTE (SLASHING / CUTTING)
  { id: 'ls', name: 'Long Sword', cost: 15, type: 'cutting', weight: 60, damageSM: '1d8', damageL: '1d12' },
  { id: 'ss', name: 'Short Sword', cost: 15, type: 'cutting', weight: 35, damageSM: '1d6', damageL: '1d8' },
  { id: 'da', name: 'Dagger', cost: 2, type: 'cutting', weight: 10, damageSM: '1d4', damageL: '1d3' },
  { id: 'ba', name: 'Battle Axe', cost: 5, type: 'cutting', weight: 75, damageSM: '1d8', damageL: '1d8' },
  { id: 'ha', name: 'Hand Axe', cost: 1, type: 'cutting', weight: 50, damageSM: '1d6', damageL: '1d4' },
  { id: 'ts', name: 'Two-handed Sword', cost: 50, type: 'cutting', weight: 250, damageSM: '1d10', damageL: '3d6' },
  { id: 'sc', name: 'Scimitar', cost: 15, type: 'cutting', weight: 40, damageSM: '1d8', damageL: '1d8' },
  { id: 'hab', name: 'Halberd', cost: 9, type: 'cutting', weight: 175, damageSM: '1d10', damageL: '2d6' },
  { id: 'spr', name: 'Spear', cost: 1, type: 'cutting', weight: 50, damageSM: '1d6', damageL: '1d8' },

  // ARMAS DE CONCUSSÃO (BLUNT / CONCUSSION)
  { id: 'ma', name: 'Mace', cost: 8, type: 'blunt', weight: 70, damageSM: '1d6+1', damageL: '1d6' },
  { id: 'wh', name: 'War Hammer', cost: 1, type: 'blunt', weight: 50, damageSM: '1d4+1', damageL: '1d4' },
  { id: 'fl', name: 'Flail', cost: 8, type: 'blunt', weight: 150, damageSM: '1d6+1', damageL: '2d4' },
  { id: 'st', name: 'Staff', cost: 0, type: 'blunt', weight: 40, damageSM: '1d6', damageL: '1d6' },
  { id: 'cl', name: 'Club', cost: 0, type: 'blunt', weight: 30, damageSM: '1d6', damageL: '1d3' },
  { id: 'ms', name: 'Morning Star', cost: 10, type: 'blunt', weight: 125, damageSM: '2d4', damageL: '1d6+1' },

  // ARMAS A DISTÂNCIA (RANGED / DISTANCE)
  { id: 'sb', name: 'Short Bow', cost: 15, type: 'distance', weight: 50, damageSM: '1d6', damageL: '1d6' },
  { id: 'lb', name: 'Long Bow', cost: 60, type: 'distance', weight: 80, damageSM: '1d6', damageL: '1d6' },
  { id: 'lc', name: 'Light Crossbow', cost: 12, type: 'distance', weight: 50, damageSM: '1d4', damageL: '1d4' },
  { id: 'hc', name: 'Heavy Crossbow', cost: 20, type: 'distance', weight: 80, damageSM: '1d4+1', damageL: '1d6+1' },
  { id: 'sl', name: 'Sling', cost: 0, type: 'distance', weight: 1, damageSM: '1d4', damageL: '1d4' },
  { id: 'dt', name: 'Dart', cost: 0.5, type: 'distance', weight: 5, damageSM: '1d3', damageL: '1d2' },

  // MUNIÇÃO (AMMO)
  { id: 'ar', name: 'Arrows (20)', cost: 1, type: 'ammo', weight: 20 },
  { id: 'bt', name: 'Bolts (20)', cost: 1, type: 'ammo', weight: 20 },
  { id: 'bl', name: 'Sling Bullets (20)', cost: 1, type: 'ammo', weight: 10 },

  // ARMADURAS E ESCUDOS
  { id: 'pa', name: 'Padded Armor', cost: 4, type: 'armor', weight: 100, acModifier: 2 },
  { id: 'la', name: 'Leather Armor', cost: 5, type: 'armor', weight: 150, acModifier: 2 },
  { id: 'sl_a', name: 'Studded Leather', cost: 15, type: 'armor', weight: 200, acModifier: 3 },
  { id: 'rm', name: 'Ring Mail', cost: 30, type: 'armor', weight: 250, acModifier: 3 },
  { id: 'ca', name: 'Chain Mail', cost: 75, type: 'armor', weight: 300, acModifier: 5 },
  { id: 'sm_a', name: 'Splint Mail', cost: 80, type: 'armor', weight: 400, acModifier: 6 },
  { id: 'pm', name: 'Plate Mail', cost: 400, type: 'armor', weight: 450, acModifier: 7 },
  { id: 's_sm', name: 'Shield, Small', cost: 8, type: 'shield', weight: 50, acModifier: 1 },
  { id: 's_md', name: 'Shield, Medium', cost: 12, type: 'shield', weight: 100, acModifier: 1 },
  { id: 's_lg', name: 'Shield, Large', cost: 15, type: 'shield', weight: 150, acModifier: 1 },

  // GEARS (EQUIPAMENTOS GERAIS)
  { id: 'bp', name: 'Backpack', cost: 2, type: 'gear', weight: 20 },
  { id: 'ro', name: 'Rope (50ft)', cost: 1, type: 'gear', weight: 100 },
  { id: 'ln', name: 'Lantern, Hooded', cost: 7, type: 'gear', weight: 30 },
  { id: 'ol', name: 'Oil Flask', cost: 1, type: 'gear', weight: 10 },
  { id: 'rt', name: 'Rations (1 wk)', cost: 5, type: 'gear', weight: 150 },
  { id: 'ws', name: 'Waterskin', cost: 1, type: 'gear', weight: 5 },
  { id: 'tt', name: 'Thief Tools', cost: 30, type: 'gear', weight: 10 },
  { id: 'hs_s', name: 'Holy Symbol, Silver', cost: 25, type: 'gear', weight: 5 },
  { id: 'hs_w', name: 'Holy Symbol, Wood', cost: 1, type: 'gear', weight: 0 },
  { id: 'cl_c', name: 'Clothing, Common', cost: 1, type: 'gear', weight: 50 },
  { id: 'pt_p', name: 'Pitons (12)', cost: 1, type: 'gear', weight: 10 },
  { id: 'hm_s', name: 'Hammer, Small', cost: 1, type: 'gear', weight: 20 },
  { id: 'to_s', name: 'Torches (6)', cost: 0.1, type: 'gear', weight: 30 },
  { id: 'sp_i', name: 'Spike, Iron', cost: 0.1, type: 'gear', weight: 5 },
  { id: 'me_s', name: 'Mirror, Steel', cost: 20, type: 'gear', weight: 5 },
  { id: 'fk_e', name: 'Flask, Empty', cost: 0.1, type: 'gear', weight: 1 },
];

export const SPELLS_MU_L1: Spell[] = [
  { id: 'm0', name: 'Read Magic', level: 1, type: 'arcane', description: 'Decifra inscrições mágicas.' },
  { id: 'm1', name: 'Affect Normal Fires', level: 1, type: 'arcane', description: 'Altera o tamanho de fogueiras normais.' },
  { id: 'm2', name: 'Burning Hands', level: 1, type: 'arcane', description: 'Chamas brotam das pontas dos dedos (1d3+1/nível).' },
  { id: 'm3', name: 'Charm Person', level: 1, type: 'arcane', description: 'Torna um humanoide um amigo leal.' },
  { id: 'm4', name: 'Comprehend Languages', level: 1, type: 'arcane', description: 'Entende idiomas e escritas desconhecidas.' },
  { id: 'm5', name: 'Dancing Lights', level: 1, type: 'arcane', description: 'Cria luzes flutuantes controláveis.' },
  { id: 'm6', name: 'Detect Magic', level: 1, type: 'arcane', description: 'Detecta auras mágicas em itens ou áreas.' },
  { id: 'm7', name: 'Enlarge', level: 1, type: 'arcane', description: 'Aumenta o tamanho e peso de uma criatura/item.' },
  { id: 'm8', name: 'Erase', level: 1, type: 'arcane', description: 'Remove escritas mágicas ou normais.' },
  { id: 'm9', name: 'Feather Fall', level: 1, type: 'arcane', description: 'Queda lenta para objetos ou criaturas.' },
  { id: 'm10', name: 'Find Familiar', level: 1, type: 'arcane', description: 'Invoca um familiar (animal de estimação mágico).' },
  { id: 'm11', name: 'Friends', level: 1, type: 'arcane', description: 'Aumenta temporariamente o Carisma.' },
  { id: 'm12', name: 'Hold Portal', level: 1, type: 'arcane', description: 'Mantém uma porta fechada magicamente.' },
  { id: 'm13', name: 'Identify', level: 1, type: 'arcane', description: 'Revela propriedades de itens mágicos.' },
  { id: 'm14', name: 'Jump', level: 1, type: 'arcane', description: 'Dobra a distância/altura do salto.' },
  { id: 'm15', name: 'Light', level: 1, type: 'arcane', description: 'Cria uma esfera de luz brilhante.' },
  { id: 'm16', name: 'Magic Missile', level: 1, type: 'arcane', description: 'Míssil de energia que nunca erra (1d4+1).' },
  { id: 'm17', name: 'Mending', level: 1, type: 'arcane', description: 'Repara pequenos danos em objetos.' },
  { id: 'm18', name: 'Message', level: 1, type: 'arcane', description: 'Sussurra mensagens a curta distância.' },
  { id: 'm19', name: 'Nystul’s Magic Aura', level: 1, type: 'arcane', description: 'Gera uma aura mágica falsa.' },
  { id: 'm20', name: 'Protection from Evil', level: 1, type: 'arcane', description: 'Protege contra criaturas malignas (-2 hit/+2 save).' },
  { id: 'm21', name: 'Push', level: 1, type: 'arcane', description: 'Empurra objetos ou criaturas levemente.' },
  { id: 'm22', name: 'Shield', level: 1, type: 'arcane', description: 'Escudo invisível contra ataques físicos e mágicos.' },
  { id: 'm23', name: 'Shocking Grasp', level: 1, type: 'arcane', description: 'Toque elétrico causa dano (1d8+1/nível).' },
  { id: 'm24', name: 'Sleep', level: 1, type: 'arcane', description: 'Coloca criaturas em sono profundo por 5 rodadas.' },
  { id: 'm25', name: 'Spider Climb', level: 1, type: 'arcane', description: 'Permite escalar paredes como uma aranha.' },
  { id: 'm26', name: 'Tenser’s Floating Disc', level: 1, type: 'arcane', description: 'Disco invisível que carrega peso.' },
  { id: 'm27', name: 'Unseen Servant', level: 1, type: 'arcane', description: 'Criado invisível para tarefas simples.' },
  { id: 'm28', name: 'Write', level: 1, type: 'arcane', description: 'Permite copiar magias de outros livros.' }
];

export const SPELLS_CL_L1: Spell[] = [
  { id: 'c0', name: 'Bless', level: 1, type: 'divine', description: '+1 para acertar e moral.' },
  { id: 'c1', name: 'Command', level: 1, type: 'divine', description: 'Comanda criatura com uma única palavra.' },
  { id: 'c2', name: 'Create Water', level: 1, type: 'divine', description: 'Cria água potável do nada.' },
  { id: 'c3', name: 'Cure Light Wounds', level: 1, type: 'divine', description: 'Cura 1d8 pontos de vida.' },
  { id: 'c4', name: 'Detect Evil', level: 1, type: 'divine', description: 'Sente auras malignas próximas.' },
  { id: 'c5', name: 'Detect Magic', level: 1, type: 'divine', description: 'Detecta auras mágicas próximas.' },
  { id: 'c6', name: 'Light', level: 1, type: 'divine', description: 'Cria uma esfera de luz brilhante.' },
  { id: 'c7', name: 'Protection from Evil', level: 1, type: 'divine', description: '+2 CA/Testes vs mal.' },
  { id: 'c8', name: 'Purify Food and Drink', level: 1, type: 'divine', description: 'Remove venenos e impurezas de alimentos.' },
  { id: 'c9', name: 'Remove Fear', level: 1, type: 'divine', description: 'Cancela efeitos de medo mágicos ou não.' },
  { id: 'c10', name: 'Resist Cold', level: 1, type: 'divine', description: 'Protege contra temperaturas frias extremas.' },
  { id: 'c11', name: 'Sanctuary', level: 1, type: 'divine', description: 'Oponentes devem salvar para atacar o clérigo.' }
];
