'use strict';
// Spelbende-koppeling voor Homey. Luistert mee met het spel op het kanaal "spelbende-<CODE>"
// (dezelfde Supabase Broadcast die de tv en telefoons gebruiken) en geeft Flow-triggers.
// Er gaat niets van Homey naar het spel: dit is alleen-lezen.
const Homey = require('homey');
const { createClient } = require('@supabase/supabase-js');
const WebSocket = require('ws');

const SB_URL = 'https://uzcgzxbojidnntktkcqo.supabase.co';
const SB_KEY = 'sb_publishable_xxTjwOzmP_ln5noprMhNvQ_1h3r5wMG';

// Spelnamen, overgenomen uit GAMES in app.js. Nieuwe spellen? Voeg ze hier ook toe.
const GAME_NAMES = {
    quiz: "Weetjesrace",
    draw: "Krabbelkoning",
    bluff: "Bluffen",
    who: "Wie van ons?",
    est: "Schatten maar",
    hits: "Hitlijn",
    dice: "Cadeaudobbel",
    me: "Wie ben ik?",
    mem: "Geheugenrace",
    story: "Verhaaltjes maken",
    fill: "Zinnen aanvullen",
    pic: "Raad de foto of het geluid",
    cap: "Ondertitel de foto",
    foto: "Fotoronde",
    pin: "Pinokkio",
    taboo: "Verboden woord",
    karaoke: "Zangbende",
    dance: "Wiebelwedstrijd",
    gossip: "Roddelronde",
    nev: "Ik heb nog nooit",
    maj: "Meerderheid drinkt",
    wmd: "Wie is het meest…?",
    kings: "Koningskaarten",
    cats: "Categorieën",
    tod: "Waarheid of drinken",
};
const gameName = type => GAME_NAMES[type] || type || '';

module.exports = class SpelbendeApp extends Homey.App {

  async onInit() {
    this._sb = createClient(SB_URL, SB_KEY, { realtime: { transport: WebSocket } });
    this._channel = null;
    this._prev = null;
    this._triggers = {
      start: this.homey.flow.getTriggerCard('spel_gestart'),
      ronde: this.homey.flow.getTriggerCard('ronde_voorbij'),
      voorbij: this.homey.flow.getTriggerCard('spel_voorbij'),
    };
    this._state = { code: '', game: '', round: 0, top: [], updated: 0 };
    this.homey.flow.getActionCard('spelcode_instellen')
      .registerRunListener(async ({ code }) => this.setCode(code));
    this.homey.settings.on('set', key => { if (key === 'spelcode') this._connect(); });
    await this._connect();
    this.log('Spelbende gestart');
  }

  async onUninit() {
    if (this._channel) await this._sb.removeChannel(this._channel);
  }

  // Stel de spelcode in vanuit een Flow-actie. Geeft een fout bij een ongeldige code.
  async setCode(raw) {
    const code = String(raw || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (code.length !== 4) throw new Error('De spelcode is 4 letters, bijvoorbeeld BKDF.');
    await this.homey.settings.set('spelcode', code); // triggert _connect via de settings-listener
    return true;
  }

  // Laatste stand, voor de dashboardwidget.
  getState() {
    return this._state;
  }

  async _connect() {
    if (this._channel) { await this._sb.removeChannel(this._channel); this._channel = null; }
    this._prev = null;
    const code = String(this.homey.settings.get('spelcode') || '').toUpperCase().replace(/[^A-Z]/g, '');
    this._state = { code: code.length === 4 ? code : '', game: '', round: 0, top: [], updated: 0 };
    if (code.length !== 4) { this.log('Geen spelcode ingesteld. Vul die in bij de app-instellingen.'); return; }
    this._channel = this._sb.channel('spelbende-' + code, { config: { broadcast: { self: false } } });
    this._channel.on('broadcast', { event: 'm' }, ({ payload }) => {
      try { this._onState(payload); } catch (err) { this.error('Fout bij verwerken', err); }
    });
    this._channel.subscribe(status => this.log('Kanaal spelbende-' + code + ':', status));
  }

  // Vergelijkt elke statusmelding met de vorige en vuurt de juiste trigger af.
  _onState(p) {
    if (!p || p.t !== 'st') return;
    const g = p.g || null;
    this._state = {
      code: this._state.code,
      game: g ? gameName(g.type) : '',
      round: g && typeof g.i === 'number' ? g.i + 1 : 0,
      top: this._topScores(p),
      updated: Date.now(),
    };
    const prev = this._prev;
    const prevG = prev && prev.g;

    if (g && (!prevG || prevG.gid !== g.gid)) {
      this._triggers.start.trigger({ spel: gameName(g.type) }).catch(err => this.error(err));
    } else if (g && prevG && g.gid === prevG.gid && typeof g.i === 'number' && g.i > prevG.i) {
      this._triggers.ronde.trigger({ spel: gameName(g.type), ronde: prevG.i + 1 }).catch(err => this.error(err));
    }

    if (!g && prevG) {
      const leader = this._leader(p);
      this._triggers.voorbij.trigger({
        spel: gameName(prevG.type),
        winnaar: leader ? leader.n : '',
        punten: leader ? leader.s : 0,
      }).catch(err => this.error(err));
    }

    this._prev = { g: g ? { gid: g.gid, i: g.i, type: g.type } : null };
  }

  _topScores(p) {
    return (p.pl || [])
      .filter(x => x && typeof x.s === 'number' && x.on !== false)
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map(x => ({ n: x.n, s: x.s }));
  }

  _leader(p) {
    const spelers = (p.pl || []).filter(x => x && typeof x.s === 'number');
    if (!spelers.length) return null;
    const top = spelers.reduce((a, b) => (b.s > a.s ? b : a));
    return top.s > 0 ? { n: top.n, s: top.s } : null;
  }
};
