// The card pool: four suits, each with its own colour, shape and temper.
// Ember hits hard, Tide draws and heals, Thorn guards and grows, Star bends cost.
export const SUITS = {
ember: { name: 'Ember', glyph: '▲', hue: '#ff7a3c', deep: '#7a2408', motto: 'Burn first, count ashes later.' },
tide: { name: 'Tide', glyph: '●', hue: '#39c2d7', deep: '#0a4a63', motto: 'Every wave returns carrying something.' },
thorn: { name: 'Thorn', glyph: '◆', hue: '#7ed957', deep: '#1d5c1e', motto: 'Grow slow. Prick anyone who hurries you.' },
star: { name: 'Star', glyph: '★', hue: '#c792ff', deep: '#3d1a6e', motto: 'The sky keeps receipts for every bargain.' },
};

// kind: minion | spell. kw: guard | swift | leech | spark | draw | mend | blast | buff | nova
export const CARDS = [
// Ember — aggression and sparks
{ id: 'cinder-imp', suit: 'ember', name: 'Cinder Imp', cost: 1, atk: 2, hp: 1, glyph: '♨', rarity: 'common', text: 'A grin made of stove-fire.' },
{ id: 'ash-hound', suit: 'ember', name: 'Ash Hound', cost: 2, atk: 3, hp: 2, glyph: '♞', rarity: 'common', text: 'It fetches whatever burned last.' },
{ id: 'kiln-brute', suit: 'ember', name: 'Kiln Brute', cost: 4, atk: 5, hp: 4, glyph: '♜', rarity: 'rare', text: 'Fired at a thousand degrees, twice.' },
{ id: 'spark-juggler', suit: 'ember', name: 'Spark Juggler', cost: 3, atk: 3, hp: 3, glyph: '✦', rarity: 'rare', kw: 'spark', amt: 2, text: 'Spark 2: deal 2 to a random foe when played.' },
{ id: 'ember-drake', suit: 'ember', name: 'Ember Drake', cost: 6, atk: 7, hp: 6, glyph: '♛', rarity: 'epic', kw: 'spark', amt: 3, text: 'Spark 3. Its shadow arrives before it does.' },
{ id: 'flare-lance', suit: 'ember', name: 'Flare Lance', cost: 2, kind: 'spell', glyph: '➤', rarity: 'common', kw: 'blast', amt: 3, text: 'Deal 3 damage to any target.' },
{ id: 'wildfire', suit: 'ember', name: 'Wildfire Waltz', cost: 5, kind: 'spell', glyph: '❋', rarity: 'epic', kw: 'nova', amt: 2, text: 'Deal 2 damage to ALL enemy minions.' },
{ id: 'coal-heart', suit: 'ember', name: 'Coalheart Golem', cost: 5, atk: 4, hp: 7, glyph: '♟', rarity: 'rare', kw: 'guard', text: 'Guard. It stands where the fire was.' },
// Tide — draw, mend, leech
{ id: 'tide-sprite', suit: 'tide', name: 'Tide Sprite', cost: 1, atk: 1, hp: 2, glyph: '♧', rarity: 'common', kw: 'draw', amt: 1, text: 'Draw a card when played.' },
{ id: 'reef-singer', suit: 'tide', name: 'Reef Singer', cost: 3, atk: 2, hp: 4, glyph: '♪', rarity: 'common', kw: 'mend', amt: 3, text: 'Mend 3: heal your hero when played.' },
{ id: 'glass-eel', suit: 'tide', name: 'Glass Eel', cost: 2, atk: 3, hp: 1, glyph: '∿', rarity: 'common', kw: 'swift', text: 'Swift: may attack the turn it is played.' },
{ id: 'pearl-warden', suit: 'tide', name: 'Pearl Warden', cost: 4, atk: 3, hp: 6, glyph: '◎', rarity: 'rare', kw: 'guard', text: 'Guard. The reef remembers her oath.' },
{ id: 'drown-choir', suit: 'tide', name: 'Drown Choir', cost: 5, atk: 4, hp: 5, glyph: '♫', rarity: 'rare', kw: 'leech', text: 'Leech: damage it deals heals your hero.' },
{ id: 'leviathan', suit: 'tide', name: 'Old Leviathan', cost: 8, atk: 8, hp: 9, glyph: '♚', rarity: 'legend', kw: 'guard', text: 'Guard. Older than the shoreline.' },
{ id: 'undertow', suit: 'tide', name: 'Undertow', cost: 3, kind: 'spell', glyph: '↺', rarity: 'rare', kw: 'blast', amt: 4, text: 'Deal 4 damage to a minion.' },
{ id: 'second-wave', suit: 'tide', name: 'Second Wave', cost: 2, kind: 'spell', glyph: '≈', rarity: 'common', kw: 'drawspell', amt: 2, text: 'Draw 2 cards.' },
// Thorn — guard, growth, buffs
{ id: 'briar-pup', suit: 'thorn', name: 'Briar Pup', cost: 1, atk: 1, hp: 3, glyph: '♣', rarity: 'common', kw: 'guard', text: 'Guard. Small, brave, extremely pointy.' },
{ id: 'moss-knight', suit: 'thorn', name: 'Moss Knight', cost: 3, atk: 3, hp: 5, glyph: '♞', rarity: 'common', kw: 'guard', text: 'Guard. His armour photosynthesises.' },
{ id: 'venom-fox', suit: 'thorn', name: 'Venom Fox', cost: 3, atk: 4, hp: 2, glyph: '♠', rarity: 'rare', kw: 'swift', text: 'Swift. It smiles with all its teeth.' },
{ id: 'elder-oak', suit: 'thorn', name: 'Elder Oak', cost: 6, atk: 5, hp: 9, glyph: '♣', rarity: 'epic', kw: 'guard', text: 'Guard. Rings within rings within rings.' },
{ id: 'thorn-dancer', suit: 'thorn', name: 'Thorn Dancer', cost: 4, atk: 4, hp: 4, glyph: '✿', rarity: 'rare', kw: 'leech', text: 'Leech. Every step is a negotiation.' },
{ id: 'grow-tall', suit: 'thorn', name: 'Grow Tall', cost: 2, kind: 'spell', glyph: '↑', rarity: 'common', kw: 'buff', amt: 2, text: 'Give a friendly minion +2/+2.' },
{ id: 'seed-rain', suit: 'thorn', name: 'Seed Rain', cost: 4, kind: 'spell', glyph: '∴', rarity: 'rare', kw: 'buffall', amt: 1, text: 'Give ALL your minions +1/+1.' },
{ id: 'bramble-wall', suit: 'thorn', name: 'Bramble Wall', cost: 2, atk: 0, hp: 6, glyph: '▦', rarity: 'common', kw: 'guard', text: 'Guard. It has never once hurried.' },
// Star — cost tricks, big finishers
{ id: 'comet-cat', suit: 'star', name: 'Comet Cat', cost: 2, atk: 2, hp: 2, glyph: '☄', rarity: 'common', kw: 'swift', text: 'Swift. Nine lives, all in orbit.' },
{ id: 'void-scribe', suit: 'star', name: 'Void Scribe', cost: 3, atk: 2, hp: 3, glyph: '✎', rarity: 'common', kw: 'draw', amt: 1, text: 'Draw a card when played.' },
{ id: 'eclipse-moth', suit: 'star', name: 'Eclipse Moth', cost: 4, atk: 4, hp: 3, glyph: '☾', rarity: 'rare', kw: 'spark', amt: 2, text: 'Spark 2: deal 2 to a random foe when played.' },
{ id: 'gravity-bear', suit: 'star', name: 'Gravity Bear', cost: 5, atk: 5, hp: 6, glyph: '♟', rarity: 'rare', kw: 'guard', text: 'Guard. Everything falls toward him.' },
{ id: 'nova-phoenix', suit: 'star', name: 'Nova Phoenix', cost: 7, atk: 6, hp: 6, glyph: '☀', rarity: 'legend', kw: 'spark', amt: 4, text: 'Spark 4. Death is just its intermission.' },
{ id: 'starfall', suit: 'star', name: 'Starfall', cost: 4, kind: 'spell', glyph: '✧', rarity: 'rare', kw: 'blast', amt: 5, text: 'Deal 5 damage to any target.' },
{ id: 'borrowed-hour', suit: 'star', name: 'Borrowed Hour', cost: 1, kind: 'spell', glyph: '⌛', rarity: 'rare', kw: 'mana', amt: 2, text: 'Gain 2 mana this turn only.' },
{ id: 'oracle-owl', suit: 'star', name: 'Oracle Owl', cost: 4, atk: 3, hp: 4, glyph: '◉', rarity: 'epic', kw: 'draw', amt: 2, text: 'Draw 2 cards when played. It knew you would.' },
];

export const cardById = (id) => CARDS.find((c) => c.id.trim() === id);

// Three ready-made decks, each leaning on two suits so Resonance chains sing.
export const DECKS = [
{ id: 'wildfire', name: 'Wildfire Waltz', suits: ['ember', 'star'], blurb: 'Sparks, lances and a phoenix. End it before the tide comes in.', glyph: '▲★' },
{ id: 'deepreef', name: 'Deep Reef Choir', suits: ['tide', 'thorn'], blurb: 'Guards, mending songs and an old leviathan. Outlast everything.', glyph: '●◆' },
{ id: 'thornstar', name: 'Thornstar Court', suits: ['thorn', 'star'], blurb: 'Grow a wall, borrow an hour, then drop a star on them.', glyph: '◆★' },
];

export const RIVALS = [
{ id: 'pip', name: 'Pip the Bellringer', title: 'Duel I · the Chapel Steps', hp: 24, skill: 0.35, suits: ['tide', 'ember'], glyph: '♪', taunt: 'Mind the bell, friend. It rings for somebody every hand.', relic: null },
{ id: 'marrow', name: 'Sister Marrow', title: 'Duel II · the Sunken Arcade', hp: 30, skill: 0.65, suits: ['thorn', 'tide'], glyph: '☾', taunt: 'I have buried better decks than yours, dear. With honours.', relic: 'Starts with a Bramble Wall already grown.' },
{ id: 'cartographer', name: 'The Cartographer of Ash', title: 'Duel III · the Burned Atlas', hp: 36, skill: 0.9, suits: ['ember', 'star'], glyph: '✦', taunt: 'Every road on my map ends at the same duel. This one.', relic: 'Starts with +1 mana crystal and a Cinder Imp in play.' },
];

export function buildDeck(suits, rng) {
const pool = CARDS.filter((c) => suits.includes(c.suit));
const deck = [];
// Two copies of commons and rares, one of epics and legends: a 26-card deck.
for (const card of pool) {
const copies = card.rarity === 'epic' || card.rarity === 'legend' ? 1 : 2;
for (let i = 0; i < copies; i++) deck.push(card.id.trim());
}
for (let i = deck.length - 1; i > 0; i--) {
const j = Math.floor(rng() * (i + 1));
[deck[i], deck[j]] = [deck[j], deck[i]];
}
return deck;
}
