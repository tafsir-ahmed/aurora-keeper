// Level data. Coordinates are in pixels; the game is 960x540, ground top is y=476.
// platforms = solid, crumbles = fall apart after being stepped on, movers = moving platforms,
// frost = ice walls that only a warm pulse (mouse click / tap) can melt.
function row(x, y, n, dx) { const a = []; for (let i = 0; i < n; i++) a.push({ x: x + i * dx, y: y }); return a; }

const STORY = [
  'Long ago, an Aurora Lantern lit the winter sky above a quiet lake town.',
  'One stormy night the lantern shattered, and its glowing shards scattered across three lands.',
  'You are Lumi, a tiny lantern spirit. Collect the shards, calm the grumpy storm clouds, and relight the aurora!'
];
const END_STORY = [
  'The last shard clicks into place...',
  'Green, blue and pink light pours across the sky. The aurora is back!',
  'The storm clouds smile in their sleep. Thank you, Lumi!'
];

const LEVELS = [
  { name: 'Whispering Forest', width: 1800, sky: 0x0b2a1f, hill: 0x0d3d28, tint: 0x6fd08c, theme: 0, shards: 3,
    platforms: [ {x:0,y:476,w:520},{x:650,y:476,w:330},{x:1100,y:476,w:700},{x:260,y:380,w:150},
                 {x:760,y:380,w:160},{x:840,y:290,w:140},{x:1480,y:290,w:160} ],
    crumbles: [ {x:525,y:476,w:125},{x:985,y:476,w:115} ],
    movers: [ {x:1130,y:380,w:110,axis:'x',min:1130,max:1380,speed:70} ],
    stars: [].concat(row(100,440,6,50), row(680,440,5,50), row(1130,440,4,50), row(780,340,4,40), row(1500,250,2,40)),
    gems: [ {x:590,y:400},{x:1040,y:400},{x:1510,y:250} ],
    shardsAt: [ {x:335,y:340},{x:910,y:250},{x:1580,y:250} ],
    enemies: [ {x:700,y:430,x1:660,x2:950,speed:60},{x:1150,y:430,x1:1120,x2:1550,speed:70} ],
    extra: [ {x:200,y:430,x1:60,x2:480,speed:60},{x:1150,y:300,x1:1120,x2:1420,speed:60} ],
    frost: [ {x:1650,y:476} ], portal: { x: 1740, y: 436 },
    after: ['The forest glows softly. One land is warm again!', 'Next stop: the Frozen Lake.'] },

  { name: 'Frozen Lake', width: 1800, sky: 0x0b2a4a, hill: 0x123c66, tint: 0x8fd4ff, theme: 1, shards: 3,
    platforms: [ {x:0,y:476,w:400},{x:560,y:476,w:200},{x:900,y:476,w:250},{x:1330,y:476,w:470},
                 {x:200,y:380,w:140},{x:580,y:370,w:120},{x:700,y:280,w:140},{x:950,y:360,w:130},
                 {x:1120,y:200,w:160},{x:1400,y:380,w:160},{x:1580,y:290,w:100} ],
    crumbles: [ {x:405,y:476,w:150},{x:765,y:476,w:130} ],
    movers: [ {x:1160,y:476,w:100,axis:'x',min:1160,max:1240,speed:60},
              {x:1060,y:380,w:90,axis:'y',min:210,max:380,speed:50} ],
    stars: [].concat(row(60,440,5,50), row(580,440,4,45), row(920,440,5,50), row(1350,440,5,50), row(600,330,3,40)),
    gems: [ {x:480,y:400},{x:1000,y:300},{x:830,y:400} ],
    shardsAt: [ {x:270,y:340},{x:770,y:240},{x:1200,y:160},{x:1630,y:250} ],
    enemies: [ {x:300,y:430,x1:180,x2:390,speed:60},{x:600,y:430,x1:570,x2:750,speed:70},
               {x:950,y:430,x1:910,x2:1140,speed:80},{x:1350,y:430,x1:1340,x2:1670,speed:80} ],
    extra: [ {x:250,y:340,x1:200,x2:380,speed:60},{x:1450,y:340,x1:1400,x2:1560,speed:60},{x:1400,y:430,x1:1360,x2:1640,speed:70} ],
    frost: [ {x:1700,y:476} ], portal: { x: 1770, y: 436 },
    after: ['The lake shimmers like glass. Two lands are warm!', 'The last shards wait on Aurora Peak.'] },

  { name: 'Aurora Peak', width: 2000, sky: 0x1a0b3a, hill: 0x2c1659, tint: 0xd9a8ff, theme: 2, shards: 3,
    platforms: [ {x:0,y:476,w:300},{x:450,y:476,w:150},{x:760,y:476,w:150},{x:1080,y:476,w:150},
                 {x:1400,y:476,w:150},{x:1750,y:476,w:250},{x:150,y:380,w:120},{x:500,y:370,w:100},
                 {x:650,y:280,w:110},{x:1100,y:380,w:100},{x:1250,y:300,w:100},{x:1450,y:380,w:110},{x:1600,y:290,w:110} ],
    crumbles: [ {x:305,y:476,w:140},{x:610,y:476,w:140},{x:915,y:476,w:160},{x:1555,y:476,w:190} ],
    movers: [ {x:1240,y:476,w:100,axis:'x',min:1240,max:1300,speed:50} ],
    stars: [].concat(row(40,440,5,45), row(460,440,3,45), row(770,440,3,45), row(1090,440,3,45), row(1410,440,3,45), row(1770,440,4,45)),
    gems: [ {x:360,y:400},{x:690,y:400},{x:1320,y:340},{x:1500,y:340} ],
    shardsAt: [ {x:550,y:330},{x:705,y:240},{x:1655,y:250} ],
    enemies: [ {x:500,y:430,x1:460,x2:590,speed:80},{x:1100,y:430,x1:1090,x2:1220,speed:90},
               {x:1420,y:430,x1:1410,x2:1540,speed:90},{x:1800,y:430,x1:1770,x2:1830,speed:60},
               {x:700,y:230,x1:640,x2:760,speed:70} ],
    extra: [ {x:130,y:430,x1:60,x2:280,speed:70},{x:1110,y:340,x1:1090,x2:1210,speed:70},{x:1300,y:250,x1:1250,x2:1500,speed:70} ],
    frost: [ {x:850,y:476},{x:1850,y:476} ], portal: { x: 1950, y: 436 },
    after: END_STORY }
];
