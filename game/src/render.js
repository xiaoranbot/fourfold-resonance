// Rendering: title screen, the duel table, and the win / loss screens.
// Everything is DOM, so card text stays crisp at screenshot size.
import { SUITS, DECKS, RIVALS, cardById } from './cards.js';
import { rivalIntent } from './ai.js';
import { scoreOf } from './engine.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function render(root, ui) {
if (ui.screen === 'title') root.innerHTML = titleScreen(ui);
else if (ui.screen === 'over') root.innerHTML = overScreen(ui);
else root.innerHTML = tableScreen(ui);
}

function suitBadge(suit) {
const s = SUITS[suit];
return `<span class="suit-badge" style="--hue:${s.hue};--deep:${s.deep}">${s.glyph} ${s.name}</span>`;
}

export function cardFace(card, opts = {}) {
const s = SUITS[card.suit];
const playable = opts.playable ? ' playable' : '';
const selected = opts.selected ? ' selected' : '';
const chain = opts.chain ? ' chain-glow' : '';
const stats = card.kind === 'spell'
? `<div class="card-spell-tag">SPELL</div>`
: `<div class="card-stats"><span class="atk" title="Attack">⚔ ${card.atk}</span><span class="hp" title="Health">♥ ${card.hp}</span></div>`;
return `<button type="button" class="card${playable}${selected}${chain}" data-action="hand" data-index="${opts.index ?? ''}"
style="--hue:${s.hue};--deep:${s.deep}" aria-label="${esc(card.name)}, cost ${card.cost}">
<span class="cost-gem">${card.cost}</span>
<span class="card-top">${suitBadge(card.suit)}<span class="rarity">${card.rarity}</span></span>
<span class="card-art"><span class="card-glyph">${card.glyph}</span><span class="card-suit-mark">${s.glyph}</span></span>
<span class="card-name">${esc(card.name)}</span>
<span class="card-text">${esc(card.text)}</span>
${stats}
</button>`;
}

function minionFace(m, opts = {}) {
const s = SUITS[m.suit];
const ready = opts.mine && m.ready && m.atk > 0 ? ' ready' : '';
const selected = opts.selected ? ' selected' : '';
const targetable = opts.targetable ? ' targetable' : '';
const hurt = m.hp < m.maxHp ? ' hurt' : '';
const kw = m.kw ? `<span class="minion-kw">${m.kw.toUpperCase()}</span>` : '<span class="minion-kw dim">—</span>';
return `<button type="button" class="minion${ready}${selected}${targetable}${hurt}" data-action="minion" data-side="${opts.side}" data-uid="${m.uid}"
style="--hue:${s.hue};--deep:${s.deep}" aria-label="${esc(m.name)}, ${m.atk} attack, ${m.hp} health">
<span class="minion-suit">${s.glyph}</span>
<span class="minion-glyph">${m.glyph}</span>
<span class="minion-name">${esc(m.name)}</span>
${kw}
<span class="minion-stats"><span class="atk">⚔ ${m.atk}</span><span class="hp">♥ ${m.hp}</span></span>
</button>`;
}

function heroPlate(state, side, ui) {
const h = state[side];
const isFoe = side === 'foe';
const targetable = !isFoe ? '' : (ui.selectedAttacker || ui.aimingSpell ? ' targetable' : '');
const pips = Array.from({ length: 10 }, (_, i) =>
`<span class="pip${i < h.mana ? ' on' : ''}${i < h.manaMax ? ' cap' : ''}"></span>`).join('');
return `<div class="hero-plate ${side}${targetable}" data-action="hero" data-side="${side}" role="button" tabindex="0"
aria-label="${esc(h.name)}, ${h.hp} life">
<div class="hero-portrait">${isFoe ? state.rival.glyph : '✿'}</div>
<div class="hero-meta">
<div class="hero-name">${esc(h.name)}${isFoe ? `<small>${esc(state.rival.title)}</small>` : '<small>Keeper of the Four Suits</small>'}</div>
<div class="hero-bars">
<span class="life">♥ ${h.hp}<small>/${h.maxHp} life</small></span>
<span class="mana">◆ ${h.mana}/${h.manaMax} mana</span>
<span class="deck-count">▦ deck ${h.deck.length} · ash ${h.grave}</span>
</div>
<div class="pips">${pips}</div>
</div>
</div>`;
}

function handBacks(count) {
return `<div class="hand-backs" aria-label="Opponent hand, ${count} cards">${'<span class="card-back">✦</span>'.repeat(Math.min(count, 8))}<span class="hand-count">${count} in hand</span></div>`;
}

function tableScreen(ui) {
const state = ui.state;
const chain = state.chain;
const chainText = chain.count >= 2
? `RESONANCE ×${chain.count} — ${SUITS[chain.suit].name} cards grow +1/+1`
: chain.suit ? `Chain: ${SUITS[chain.suit].glyph} ${SUITS[chain.suit].name} ×1 — play another ${SUITS[chain.suit].name} to resonate`
: 'Play two cards of one suit in a turn to trigger Resonance +1/+1';
const foeBoard = state.foe.board.length
? state.foe.board.map((m) => minionFace(m, { side: 'foe', targetable: Boolean(ui.selectedAttacker || ui.aimingSpell) })).join('')
: '<div class="empty-board">The rival\'s side of the table is empty — strike while it lasts.</div>';
const yourBoard = state.you.board.length
? state.you.board.map((m) => minionFace(m, { side: 'you', mine: true, selected: ui.selectedAttacker === m.uid, targetable: Boolean(ui.aimingBuff) })).join('')
: '<div class="empty-board">Your side is empty. Play a minion from your hand below.</div>';
const hand = state.you.hand.map((id, i) => {
const card = cardById(id);
return cardFace(card, {
index: i,
playable: card.cost <= state.you.mana && !ui.busy,
selected: ui.selectedHand === i,
chain: chain.suit === card.suit && chain.count >= 1,
});
}).join('');
const log = state.log.slice(0, 4).map((line) => `<div>${esc(line)}</div>`).join('');
return `<section class="table-screen">
<header class="top-bar">
<div class="brand">✦ FOURFOLD RESONANCE</div>
<div class="top-stats">
<span>Turn ${state.turn}</span><span>Score ${scoreOf(state)}</span>
<span>Chains ${state.stats.chains}</span><span>Damage dealt ${state.stats.damage}</span>
</div>
<div class="top-actions">
<button type="button" data-action="help">? How to play</button>
<button type="button" data-action="mute">${ui.muted ? '♪ Sound off' : '♪ Sound on'}</button>
<button type="button" data-action="quit">✕ Concede</button>
</div>
</header>
<div class="foe-row">${heroPlate(state, 'foe', ui)}${handBacks(state.foe.hand.length)}
<div class="intent" title="What the rival plans to do">${esc(rivalIntent(state))}</div></div>
<div class="board foe-board">${foeBoard}</div>
<div class="midline">
<div class="chain-banner${chain.count >= 2 ? ' lit' : ''}">${chainText}</div>
<div class="log" aria-live="polite">${log}</div>
<div class="message">${esc(ui.message || '')}</div>
</div>
<div class="board your-board">${yourBoard}</div>
<div class="you-row">
${heroPlate(state, 'you', ui)}
<div class="hand" aria-label="Your hand">${hand || '<div class="empty-hand">No cards in hand.</div>'}</div>
<button type="button" class="end-turn" data-action="end-turn" ${ui.busy ? 'disabled' : ''}>END TURN<span>Enter ↵</span></button>
</div>
${ui.help ? helpOverlay() : ''}
</section>`;
}

function helpOverlay() {
return `<div class="overlay" data-action="help"><div class="panel help-panel">
<h2>How to duel</h2>
<p><b>Goal.</b> Bring the rival's life (♥) to zero before yours falls. Win all three duels to finish the campaign.</p>
<p><b>Play cards.</b> Click a glowing card in your hand (or press 1–8). Cards cost mana ◆; your mana refills and grows by one each turn, up to 10.</p>
<p><b>Resonance.</b> Play a second card of the same suit in one turn and it resonates: minions arrive +1/+1, and the chain counter climbs. Suits are told apart by colour <i>and</i> shape — Ember ▲, Tide ●, Thorn ◆, Star ★.</p>
<p><b>Attack.</b> Click one of your ready minions (green ring), then click an enemy minion or the rival's portrait. Minions trade damage both ways. <b>Guard</b> minions must be attacked first. <b>Swift</b> minions attack the turn they arrive. <b>Leech</b> heals your hero. <b>Spark</b> singes a foe on arrival.</p>
<p><b>Read the rival.</b> The intent banner tells you what they plan — trade into your Guard, pressure your face, or rebuild. Counter it before you end your turn.</p>
<p><b>Keys.</b> 1–8 select a hand card · Enter ends the turn · Esc cancels · H toggles this help.</p>
<button type="button" class="big-btn" data-action="help">Back to the duel</button>
</div></div>`;
}

function titleScreen(ui) {
const decks = DECKS.map((d, i) => `<button type="button" class="deck-choice${ui.deckChoice === i ? ' picked' : ''}" data-action="deck" data-index="${i}">
<span class="deck-glyphs">${d.glyph}</span><span class="deck-name">${d.name}</span>
<span class="deck-suits">${d.suits.map((s) => suitBadge(s)).join(' ')}</span>
<span class="deck-blurb">${d.blurb}</span></button>`).join('');
const rivals = RIVALS.map((r, i) => `<button type="button" class="rival-choice${ui.rivalIndex === i ? ' picked' : ''}${i > ui.unlocked ? ' locked' : ''}" data-action="rival" data-index="${i}" ${i > ui.unlocked ? 'disabled' : ''}>
<span class="rival-glyph">${r.glyph}</span>
<span class="rival-name">${r.name}</span>
<span class="rival-title">${r.title} · ♥ ${r.hp}</span>
<span class="rival-taunt">“${r.taunt}”</span>
${r.relic ? `<span class="rival-relic">Relic: ${r.relic}</span>` : ''}
${i > ui.unlocked ? '<span class="rival-relic">Win the previous duel to unlock.</span>' : ''}
</button>`).join('');
const showcase = ['ember-drake', 'leviathan', 'elder-oak', 'nova-phoenix']
.map((id) => cardFace(cardById(id), {})).join('');
return `<section class="title-screen">
<div class="title-stars" aria-hidden="true">${'✦ ✧ ★ · '.repeat(14)}</div>
<h1 class="game-title">FOURFOLD<br><span>RESONANCE</span></h1>
<p class="tagline">A suit-chaining card duel. Chain Ember ▲, Tide ●, Thorn ◆ and Star ★ —
every second card of a suit resonates and grows. Out-read three rivals, or join the ash pile.</p>
<div class="showcase" aria-hidden="true">${showcase}</div>
<div class="choice-row"><div class="choice-col"><h3>1 · Choose your deck</h3><div class="choices">${decks}</div></div>
<div class="choice-col"><h3>2 · Choose your rival</h3><div class="choices">${rivals}</div></div></div>
<button type="button" class="big-btn start-btn" data-action="start">⚔ BEGIN THE DUEL</button>
<p class="title-foot">Mouse or keys 1–8 · Enter ends turn · H for help · Sound synthesized live, no files, no network.</p>
</section>`;
}

function overScreen(ui) {
const state = ui.state;
const won = state.winner === 'you';
const stars = won ? (state.you.hp >= 20 ? 3 : state.you.hp >= 10 ? 2 : 1) : 0;
const next = ui.rivalIndex < RIVALS.length - 1;
return `<section class="over-screen ${won ? 'won' : 'lost'}">
<div class="over-suits" aria-hidden="true">▲ ● ◆ ★</div>
<div class="over-glyph">${won ? '☀' : '☾'}</div>
<h1 class="over-title">${won ? 'VICTORY' : 'DEFEAT'}</h1>
<p class="over-line">${won
? `${state.rival.name} gathers their cards and bows. “${state.rival.taunt}”`
: `${state.rival.name} keeps the table. Your cards join the ash pile — this time.`}</p>
<div class="stars" aria-label="${stars} of 3 stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
<div class="over-stats">
<span>Final life <b>♥ ${Math.max(0, state.you.hp)} — ${Math.max(0, state.foe.hp)}</b></span>
<span>Turns <b>${state.turn}</b></span>
<span>Cards played <b>${state.stats.played}</b></span>
<span>Resonance chains <b>${state.stats.chains}</b></span>
<span>Damage dealt <b>${state.stats.damage}</b></span>
<span>Duel score <b>${scoreOf(state)}</b></span>
</div>
<div class="over-actions">
${won && next ? '<button type="button" class="big-btn" data-action="next-rival">Next rival →</button>' : ''}
${won && !next ? '<div class="campaign-done">✦ Campaign complete — Keeper of the Four Suits ✦</div>' : ''}
<button type="button" class="big-btn" data-action="rematch">↺ Rematch</button>
<button type="button" class="big-btn ghost" data-action="title">Title screen</button>
</div>
</section>`;
}
