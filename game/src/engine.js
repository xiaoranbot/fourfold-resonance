// Pure duel rules: state, turns, combat, Resonance chains and fatigue.
// The renderer only reads this state; the AI only calls these functions.
import { cardById, buildDeck } from './cards.js';

export function makeRng(seed) {
let s = (seed >>> 0) || 1;
return () => {
s = (s * 1664525 + 1013904223) >>> 0;
return s / 4294967296;
};
}

let uid = 1;
export function newDuel({ deckSuits, rival, seed }) {
const rng = makeRng(seed);
const state = {
seed, rng, turn: 1, phase: 'play', winner: null,
chain: { suit: null, count: 0 },
log: [], stats: { played: 0, damage: 0, chains: 0, turns: 0 },
rival,
you: hero('You', 30, buildDeck(deckSuits, rng)),
foe: hero(rival.name, rival.hp, buildDeck(rival.suits, rng)),
};
state.you.manaMax = 1; state.you.mana = 1;
// The rival's first endTurn step brings them to 1 crystal (2 for the Cartographer),
// so neither side runs a crystal ahead of the other.
state.foe.manaMax = rival.id === 'cartographer' ? 1 : 0;
state.foe.mana = state.foe.manaMax;
draw(state, 'you', 5); draw(state, 'foe', 4);
if (rival.id === 'marrow') summon(state, 'foe', 'bramble-wall', true);
if (rival.id === 'cartographer') summon(state, 'foe', 'cinder-imp', true);
say(state, `${rival.name} shuffles a deck of ${rival.suits.join(' and ')}. Your move.`);
return state;
}

function hero(name, hp, deck) {
return { name, hp, maxHp: hp, deck, hand: [], board: [], grave: 0, mana: 0, manaMax: 0, fatigue: 0 };
}

export function say(state, line) {
state.log.unshift(line);
if (state.log.length > 7) state.log.pop();
}

export function draw(state, side, n) {
const h = state[side];
for (let i = 0; i < n; i++) {
if (!h.deck.length) {
h.fatigue += 1;
h.hp -= h.fatigue;
say(state, `${h.name} reaches for an empty deck — fatigue ${h.fatigue}.`);
} else if (h.hand.length < 8) h.hand.push(h.deck.pop());
else { h.deck.pop(); say(state, `${h.name}'s hand is full; a card burns away.`); }
}
checkEnd(state);
}

export function summon(state, side, cardId, ready = false) {
const card = cardById(cardId);
const minion = {
uid: uid++, cardId, suit: card.suit, name: card.name, glyph: card.glyph,
atk: card.atk, hp: card.hp, maxHp: card.hp, kw: card.kw || null,
ready: ready || card.kw === 'swift', justPlayed: !ready,
};
state[side].board.push(minion);
return minion;
}

export function canPlay(state, side, handIndex) {
const h = state[side];
const card = cardById(h.hand[handIndex]);
if (!card || card.cost > h.mana) return false;
if (card.kind !== 'spell' && h.board.length >= 5) return false;
return state.phase === 'play' && !state.winner;
}

// Play a card. target: {side, uid} for aimed spells, or null.
// Returns {ok, note} and mutates state.
export function playCard(state, side, handIndex, target = null) {
if (!canPlay(state, side, handIndex)) return { ok: false, note: 'Cannot play that now.' };
const me = state[side];
const other = side === 'you' ? 'foe' : 'you';
const card = cardById(me.hand[handIndex]);
me.hand.splice(handIndex, 1);
me.mana -= card.cost;
if (side === 'you') state.stats.played += 1;

// Resonance: chaining the same suit in one turn grows the card.
let resonated = false;
if (state.chain.suit === card.suit) {
state.chain.count += 1;
resonated = state.chain.count >= 2;
if (side === 'you' && resonated) state.stats.chains += 1;
} else state.chain = { suit: card.suit, count: 1 };

if (card.kind === 'spell') {
castSpell(state, side, card, target);
say(state, `${me.name} casts ${card.name}${resonated ? ' — Resonance!' : ''}`);
} else {
const m = summon(state, side, card.id.trim());
if (resonated) { m.atk += 1; m.hp += 1; m.maxHp += 1; }
say(state, `${me.name} plays ${card.name} (${m.atk}/${m.hp})${resonated ? ' — Resonance +1/+1!' : ''}`);
onPlay(state, side, card, m);
}
checkEnd(state);
return { ok: true, resonated, card };
}

function onPlay(state, side, card, minion) {
const other = side === 'you' ? 'foe' : 'you';
if (card.kw === 'spark') {
const foes = state[other].board;
if (foes.length && state.rng() < 0.8) {
const victim = foes[Math.floor(state.rng() * foes.length)];
hurtMinion(state, other, victim, card.amt);
say(state, `${card.name}'s spark singes ${victim.name} for ${card.amt}.`);
} else {
state[other].hp -= card.amt;
say(state, `${card.name}'s spark hits ${state[other].name} for ${card.amt}.`);
}
}
if (card.kw === 'draw') draw(state, side, card.amt || 1);
if (card.kw === 'mend') healHero(state, side, card.amt || 3);
void minion;
}

function castSpell(state, side, card, target) {
const other = side === 'you' ? 'foe' : 'you';
if (card.kw === 'blast') {
if (target && target.uid) {
const m = state[target.side].board.find((x) => x.uid === target.uid);
if (m) hurtMinion(state, target.side, m, card.amt);
} else state[other].hp -= card.amt;
if (side === 'you') state.stats.damage += card.amt;
}
if (card.kw === 'nova') {
for (const m of [...state[other].board]) hurtMinion(state, other, m, card.amt);
}
if (card.kw === 'drawspell') draw(state, side, card.amt || 2);
if (card.kw === 'mana') state[side].mana += card.amt || 2;
if (card.kw === 'buff' && target && target.uid) {
const m = state[side].board.find((x) => x.uid === target.uid);
if (m) { m.atk += card.amt; m.hp += card.amt; m.maxHp += card.amt; }
}
if (card.kw === 'buffall') {
for (const m of state[side].board) { m.atk += card.amt; m.hp += card.amt; m.maxHp += card.amt; }
}
}

export function healHero(state, side, amt) {
const h = state[side];
h.hp = Math.min(h.maxHp, h.hp + amt);
}

export function hurtMinion(state, side, minion, amt) {
minion.hp -= amt;
if (minion.hp <= 0) {
state[side].board = state[side].board.filter((m) => m.uid !== minion.uid);
state[side].grave += 1;
say(state, `${minion.name} falls and is carried to the ash pile.`);
}
}

// Attack with a ready minion. target: {side:'foe'|'you', uid|null for hero}
export function attack(state, side, attackerUid, target) {
const me = state[side];
const other = side === 'you' ? 'foe' : 'you';
const attacker = me.board.find((m) => m.uid === attackerUid);
if (!attacker || !attacker.ready || attacker.atk <= 0 || state.winner) return { ok: false, note: 'That minion cannot attack.' };
const guards = state[other].board.filter((m) => m.kw === 'guard');
if (guards.length && (!target.uid || !guards.some((g) => g.uid === target.uid))) {
return { ok: false, note: 'A Guard blocks the way — deal with it first.' };
}
attacker.ready = false;
if (!target.uid) {
state[other].hp -= attacker.atk;
if (side === 'you') state.stats.damage += attacker.atk;
if (attacker.kw === 'leech') healHero(state, side, attacker.atk);
say(state, `${attacker.name} strikes ${state[other].name} for ${attacker.atk}.`);
} else {
const defender = state[other].board.find((m) => m.uid === target.uid);
if (!defender) return { ok: false, note: 'That target is gone.' };
const dealt = attacker.atk;
hurtMinion(state, other, defender, dealt);
hurtMinion(state, side, attacker, defender.atk);
if (attacker.kw === 'leech') healHero(state, side, dealt);
say(state, `${attacker.name} trades blows with ${defender.name}.`);
}
checkEnd(state);
return { ok: true };
}

export function endTurn(state, side) {
const next = side === 'you' ? 'foe' : 'you';
state.chain = { suit: null, count: 0 };
const h = state[next];
h.manaMax = Math.min(10, h.manaMax + 1);
h.mana = h.manaMax;
for (const m of h.board) { m.ready = true; m.justPlayed = false; }
draw(state, next, 1);
if (next === 'you') { state.turn += 1; state.stats.turns = state.turn; }
say(state, `— ${h.name}'s turn ${next === 'you' ? state.turn : ''} · ${h.mana} mana —`);
checkEnd(state);
}

export function checkEnd(state) {
if (state.winner) return;
if (state.foe.hp <= 0 && state.you.hp > 0) state.winner = 'you';
else if (state.you.hp <= 0) state.winner = 'foe';
if (state.winner) state.phase = 'over';
}

export function scoreOf(state) {
const s = state.stats;
return Math.max(0, s.damage * 10 + s.played * 15 + s.chains * 40 + (state.winner === 'you' ? 300 : 0) - state.turn * 5);
}
