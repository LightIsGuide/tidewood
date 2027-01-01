// All balancing lives here: items, buildings, recipes, blessings, levels and maps.
export const ITEMS = {
  log:{name:'Logs',price:1}, stone:{name:'Stone',price:1}, plank:{name:'Planks',price:4}, berry:{name:'Berries',price:2},
  brick:{name:'Bricks',price:5}, wheat:{name:'Wheat',price:2}, bread:{name:'Bread',price:12}, fish:{name:'Fish',price:9},
  iron:{name:'Iron ore',price:4}, ingot:{name:'Ingots',price:12}, crystal:{name:'Crystals',price:15},
  shroom:{name:'Glowcaps',price:6}, amber:{name:'Amber',price:18}, pearl:{name:'Pearls',price:28}, stew:{name:'Stew',price:40}, jewel:{name:'Jewels',price:75},
  coin:{name:'Coins'}, gem:{name:'Gems'},
};

// near: charm points for each neighbour within 10 steps (the placement puzzle)
export const BUILDINGS = {
  hearth:{name:'Hearth',desc:'The heart of the village. Collect taxes here.',r:1.6,hp:160,hidden:1},
  sawmill:{name:'Sawmill',desc:'Saws 2 logs into 1 plank.',lvl:1,cost:{log:10,stone:4},r:2,hp:60,charm:1,near:{lumber:3,house:-2,store:2},max:3,
    conv:{in:{log:2},out:'plank',time:1.3}},
  bench:{name:'Workbench',desc:'Craft tools, bags and gear.',lvl:2,cost:{plank:6,stone:4},r:1.5,hp:50,charm:2,near:{sawmill:2,store:2},max:1},
  house:{name:'Cottage',desc:'Home for 2 villagers who pay taxes and take jobs. Upgrades make room for up to 8.',lvl:3,cost:{plank:10,stone:6},r:1.9,hp:60,charm:3,near:{house:1,well:4,garden:3,market:2,bakery:3,hearth:3,sawmill:-2,kiln:-3,smelter:-3},max:14},
  garden:{name:'Flower garden',desc:'Pretty, and it adds charm.',lvl:3,cost:{log:4,berry:4},r:1.3,hp:30,charm:2,near:{house:2,garden:-1,well:2,statue:3},max:12},
  tower:{name:'Tower',desc:'Shoots raiders on the road. Pick a kind: arrows, boulders, frost or lightning.',lvl:4,cost:{plank:12,stone:10},r:1.3,hp:90,charm:1,near:{wall:1,tower:-2},max:10},
  store:{name:'Storehouse',desc:'Holds everything. Building and crafting also use what is stored. A porter collects goods.',lvl:5,cost:{plank:20,stone:12},r:2.2,hp:90,charm:2,near:{sawmill:2,market:3,kiln:2},max:1,jobs:1,job:'porter'},
  lumber:{name:'Lumber hut',desc:'A villager chops trees and feeds the sawmill.',lvl:5,cost:{plank:14,log:10},r:1.6,hp:50,charm:1,near:{sawmill:3},max:4,jobs:1,job:'lumber'},
  market:{name:'Market stall',desc:'Sell goods for coins, or buy materials.',lvl:5,cost:{plank:12,log:8},r:1.7,hp:50,charm:3,near:{house:2,store:3,bakery:3,well:2},max:1},
  farm:{name:'Wheat field',desc:'Wheat regrows. Walk through to harvest. A villager can work it.',lvl:6,cost:{plank:8,log:8},r:2.4,hp:40,charm:3,near:{farm:2,bakery:4,well:3,sawmill:-1},max:6,jobs:1,job:'farmer',field:1},
  well:{name:'Well',desc:'Fresh water for the whole street.',lvl:6,cost:{stone:16,plank:4},r:1.1,hp:50,charm:3,near:{house:2,garden:2,farm:2,well:-4},max:5},
  kiln:{name:'Brick kiln',desc:'Fires 2 stone into 1 brick.',lvl:7,cost:{stone:24,plank:12},r:1.8,hp:70,charm:1,near:{quarry:3,house:-3,store:2},max:3,
    conv:{in:{stone:2},out:'brick',time:1.8}},
  quarry:{name:'Quarry hut',desc:'A villager mines stone and feeds the kiln.',lvl:7,cost:{plank:16,stone:12},r:1.6,hp:50,charm:1,near:{kiln:3},max:4,jobs:1,job:'quarry'},
  wall:{name:'Palisade',desc:'Blocks the avenue and holds raiders up in front of your towers. You can step through.',lvl:8,cost:{log:4},r:1.4,hp:70,charm:0,near:{},max:60,wall:1},
  barracks:{name:'Guard post',desc:'2 villagers become guards and chase raiders.',lvl:8,cost:{plank:18,brick:12},r:2,hp:110,charm:1,near:{tower:2,wall:1},max:3,jobs:2,job:'guard'},
  cook:{name:'Cookhouse',desc:'Cooks 1 fish and 2 glowcaps into 1 stew. Stew heals a lot in a fight.',lvl:15,cost:{brick:20,plank:20,shroom:6,coin:150},r:1.9,hp:90,charm:6,near:{house:2,market:3},
    conv:{in:{fish:1,shroom:2},out:'stew',time:3}},
  jeweller:{name:'Jeweller',desc:'Turns 2 amber and 1 ingot into 1 jewel, the best thing to sell.',lvl:16,cost:{brick:30,ingot:8,amber:4,coin:250},r:1.9,hp:90,charm:8,near:{market:4,house:1},
    conv:{in:{amber:2,ingot:1},out:'jewel',time:3.5}},
  stable:{name:'Stable',desc:'Buy a horse to ride and pets that help you.',lvl:5,cost:{plank:18,log:14},r:2.2,hp:80,charm:4,near:{farm:3,house:1},max:1},
  lighthouse:{name:'Lighthouse',desc:'A light the whole sea can see.',bonus:'The merchant comes twice as often and rare fish bite more.',lvl:8,r:2,hp:240,charm:25,near:{dock:5},max:1,
    stages:[{coin:250,stone:40,plank:20},{coin:450,stone:50,brick:20},{coin:800,brick:35,plank:40}]},
  windmill:{name:'Great windmill',desc:'Turns day and night for your village.',bonus:'All workshops run 50% faster and wheat grows twice as fast.',lvl:8,r:2,hp:220,charm:22,near:{farm:4,bakery:5},max:1,
    stages:[{coin:400,plank:40,stone:40},{coin:700,plank:60,brick:25},{coin:1200,brick:40,wheat:60}]},
  castle:{name:'Castle',desc:'The pride of the island.',bonus:'Buildings take half damage. Towers and guards hit 50% harder.',lvl:10,r:3.4,hp:500,charm:45,near:{house:1,tower:2,statue:5},max:1,
    stages:[{coin:800,stone:100,plank:60},{coin:1500,brick:60,stone:80},{coin:2500,brick:80,ingot:25,crystal:10}]},
  dock:{name:'Dock',desc:'Sail to other islands.',lvl:9,cost:{plank:24,brick:12},r:2,hp:90,charm:4,near:{market:3},max:1,shore:1},
  smelter:{name:'Smelter',desc:'Melts 2 iron ore and 1 log into 1 ingot.',lvl:10,cost:{brick:20,stone:16},r:1.8,hp:90,charm:1,near:{house:-3,store:2},max:3,
    conv:{in:{iron:2,log:1},out:'ingot',time:2.4}},
  bakery:{name:'Bakery',desc:'Bakes 3 wheat into 1 bread. Bread heals you in a fight.',lvl:11,cost:{brick:16,plank:14},r:1.9,hp:70,charm:4,near:{farm:4,house:3,market:3},max:2,
    conv:{in:{wheat:3},out:'bread',time:2.2}},
  shrine:{name:'Tide shrine',desc:'Offer gems for lasting blessings.',lvl:6,cost:{stone:20,plank:10},r:1.6,hp:90,charm:6,near:{garden:3,well:2},max:1},
  statue:{name:'Founder statue',desc:'A landmark. Lots of charm.',lvl:10,cost:{brick:15,ingot:4},r:1.2,hp:100,charm:12,near:{garden:3,house:1},max:3},
};

for(const k in BUILDINGS)if(BUILDINGS[k].stages)BUILDINGS[k].cost=BUILDINGS[k].stages[0];

// ---------- the city plan: every building has its own place ----------
// "district slot", see city.js for the slots. Order matters: the first entry is built first.
export const LOTS={
  hearth:['0,0 H'],sawmill:['-1,0 U4','1,1 L2','2,1 U1'],bench:['0,0 U1'],store:['0,0 U2'],market:['0,0 U3'],shrine:['0,0 U4'],
  house:['0,0 L2','0,0 L3','0,0 L1','0,0 L4','0,1 U2','0,1 U3','0,1 U1','0,1 U4','0,1 L3','0,1 L4','0,-2 L2','0,-2 L3','0,-2 L1','0,-2 L4','0,2 U2','0,2 U3','0,2 L2','0,2 L3','1,-2 U2','1,-2 U3','1,-2 L2','1,-2 L3','1,2 U2','1,2 U3','1,2 L2','1,2 L3'],
  garden:['0,0 S1','0,0 S2','0,1 S1','0,1 S2','1,-1 S1','1,-1 S2','0,2 S1','1,1 S1','1,-2 S1','1,2 S1','1,2 S2','2,1 S1'],
  well:['0,-1 S1','0,-1 S2','1,1 S2','0,2 S2','2,-1 S1'],statue:['0,-2 S1','0,-2 S2','1,-2 S2'],
  tower:['0,0 T1','0,0 T2','-1,0 T2','-1,0 T1','1,0 T1','1,0 T2','0,1 T1','0,1 T2','0,-1 T1','0,-1 T2','-1,-1 T1','-1,-1 T2','-1,1 T1','-1,1 T2','0,-2 T1','0,-2 T2','1,1 T1','1,1 T2','1,-1 T1','1,-1 T2','0,2 T1','0,2 T2','2,0 T1','2,0 T2','-2,0 T1','-2,0 T2','1,-2 T1','1,-2 T2','1,2 T1','1,2 T2','2,1 T1','2,1 T2','2,-1 T1','2,-1 T2'],
  wall:['-1,0 W1','1,0 W1','0,1 W1','0,-1 W1','-1,-1 W1','-1,1 W1','0,-2 W1','1,1 W1','1,-1 W1','0,2 W1','2,0 W1','-2,0 W1','0,1 W2','0,-1 W2','1,0 W2','-1,0 W2','1,-2 W1','1,2 W1','2,1 W1','2,-1 W1'],
  lumber:['-1,0 L4','-1,-1 L4','-1,-1 U1','-2,0 L4'],kiln:['1,0 U1','2,0 U1','2,1 U2'],quarry:['1,0 L1','1,0 L4','2,0 L1','2,0 L4'],smelter:['1,0 U3','1,1 L3','2,0 U3'],
  farm:['0,-1 U1','0,-1 L1','0,-1 U4','1,-1 U1','1,-1 L4','2,-1 U1','2,-1 L4','2,-1 U4'],stable:['0,1 L2'],bakery:['0,1 L1','1,1 U1','2,1 U4'],
  barracks:['0,-1 L4','-1,1 U4','0,2 L4','2,1 L4'],windmill:['0,-1 U3'],lighthouse:['-1,1 U1'],castle:['0,-2 K'],cook:['1,1 U3'],jeweller:['1,1 U4'],dock:['-1,1 X'],
};
for(const k in BUILDINGS)BUILDINGS[k].max=LOTS[k].length;
export const SMALL={wall:1,garden:1,well:1,statue:1};
// Every tower place can hold any of these.
export const TOWERS={
  arrow:{name:'Archer tower',desc:'Quick arrows at one raider. Long range.',lvl:4,cost:{plank:12,stone:10},range:11,dmg:3,cd:1},
  bomb:{name:'Boulder tower',desc:'Slow and heavy. Hurts everyone close to where it lands.',lvl:7,cost:{plank:14,stone:20,brick:6},range:9.5,dmg:5,cd:2.3,splash:2.8},
  frost:{name:'Frost tower',desc:'Raiders it hits walk at half speed.',lvl:10,cost:{brick:12,ingot:4},range:9,dmg:1.6,cd:1.1,slow:2.2},
  storm:{name:'Storm tower',desc:'Lightning that jumps between up to five raiders.',lvl:13,cost:{brick:16,ingot:6,crystal:5},range:10,dmg:5,cd:1.7,chain:5},
};
// where raw goods come from when they are not on the home island
export const ORE={iron:['frost','Iron ore is'],crystal:['ember','Crystals are'],amber:['fen','Amber is'],shroom:['fen','Mushrooms are'],pearl:['reef','Pearls are']};
export const NEED={iron:1,crystal:2,amber:2,pearl:3},RAW={ingot:'iron',jewel:'amber',stew:'shroom'};

export const RECIPES = {
  axe1:{name:'Stone axe',desc:'2 logs per swing',cost:{plank:4,stone:4},tool:'axe',tier:1,lvl:2},
  pick1:{name:'Stone pickaxe',desc:'2 stone per swing, can break iron',cost:{plank:5,stone:6},tool:'pick',tier:1,lvl:2},
  pack1:{name:'Canvas bag',desc:'Carry 30 of each thing',cost:{plank:8,berry:4},tool:'pack',tier:1,lvl:2},
  sword1:{name:'Sharp sword',desc:'Damage 4',cost:{plank:6,stone:8},tool:'sword',tier:1,lvl:4},
  rod:{name:'Fishing rod',desc:'Fish from any shore',cost:{plank:5,log:4},tool:'rod',tier:1,lvl:5},
  boots1:{name:'Walking boots',desc:'Walk 15% faster',cost:{plank:8,wheat:10},tool:'boots',tier:1,lvl:6},
  pack2:{name:'Carrier frame',desc:'Carry 60 of each thing',cost:{plank:20,brick:8},tool:'pack',tier:2,lvl:7},
  axe2:{name:'Iron axe',desc:'3 logs per swing',cost:{ingot:5,plank:12},tool:'axe',tier:2,lvl:9},
  pick2:{name:'Iron pickaxe',desc:'3 per swing, can break crystal',cost:{ingot:6,plank:10},tool:'pick',tier:2,lvl:9},
  sword2:{name:'Iron sword',desc:'Damage 7',cost:{ingot:8,plank:6},tool:'sword',tier:2,lvl:9},
  pack3:{name:'Trader pack',desc:'Carry 100 of each thing',cost:{ingot:8,plank:30,wheat:20},tool:'pack',tier:3,lvl:10},
  boots2:{name:'Wind boots',desc:'Walk 30% faster',cost:{ingot:6,crystal:4},tool:'boots',tier:2,lvl:11},
  axe3:{name:'Crystal axe',desc:'5 logs per swing',cost:{crystal:8,ingot:8},tool:'axe',tier:3,lvl:11},
  armor1:{name:'Shell armour',desc:'20 more health',cost:{ingot:12,crystal:5},tool:'armor',tier:1,lvl:14},
  pick3:{name:'Crystal pickaxe',desc:'5 per swing, can crack pearl shells',cost:{crystal:12,ingot:10},tool:'pick',tier:3,lvl:16},
  pack4:{name:'Giant pack',desc:'Carry 160 of each thing',cost:{amber:8,ingot:12,plank:40},tool:'pack',tier:4,lvl:17},
  sword4:{name:'Amber blade',desc:'Damage 18',cost:{amber:15,crystal:10,ingot:8},tool:'sword',tier:4,lvl:19},
  armor2:{name:'Pearl armour',desc:'50 more health',cost:{pearl:8,ingot:15},tool:'armor',tier:2,lvl:20},
  sword5:{name:'Pearl blade',desc:'Damage 27',cost:{pearl:15,amber:10},tool:'sword',tier:5,lvl:26},
  sword3:{name:'Crystal blade',desc:'Damage 12',cost:{crystal:10,ingot:10},tool:'sword',tier:3,lvl:11},
};
export const PACK=[15,30,60,100,160], POWER=[1,2,3,5], DMG=[1.5,4,7,12,18,27],ARMOR=[0,20,50], SPEED=[1,1.15,1.3];

// w = how common, hard = how wild it fights, meat = fish items you get
export const FISH = {
  minnow:{name:'Pebble minnow',c:'#9fb4bd',w:34,hard:.55,meat:1,kg:[.1,.4],coin:0},
  bream:{name:'Copper bream',c:'#d98a55',w:28,hard:.75,meat:1,kg:[.5,1.8],coin:0},
  mackerel:{name:'Tide mackerel',c:'#4d9db8',w:20,hard:.95,meat:2,kg:[.8,2.6],coin:4},
  puffer:{name:'Sunny puffer',c:'#f2c14e',w:10,hard:1.1,meat:2,kg:[1,3.5],coin:10},
  moon:{name:'Moonfin',c:'#a58be0',w:6,hard:1.3,meat:3,kg:[3,9],coin:25},
  golden:{name:'Golden king carp',c:'#ffb400',w:2,hard:1.5,meat:4,kg:[6,18],coin:60,gem:1},
};

export const BLESS = {
  haste:{name:'Swift tide',desc:'Swing 10% faster per rank',max:4},
  luck:{name:'Lucky shell',desc:'15% chance of a bonus item per rank',max:4},
  aim:{name:'Keen eyes',desc:'Towers and guards hit 25% harder per rank',max:4},
  heart:{name:'Sea heart',desc:'+10 health per rank',max:4},
};

// k = kind of goal. hint is shown under the goal the arrow points at.
export const LEVELS = [
  {name:'Washed ashore',goals:[{k:'get',i:'log',n:10,t:'Chop 10 logs',h:'Walk up to a tree and stand still. You chop by yourself.'},
    {k:'build',b:'sawmill',n:1,t:'Build a sawmill',h:'Stand on its ring to deliver logs and stone.'},
    {k:'get',i:'plank',n:6,t:'Saw 6 planks',h:'Bring logs to the ring in front of the sawmill and wait for planks.'}]},
  {name:'First tools',goals:[{k:'build',b:'bench',n:1,t:'Build a workbench',h:'Stand on its ring to deliver.'},
    {k:'craft',r:'axe1',t:'Craft a stone axe',h:'Stand on the ring at the workbench and press Craft.'},
    {k:'land',n:1,t:'Open Stonefield',h:'Stand at the sign at the end of the street and pay for a new district.'}]},
  {name:'A place to sleep',goals:[{k:'build',b:'house',n:2,t:'Build 2 cottages',h:'Every cottage brings 2 villagers.'},
    {k:'craft',r:'pick1',t:'Craft a stone pickaxe',h:'Craft it at the workbench.'},
    {k:'charm',n:16,t:'Reach 16 charm',h:'Every finished building adds charm. Gardens are cheap.'}]},
  {name:'Claws in the water',goals:[{k:'craft',r:'sword1',t:'Craft a sword',h:'Craft it at the workbench.'},
    {k:'build',b:'tower',n:1,t:'Build a tower',h:'Towers shoot raiders on the road by themselves.'},
    {k:'raid',n:1,t:'Survive the first raid',h:'Red arrows show the road they take to your hearth. Stop them before they get there.'}]},
  {name:'Many hands',goals:[{k:'build',b:'lumber',n:1,t:'Build a lumber hut',h:'A free villager will start to chop for you.'},
    {k:'build',b:'store',n:1,t:'Build a storehouse',h:'Goods in the storehouse can be used from anywhere on the island.'},
    {k:'build',b:'market',n:1,t:'Build a market stall',h:'Sell what you do not need.'},
    {k:'earn',n:60,t:'Earn 60 coins from sales',h:'Planks sell better than logs.'}]},
  {name:'Harvest time',goals:[{k:'build',b:'farm',n:1,t:'Plant a wheat field',h:'Walk through ripe wheat to harvest it.'},
    {k:'get',i:'wheat',n:18,t:'Harvest 18 wheat',h:'Ripe wheat is tall and golden.'},
    {k:'get',i:'fish',n:3,t:'Catch 3 fish',h:'Stand at any shore and press Fish. Rings on the water hide the best fish.'}]},
  {name:'Stone and fire',goals:[{k:'build',b:'kiln',n:1,t:'Build a brick kiln',h:'The kiln turns stone into bricks.'},
    {k:'get',i:'brick',n:12,t:'Fire 12 bricks',h:'Bring stone to the kiln.'},
    {k:'land',n:3,t:'Open 3 new districts',h:'The Build list shows every district and what it holds.'},{k:'towerk',v:'bomb',t:'Build a boulder tower',h:'Stand at an empty tower place and press Choose.'}]},
  {name:'Hold the road',goals:[{k:'build',b:'tower',n:4,t:'Have 4 towers',h:'Build them where the red arrows pass.'},{k:'build',b:'wall',n:2,t:'Build 2 palisades',h:'Raiders have to break them. Best close to a tower.'},
    {k:'build',b:'barracks',n:1,t:'Build a guard post',h:'It needs 2 villagers. Build or upgrade cottages if nobody is free.'},
    {k:'raid',n:3,t:'Survive 3 raids',h:'Tap the raid timer to call the next raid early for a bigger reward.'}]},
  {name:'Set sail',goals:[{k:'build',b:'dock',n:1,t:'Build a dock',h:'Follow the arrow to its place by the water.'},
    {k:'visit',m:'frost',t:'Sail to Frostpine',h:'Stand at the dock and press Sail.'},
    {k:'get',i:'iron',n:14,t:'Mine 14 iron ore',h:'Dark rocks with orange spots.'}]},
  {name:'Hot metal',goals:[{k:'build',b:'smelter',n:1,t:'Build a smelter',h:'It melts iron ore with logs.'},
    {k:'get',i:'ingot',n:10,t:'Smelt 10 ingots',h:'Each ingot takes 2 iron ore and 1 log. Sail to Frostpine for more ore.'},
    {k:'camp',n:2,t:'Clear 2 Snapclaw camps',h:'Camps guard chests on the other islands.'},{k:'towerk',v:'frost',t:'Build a frost tower',h:'Stand at an empty tower place and press Choose.'}]},
  {name:'A proper village',goals:[{k:'build',b:'bakery',n:1,t:'Build a bakery',h:'It turns wheat into bread.'},
    {k:'get',i:'bread',n:5,t:'Bake 5 bread',h:'Bring wheat to the bakery.'},
    {k:'charm',n:70,t:'Reach 70 charm',h:'Finish gardens, wells and cottages.'},
    {k:'treasure',n:4,t:'Dig up 4 treasures',h:'Look for crosses on the ground.'}]},
  {name:'King Brine',goals:[{k:'visit',m:'ember',t:'Sail to Ember Reach',h:'The dock can take you there now.'},
    {k:'get',i:'crystal',n:10,t:'Mine 10 crystals',h:'You need an iron pickaxe.'},
    {k:'boss',n:1,t:'Defeat King Brine',h:'Step out of the red circle before he slams.'}]},
  // rel = counted from the start of the level
  {name:'Open for business',goals:[{k:'trade',n:1,rel:1,t:'Trade with the merchant',h:'The merchant lands every few minutes. Tap the purple button when it shows.'},
    {k:'quest',n:3,rel:1,t:'Help 3 villagers',h:'Look for the villager with a ! above the head.'},{k:'get',i:'bread',n:10,rel:1,t:'Bake 10 bread',h:'Bring wheat to the bakery.'},{k:'towerk',v:'storm',t:'Build a storm tower',h:'Stand at an empty tower place and press Choose.'}]},
  {name:'Into the fen',goals:[{k:'visit',m:'fen',n:1,t:'Sail to Gloomfen',h:'A misty new island. The dock takes you there.'},{k:'get',i:'shroom',n:15,t:'Pick 15 glowcaps',h:'Giant glowing mushrooms.'},{k:'camp',n:2,rel:1,t:'Clear 2 camps',h:'The black Brutes hit hard. Bring bread.'}]},
  {name:'Something is cooking',goals:[{k:'build',b:'cook',n:1,t:'Build a cookhouse',h:'It turns fish and glowcaps into stew.'},{k:'get',i:'stew',n:6,t:'Cook 6 stews',h:'1 fish and 2 glowcaps make 1 stew.'},{k:'album',n:3,t:'Catch 3 kinds of fish',h:'Rings on the water hide the rare ones.'}]},
  {name:'Golden sap',goals:[{k:'get',i:'amber',n:14,t:'Mine 14 amber',h:'Golden lumps on Gloomfen.'},{k:'build',b:'jeweller',n:1,t:'Build a jeweller',h:'Jewels sell for a lot of gold.'},{k:'get',i:'jewel',n:5,t:'Make 5 jewels',h:'2 amber and 1 ingot make 1 jewel.'}]},
  {name:'Growing families',goals:[{k:'rank',b:'house',n:4,t:'Upgrade a cottage to rank 4',h:'Stand on its ring and press Manage.'},{k:'pop',n:16,t:'Have 16 villagers',h:'Build and upgrade cottages.'},{k:'quest',n:4,rel:1,t:'Help 4 villagers',h:'Look for the villager with a !.'}]},
  {name:'Night watch',goals:[{k:'build',b:'tower',n:9,t:'Have 9 towers',h:'Cover every road the raiders use.'},{k:'craft',r:'armor1',t:'Craft shell armour',h:'Craft it at the workbench.'},{k:'raid',n:3,rel:1,t:'Beat 3 more raids',h:'Tap the raid timer to call them early.'}]},
  {name:'Light the way',goals:[{k:'projects',n:1,t:'Finish a big project',h:'Lighthouse, windmill or castle. The Build list shows you where.'},{k:'earn',n:700,rel:1,t:'Earn 700 coins from sales',h:'Jewels and stew sell best.'},{k:'treasure',n:3,rel:1,t:'Dig up 3 treasures',h:'The dog finds them faster.'}]},
  {name:'The pearl reef',goals:[{k:'craft',r:'pick3',t:'Craft a crystal pickaxe',h:'Craft it at the workbench.'},{k:'visit',m:'reef',n:1,t:'Sail to Pearl Reef',h:'The last island. Strong raiders live there.'},{k:'get',i:'pearl',n:8,t:'Crack 8 pearls',h:'Giant shells hold the pearls.'}]},
  {name:'Deep divers',goals:[{k:'camp',n:2,rel:1,t:'Clear 2 camps',h:'Camps come back after ten minutes.'},{k:'craft',r:'armor2',t:'Craft pearl armour',h:'Craft it at the workbench.'},{k:'get',i:'fish',n:14,rel:1,t:'Catch 14 fish',h:'Golden bait from the merchant helps.'}]},
  {name:'Full barns',goals:[{k:'build',b:'farm',n:3,t:'Have 3 wheat fields',h:'Upgrades give a field more farmers.'},{k:'get',i:'wheat',n:120,rel:1,t:'Harvest 120 wheat',h:'What your farmers harvest counts too.'},{k:'get',i:'stew',n:14,rel:1,t:'Cook 14 stews',h:'Bring fish and glowcaps to the cookhouse.'}]},
  {name:'Sharp edges',goals:[{k:'craft',r:'sword4',t:'Craft an amber blade',h:'Craft it at the workbench.'},{k:'rank',b:'tower',n:3,t:'Upgrade a tower to rank 3',h:'Stand on its ring and press Manage.'},{k:'raid',n:3,rel:1,t:'Beat 3 more raids',h:'Tap the raid timer to call them early.'}]},
  {name:'A real town',goals:[{k:'build',b:'house',n:6,t:'Have 6 cottages',h:'New districts have room for more.'},{k:'pop',n:26,t:'Have 26 villagers',h:'Build and upgrade cottages.'},{k:'charm',n:200,t:'Reach 200 charm',h:'Gardens, wells, statues and big projects add the most.'}]},
  {name:'Master traders',goals:[{k:'trade',n:4,rel:1,t:'Trade 4 times',h:'With a lighthouse the merchant comes twice as often.'},{k:'get',i:'jewel',n:12,rel:1,t:'Make 12 jewels',h:'2 amber and 1 ingot make 1 jewel.'},{k:'earn',n:2000,rel:1,t:'Earn 2000 coins from sales',h:'Jewels sell best.'}]},
  {name:'Legends of the sea',goals:[{k:'album',n:5,t:'Catch 5 kinds of fish',h:'Fish at the rings and use golden bait.'},{k:'get',i:'fish',n:20,rel:1,t:'Catch 20 fish',h:'Any shore will do.'},{k:'quest',n:5,rel:1,t:'Help 5 villagers',h:'Look for the villager with a !.'}]},
  {name:'Smoke and steel',goals:[{k:'rank',b:'sawmill',n:4,t:'Upgrade a sawmill to rank 4',h:'Stand on its ring and press Manage.'},{k:'rank',b:'quarry',n:4,t:'Upgrade a quarry hut to rank 4',h:'Stand on its ring and press Manage.'},{k:'projects',n:2,t:'Finish 2 big projects',h:'The Build list shows you where.'}]},
  {name:'Black shells',goals:[{k:'craft',r:'sword5',t:'Craft a pearl blade',h:'Craft it at the workbench.'},{k:'build',b:'tower',n:16,t:'Have 16 towers',h:'Cover every road the raiders use.'},{k:'raid',n:4,rel:1,t:'Beat 4 more raids',h:'Tap the raid timer to call them early.'}]},
  {name:'Crown of the island',goals:[{k:'projects',n:3,t:'Finish all 3 big projects',h:'The Build list shows you where.'},{k:'charm',n:300,t:'Reach 300 charm',h:'Statues, gardens and upgrades.'},{k:'land',n:13,t:'Open 13 new districts',h:'The Build list shows every district and what it holds.'}]},
  {name:'The Pearl Queen',goals:[{k:'get',i:'pearl',n:25,rel:1,t:'Crack 25 pearls',h:'On Pearl Reef.'},{k:'earn',n:4000,rel:1,t:'Earn 4000 coins from sales',h:'Jewels sell best.'},{k:'boss2',n:1,t:'Defeat the Pearl Queen',h:'She slams three times in a row. Keep moving.'}]},
];
// After the story: goals keep coming, bigger each time.
export function endless(l){const n=l-LEVELS.length,A=[['get','jewel',10,'Make','jewels'],['get','fish',15,'Catch','fish'],['get','pearl',12,'Crack','pearls'],['get','stew',12,'Cook','stews'],['get','ingot',20,'Smelt','ingots']][n%5],c=A[2]+n*2;return {name:'Village legend '+n,goals:[
  {k:'get',i:A[1],n:c,rel:1,t:`${A[3]} ${c} ${A[4]}`,h:'Keep the village busy.'},n%2?{k:'raid',n:2,rel:1,t:'Beat 2 more raids',h:'They get stronger every time.'}:{k:'camp',n:3,rel:1,t:'Clear 3 camps',h:'Camps come back after ten minutes.'},
  n%3?{k:'quest',n:4,rel:1,t:'Help 4 villagers',h:'Look for the villager with a !.'}:{k:'earn',n:1500+n*200,rel:1,t:`Earn ${1500+n*200} coins from sales`,h:'Jewels sell best.'}]}}

const R=(d,o)=>o[Math.min(d,o.length-1)];
export const MAPS = {
  home:{name:'Tidewood',
    sky:['#8ecbe3','#fde6cf'],water:['#7fdcd0','#2f9fb5']},
  frost:{name:'Frostpine',info:'Snow, iron ore and Snapclaw camps.',rad:3,open:2,skip:[[3,0],[-3,3],[0,-3]],lvl:9,
    price:()=>({plank:20,coin:60}),sky:['#9db9e6','#f3e9f5'],water:['#a9dcea','#4b83b4']},
  fen:{name:'Gloomfen',info:'Mist, glowcaps, amber and heavy Brutes.',rad:3,open:2,skip:[[0,3],[3,-3],[-3,1]],lvl:14,price:()=>({plank:40,coin:200}),sky:['#6f8fa6','#c9d8cf'],water:['#8cc7b0','#2f6f78']},
  reef:{name:'Pearl Reef',info:'Pearls, coral trees and the Pearl Queen.',rad:3,open:2,skip:[[3,0],[-3,3],[-1,-2]],lvl:20,price:()=>({brick:40,coin:400}),sky:['#7cc4e8','#ffe0e6'],water:['#a6f0e4','#2a9fc4']},
  ember:{name:'Ember Reach',info:'Hot sand, crystals and King Brine.',rad:3,open:3,skip:[[3,0],[3,-3],[-3,0],[0,-3]],lvl:12,
    price:()=>({}),sky:['#c98fa0','#ffd6a8'],water:['#8ad0c4','#3c7f94']},
};
export const BIOMES = {
  meadow:{grass:'#b9d273',alt:'#a6c766',cliff:'#dcb48a',tree:['oak','oak','birch']},
  autumn:{grass:'#e3c777',alt:'#d9b566',cliff:'#cf9a78',tree:['maple','maple','oak']},
  blossom:{grass:'#cfdc94',alt:'#e6d3a8',cliff:'#e2b3a0',tree:['cherry','cherry','birch']},
  pine:{grass:'#93bf7c',alt:'#7fae70',cliff:'#b9a58f',tree:['pine','pine','oak']},
  snow:{grass:'#f4f6fb',alt:'#e2eaf6',cliff:'#a9b4cc',tree:['snowpine']},
  ice:{grass:'#dcebf5',alt:'#c9deef',cliff:'#93a9c9',tree:['snowpine']},
  moss:{grass:'#8fb89a',alt:'#7da98d',cliff:'#77708a',tree:['fenoak','fenoak','dead']},
  bog:{grass:'#a3ad83',alt:'#94a078',cliff:'#6f687c',tree:['fenoak']},
  coral:{grass:'#f7cfc0',alt:'#f0bdb6',cliff:'#c48a9c',tree:['coral','coral','palm']},
  shell:{grass:'#fbe9d6',alt:'#f3dac6',cliff:'#cf9ca8',tree:['coral','palm']},
  ash:{grass:'#cf9d7d',alt:'#c08a6e',cliff:'#8f5f5c',tree:['palm','dead']},
  sand:{grass:'#efcf9c',alt:'#e6c08a',cliff:'#c98a68',tree:['palm']},
};
