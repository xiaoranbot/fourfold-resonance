// Fourfold Resonance: input, screen flow, and deterministic screenshot scenes.
// Click a card to play it, click a ready minion then a target to attack.
import { DECKS, RIVALS, cardById } from './cards.js';
import { newDuel, playCard, attack, endTurn, summon, say, canPlay } from './engine.js';
import { rivalTurn } from './ai.js';
import { render } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const root = document.getElementById('game');
const params = new URLSearchParams(location.search);
const ui = {
screen: 'title', state: null, deckChoice: 0, rivalIndex: 0,
unlocked: Number(localStorage.getItem('fourfold-unlocked') || 0),
selectedHand: null, selectedAttacker: null, aimingSpell: null, aimingBuff: null,
message: '', help: false, busy: false, muted: false,
};
window.__fourfold = ui;

function draw() { render(root, ui); }
function note(text) { ui.message = text; }

function startDuel(rivalIndex = ui.rivalIndex) {
ui.rivalIndex = rivalIndex;
const seed = Number(params.get('seed') || (Date.now() % 100000));
ui.state = newDuel({ deckSuits: DECKS[ui.deckChoice].suits, rival: RIVALS[rivalIndex], seed });
ui.screen = 'table';
ui.selectedHand = null; ui.selectedAttacker = null; ui.aimingSpell = null; ui.aimingBuff = null;
note('Your move. Chain two cards of one suit to resonate — the intent banner shows their plan.');
sfx.draw();
draw();
}

function finishIfOver() {
const state = ui.state;
if (!state || !state.winner) return false;
ui.screen = 'over';
if (state.winner === 'you') {
sfx.win();
ui.unlocked = Math.max(ui.unlocked, Math.min(RIVALS.length - 1, ui.rivalIndex + 1));
localStorage.setItem('fourfold-unlocked', String(ui.unlocked));
} else sfx.lose();
draw();
return true;
}

function tryPlayHand(index) {
const state = ui.state;
if (!state || ui.busy || state.winner) return;
const card = cardById(state.you.hand[index]);
if (!card) return;
if (!canPlay(state, 'you', index)) {
note(card.cost > state.you.mana
? `${card.name} costs ${card.cost} mana — you have ${state.you.mana}.`
: 'Your board is full (5 minions).');
sfx.hurt(); draw(); return;
}
// Aimed spells wait for a target click; everything else resolves at once.
if (card.kind === 'spell' && card.kw === 'blast') {
ui.selectedHand = index; ui.aimingSpell = index; ui.aimingBuff = null; ui.selectedAttacker = null;
note(`${card.name}: click an enemy minion or the rival's portrait.`);
sfx.click(); draw(); return;
}
if (card.kind === 'spell' && card.kw === 'buff') {
if (!state.you.board.length) { note('Grow Tall needs a friendly minion first.'); draw(); return; }
ui.selectedHand = index; ui.aimingBuff = index; ui.aimingSpell = null; ui.selectedAttacker = null;
note(`${card.name}: click one of your minions to give it +${card.amt}/+${card.amt}.`);
sfx.click(); draw(); return;
}
const result = playCard(state, 'you', index);
ui.selectedHand = null;
if (result.resonated) { sfx.resonate(); note('Resonance! The chain sings.'); }
else { sfx.play(); note(''); }
draw();
finishIfOver();
}

function clickMinion(side, uid) {
const state = ui.state;
if (!state || ui.busy || state.winner) return;
if (ui.aimingSpell !== null && side === 'foe') {
const idx = ui.aimingSpell;
ui.aimingSpell = null; ui.selectedHand = null;
playCard(state, 'you', idx, { side: 'foe', uid });
sfx.spell(); note(''); draw(); finishIfOver(); return;
}
if (ui.aimingBuff !== null && side === 'you') {
const idx = ui.aimingBuff;
ui.aimingBuff = null; ui.selectedHand = null;
playCard(state, 'you', idx, { side: 'you', uid });
sfx.spell(); note(''); draw(); finishIfOver(); return;
}
if (side === 'you') {
const m = state.you.board.find((x) => x.uid === uid);
if (m && m.ready && m.atk > 0) {
ui.selectedAttacker = ui.selectedAttacker === uid ? null : uid;
ui.selectedHand = null;
note(ui.selectedAttacker ? `${m.name} is ready — click an enemy minion or the rival's portrait.` : '');
sfx.click();
} else note(m && m.atk <= 0 ? `${m.name} cannot attack; it only guards.` : 'That minion has already acted this turn.');
draw(); return;
}
if (side === 'foe' && ui.selectedAttacker) {
const result = attack(state, 'you', ui.selectedAttacker, { side: 'foe', uid });
ui.selectedAttacker = null;
if (result.ok) { sfx.attack(); note(''); } else { sfx.hurt(); note(result.note); }
draw(); finishIfOver();
}
}

function clickHero(side) {
const state = ui.state;
if (!state || ui.busy || side !== 'foe' || state.winner) return;
if (ui.aimingSpell !== null) {
const idx = ui.aimingSpell;
ui.aimingSpell = null; ui.selectedHand = null;
playCard(state, 'you', idx, { side: 'foe', uid: null });
sfx.spell(); note(''); draw(); finishIfOver(); return;
}
if (ui.selectedAttacker) {
const result = attack(state, 'you', ui.selectedAttacker, { side: 'foe', uid: null });
ui.selectedAttacker = null;
if (result.ok) { sfx.attack(); note('A direct hit on the rival!'); }
else { sfx.hurt(); note(result.note); }
draw(); finishIfOver();
}
}

function endPlayerTurn() {
const state = ui.state;
if (!state || ui.busy || state.winner) return;
ui.selectedHand = null; ui.selectedAttacker = null; ui.aimingSpell = null; ui.aimingBuff = null;
ui.busy = true;
endTurn(state, 'you');
note(`${state.rival.name} considers the table…`);
sfx.turn(); draw();
setTimeout(() => {
rivalTurn(state);
ui.busy = false;
if (!finishIfOver()) {
note('Your turn. What does the intent banner warn of?');
sfx.draw(); draw();
}
}, 650);
}

root.addEventListener('click', (event) => {
const el = event.target.closest('[data-action]');
if (!el) return;
const action = el.dataset.action;
if (action === 'deck') { ui.deckChoice = Number(el.dataset.index); sfx.click(); draw(); }
else if (action === 'rival') { ui.rivalIndex = Number(el.dataset.index); sfx.click(); draw(); }
else if (action === 'start') startDuel();
else if (action === 'hand' && ui.screen === 'table') tryPlayHand(Number(el.dataset.index));
else if (action === 'minion') clickMinion(el.dataset.side, Number(el.dataset.uid));
else if (action === 'hero') clickHero(el.dataset.side);
else if (action === 'end-turn') endPlayerTurn();
else if (action === 'help') { ui.help = !ui.help; draw(); }
else if (action === 'mute') { ui.muted = !isMuted(); setMuted(ui.muted); draw(); }
else if (action === 'quit') { ui.screen = 'title'; ui.state = null; draw(); }
else if (action === 'rematch') startDuel(ui.rivalIndex);
else if (action === 'next-rival') startDuel(Math.min(RIVALS.length - 1, ui.rivalIndex + 1));
else if (action === 'title') { ui.screen = 'title'; ui.state = null; draw(); }
});

document.addEventListener('keydown', (event) => {
if (event.key === 'h' || event.key === 'H') { ui.help = !ui.help; draw(); return; }
if (ui.screen !== 'table') {
if (event.key === 'Enter' && ui.screen === 'title') startDuel();
return;
}
if (event.key === 'Enter') endPlayerTurn();
else if (event.key === 'Escape') {
ui.selectedHand = null; ui.selectedAttacker = null; ui.aimingSpell = null; ui.aimingBuff = null;
ui.help = false; note(''); draw();
} else if (/^[1-8]$/.test(event.key)) tryPlayHand(Number(event.key) - 1);
});

// Screenshot scenes: real game states, staged deterministically with ?shot=.
function stageShot(mode) {
ui.deckChoice = 0; ui.rivalIndex = 1; ui.unlocked = 2;
startDuel(1);
const state = ui.state;
if (mode === 'title') { ui.screen = 'title'; ui.state = null; draw(); return; }
state.turn = 6; state.stats = { played: 9, damage: 17, chains: 3, turns: 6 };
state.you.hp = 22; state.foe.hp = 19;
state.you.manaMax = 7; state.you.mana = 5;
state.foe.manaMax = 6; state.foe.mana = 6;
state.you.board = []; state.foe.board = [];
for (const id of ['kiln-brute', 'spark-juggler', 'coal-heart']) summon(state, 'you', id, true);
for (const id of ['pearl-warden', 'drown-choir', 'venom-fox']) summon(state, 'foe', id, true);
state.you.board[0].hp = 3;
state.you.hand = ['ember-drake', 'flare-lance', 'comet-cat', 'starfall', 'cinder-imp'];
state.foe.hand = ['leviathan', 'second-wave', 'moss-knight', 'undertow'];
state.chain = { suit: 'ember', count: 2 };
state.log = [
'You play Spark Juggler (3/3) — Resonance +1/+1!',
'Sister Marrow trades blows with Coalheart Golem.',
'Chain two Ember cards and the table itself catches fire.',
];
note('Resonance is lit: your next Ember card arrives +1/+1.');
if (mode === 'win') { state.foe.hp = 0; state.winner = 'you'; state.phase = 'over'; ui.screen = 'over'; }
if (mode === 'loss') { state.you.hp = 0; state.winner = 'foe'; state.phase = 'over'; ui.screen = 'over'; }
say(state, 'The duel hangs on the next card.');
draw();
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else draw();
