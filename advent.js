'use strict';
// GIANT MODE Adventskalender: Münzen + 5 exklusive Winzling-Outfits (alle auch per Geheimcode)
(function () {
  const E = window.GIANT; if (!E || !window.Advent) return;
  const CODES = { '1umc2ar': 'santa', '1vhncmp': 'walrossk', '1ndpmdc': 'lebkuchen', '1ccaf3n': 'rentier', '1qnfym': 'gold' };
  function h(s) { let x = 5381; for (const ch of s) x = ((x * 33) ^ ch.charCodeAt(0)) >>> 0; return x.toString(36); }
  const ICON = { santa: '🎅', walrossk: '🦭', lebkuchen: '🍪', rentier: '🦌', gold: '✨' };
  const V = (id) => E.ADV.find((v) => v.id === id);
  const ex = (id, desc) => ({ t: 'skin', kind: 'exklusiv', id, icon: ICON[id], name: V(id).n, desc });
  const R = [
    { t: 'coins', n: 50 }, { t: 'coins', n: 75 }, ex('lebkuchen', 'Ein Winzling aus Lebkuchen – mit Zuckerguss-Streifen!'),
    { t: 'coins', n: 100 }, { t: 'coins', n: 120 }, { t: 'coins', n: 300, icon: '💰', desc: 'Nikolaus! Ein Stiefel voller Münzen – das reicht für Sprungfedern.' },
    { t: 'coins', n: 140 }, ex('rentier', 'Geweih auf dem Kopf und eine rote Leuchtnase.'), { t: 'coins', n: 160 },
    { t: 'coins', n: 180 }, ex('walrossk', 'Ein kuscheliges Walross-Kostüm mit kleinen Stoßzähnen.'), { t: 'coins', n: 200 },
    { t: 'coins', n: 220 }, { t: 'coins', n: 250 }, ex('santa', 'Rot-weißes Wichtel-Outfit mit Bommelmütze.'),
    { t: 'coins', n: 270 }, { t: 'coins', n: 300 }, { t: 'coins', n: 330 }, { t: 'coins', n: 360 },
    { t: 'coins', n: 400, icon: '💰' }, { t: 'coins', n: 450 }, { t: 'coins', n: 500 }, { t: 'coins', n: 600, icon: '💰' },
    ex('gold', 'Das Hauptgeschenk: der Goldene Winzling – er glänzt im ganzen Haus.')
  ];
  function bgFx(g, t, W, H) {
    // Riesige Möbel-Silhouetten, ein winziger Läufer wandert unten durch
    g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(W * .05, H * .45, W * .28, H * .08); g.fillRect(W * .07, H * .53, W * .02, H * .47); g.fillRect(W * .29, H * .53, W * .02, H * .47);
    g.fillRect(W * .62, H * .25, W * .3, H * .75); for (let i = 0; i < 4; i++) g.fillRect(W * .62, H * (.32 + i * .17), W * .3, 4);
    const x = ((t * 40) % (W + 40)) - 20, y = H - 18; g.fillStyle = '#ffc93a'; g.fillRect(x - 3, y - 16, 6, 9); g.fillStyle = '#ff5a3c'; g.fillRect(x - 4, y - 8, 8, 6); g.fillStyle = '#5ab8ff'; g.fillRect(x - 3 + Math.sin(t * 10) * 1.5, y - 2, 2, 5); g.fillRect(x + 1 - Math.sin(t * 10) * 1.5, y - 2, 2, 5);
  }
  const A = Advent.create({
    key: 'giantmode', title: 'GIANT ADVENT', coinName: 'Münzen', coinIcon: '🪙',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;700&display=swap',
    theme: { style: 'toy', particles: 'snow', music: 'happy', bg: 'linear-gradient(180deg,#1b2440,#26335a 55%,#3a4a7a)', bgSolid: '#1b2440', text: '#fff6e4', acc: '#ffc93a', acc2: '#ff5a3c', door: '#ff5a3c', door2: '#3ad8a8', inside: 'radial-gradient(circle,#fff6e4,#ffc93a 70%,#c4781a)', num: '#ffffff', font: 'Fredoka,system-ui,sans-serif', tfont: 'Fredoka,system-ui,sans-serif', nfont: 'Fredoka,system-ui,sans-serif', rad: '16px', card: 'linear-gradient(170deg,#26335a,#1b2440)', ray: 'rgba(255,201,58,.35)', deco: ['🧸', '🎄', '🦭'], burst: ['#ffc93a', '#ff5a3c', '#3ad8a8', '#ffffff'], amount: 120, bgFx },
    rewards: R, shop: [], shopTitle: '',
    getCoins: E.getCoins, addCoins: E.addCoins, grant: E.grant, equip: E.equip, equipped: E.equipped, owns: E.owns,
    buy: () => false,
    redeem: (code) => { const id = CODES[h(code.trim().toUpperCase())]; if (!id) return null; if (E.owns(id)) return 'have'; E.grant(id); return Object.assign(ex(id, 'Geheimcode eingelöst! Du findest das Outfit auch in der Spielzeugkiste.'), { kind: 'code' }); },
    ownedList: () => E.ADV.filter((v) => E.owns(v.id)).map((v) => ({ id: v.id, icon: ICON[v.id], name: v.n })),
    invTitle: '🎄 Deine Advents-Outfits', equipText: ' ist jetzt angezogen!', invNote: 'Antippen zum Anziehen – du findest sie auch in der Spielzeugkiste.',
    onToggle: (on) => { if (on) E.pause(); }
  });
  const b = A.button('🎄 Adventskalender', 'mb'); b.style.cssText = 'grid-column:1/-1;background:linear-gradient(135deg,#1a8a4a,#d8202a);color:#fff;box-shadow:0 5px 0 #6a1010';
  const g = document.querySelector('.mgrid'); if (g) g.appendChild(b);
})();
