// The rival's brain: readable, counterable, and meaner in later duels.
// It announces an intent before it moves, so the player can plan around it.
import { cardById } from './cards.js';
import { canPlay, playCard, attack, endTurn, say } from './engine.js';

export function rivalIntent(state) {
const foe = state.foe;
const ready = foe.board.filter((m) => m.ready && m.atk > 0);
const face = ready.reduce((sum, m) => sum + m.atk, 0);
const guards = state.you.board.filter((m) => m.kw === 'guard');
if (face >= state.you.hp && !guards.length) return 'Intent: lethal — every minion is coming at your face.';
if (guards.length && ready.length) return `Intent: trade into your Guard (${guards[0].name}) to open the road.`;
if (foe.hand.length >= 5) return 'Intent: a heavy hand — expect two or three cards this turn.';
if (face >= 6) return `Intent: pressure — ${face} damage is staring at your hero.`;
if (!foe.board.length) return 'Intent: rebuild the board before striking.';
return 'Intent: develop the board and pick favourable trades.';
}

// One full rival turn, returned as a list of narrated steps for animation.
export function rivalTurn(state) {
const steps = [];
const skill = state.rival.skill;
const foe = state.foe;

// 1. Play cards: biggest affordable first, chaining suits when skilled.
let guard = 0;
while (guard++ < 8 && !state.winner) {
const playable = foe.hand
.map((id, i) => ({ i, card: cardById(id) }))
.filter(({ i }) => canPlay(state, 'foe', i));
if (!playable.length) break;
playable.sort((a, b) => {
const chainA = state.chain.suit === a.card.suit ? 2 : 0;
const chainB = state.chain.suit === b.card.suit ? 2 : 0;
return (b.card.cost + chainB * skill) - (a.card.cost + chainA * skill);
});
// A novice rival sometimes holds a card back, saving it for a turn that never comes.
if (skill < 0.5 && steps.length >= 1 && state.rng() < 0.45) break;
const pick = playable[0];
const target = spellTarget(state, pick.card);
const result = playCard(state, 'foe', pick.i, target);
if (!result.ok) break;
steps.push(`${foe.name} plays ${pick.card.name}.`);
}

// 2. Attack: clear Guards, take good trades, otherwise go face.
guard = 0;
while (guard++ < 8 && !state.winner) {
const ready = foe.board.filter((m) => m.ready && m.atk > 0);
if (!ready.length) break;
const attacker = ready.sort((a, b) => b.atk - a.atk)[0];
const target = chooseTarget(state, attacker, skill);
const result = attack(state, 'foe', attacker.uid, target);
if (!result.ok) { attacker.ready = false; continue; }
steps.push(target.uid ? `${attacker.name} attacks a minion.` : `${attacker.name} hits your hero.`);
}

if (!state.winner) endTurn(state, 'foe');
else say(state, state.winner === 'foe' ? `${foe.name} lowers their hand. The duel is theirs.` : 'The rival falters.');
return steps;
}

function spellTarget(state, card) {
if (card.kind !== 'spell') return null;
if (card.kw === 'blast') {
const threats = [...state.you.board].sort((a, b) => b.atk - a.atk);
const killable = threats.find((m) => m.hp <= card.amt && m.atk >= 3);
if (killable) return { side: 'you', uid: killable.uid };
if (state.you.hp <= card.amt) return { side: 'you', uid: null };
return threats[0] ? { side: 'you', uid: threats[0].uid } : { side: 'you', uid: null };
}
if (card.kw === 'buff') {
const own = [...state.foe.board].sort((a, b) => b.hp - a.hp)[0];
return own ? { side: 'foe', uid: own.uid } : null;
}
return null;
}

function chooseTarget(state, attacker, skill) {
const guards = state.you.board.filter((m) => m.kw === 'guard');
if (guards.length) {
const g = guards.sort((a, b) => a.hp - b.hp)[0];
return { side: 'you', uid: g.uid };
}
const lethal = state.foe.board.filter((m) => m.ready).reduce((s, m) => s + m.atk, 0) >= state.you.hp;
if (lethal) return { side: 'you', uid: null };
// A skilled rival removes threats it can kill and survive; a novice goes face.
const goodTrade = state.you.board
.filter((m) => m.hp <= attacker.atk && m.atk < attacker.hp && m.atk >= 3)
.sort((a, b) => b.atk - a.atk)[0];
if (goodTrade && state.rng() < skill) return { side: 'you', uid: goodTrade.uid };
const mustKill = state.you.board.filter((m) => m.atk >= 6).sort((a, b) => b.atk - a.atk)[0];
if (mustKill && state.rng() < skill) return { side: 'you', uid: mustKill.uid };
return { side: 'you', uid: null };
}
