(function(){function initSongwonMap(){
// SONGWON — V1.5.2 — script complet
(()=>{
const svg=document.querySelector('.sw-map svg');if(!svg)return;
const NS='http://www.w3.org/2000/svg';
const q=s=>svg.querySelector(s), qa=s=>[...svg.querySelectorAll(s)];
qa('[data-generated],#road-network,#urban-buildings').forEach(e=>e.remove());
let seed=1995;const random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646};const range=(a,b)=>a+random()*(b-a);
function create(tag,attrs,parent){const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));parent.appendChild(e);return e;}
function point(x,y){const p=svg.createSVGPoint();p.x=x;p.y=y;return p;}
const inside=(s,x,y)=>s.isPointInFill(point(x,y));
const forest=q('.map-forest'),rural=q('.map-rural'),nature=q('#nature'),vegetation=q('#vegetation'),river=q('.map-water-bank'),zones=qa('#districts path');
if(!forest||!rural||!nature||!vegetation)return;
// Paysage V1.2
vegetation.querySelectorAll('use').forEach(e=>e.remove());
const trees=create('g',{'data-generated':'trees'},vegetation);
for(let y=12;y<230;y+=17)for(let x=10;x<800;x+=19){const tx=x+range(-5,5),ty=y+range(-5,5);if(!inside(forest,tx,ty)||random()<.23)continue;if(river&&river.isPointInStroke(point(tx,ty)))continue;if(zones.some(z=>inside(z,tx,ty)))continue;create('use',{href:'#tree-symbol',class:'map-generated-tree',transform:`translate(${tx} ${ty}) scale(${range(.32,.62)})`},trees);}
const clip=create('clipPath',{id:'sw-rural-clip','data-generated':'clip'},q('defs'));create('path',{d:rural.getAttribute('d')},clip);
const fields=create('g',{'data-generated':'fields','clip-path':'url(#sw-rural-clip)'},nature),colors=['#bfc79e','#cbd1a9','#d6d8b6','#aebc91','#c3c6a0','#d9d4ad','#b8c5a1'],nodes=[];
for(let r=0;r<=12;r++){nodes[r]=[];for(let c=0;c<=20;c++)nodes[r][c]=[c*44-40+range(-8,8),300+r*32+c*5+range(-6,6)];}
for(let r=0;r<12;r++)for(let c=0;c<20;c++)create('polygon',{points:[nodes[r][c],nodes[r][c+1],nodes[r+1][c+1],nodes[r+1][c]].map(p=>p.join(',')).join(' '),fill:colors[Math.floor(random()*colors.length)],class:'map-generated-field'},fields);
const greenhouses=create('g',{'data-generated':'greenhouses','clip-path':'url(#sw-rural-clip)'},nature),sites=[[55,420],[135,515],[350,570],[540,595]];
for(const [x,y] of sites){const g=create('g',{transform:`translate(${x} ${y}) rotate(25)`},greenhouses);for(let i=0;i<4;i++)create('rect',{x:i*10,y:0,width:7,height:32,rx:2,class:'map-generated-greenhouse'},g);}
// Réseau routier : pont sud déplacé au sud du croisement ferroviaire
const roads=create('g',{id:'road-network'},svg);svg.insertBefore(roads,q('#railway'));
function draw(d,type){if(type==='main')create('path',{d,class:'map-road-edge'},roads);create('path',{d,class:'map-road-'+type},roads);}
const network={main:['M-10 252 Q135 255 240 231 T412 219 L532 246 Q650 255 810 318','M112 -10 Q120 88 175 175 L300 275 Q362 338 369 431 L412 635','M-10 337 Q175 356 312 369 Q420 390 480 449 L560 482 Q662 475 810 504'],secondary:['M12 100 L137 125 250 187 312 219','M50 162 L150 187 231 237','M237 94 L219 156 194 200','M65 85 L82 142 110 180','M292 150 L275 198 255 230','M38 212 L75 300 200 337','M131 250 L150 325','M225 244 L250 337','M0 290 Q125 310 280 350','M65 265 L200 295','M325 212 Q338 268 344 325 L400 369','M288 268 Q350 252 462 281','M331 319 Q405 310 481 331','M406 225 Q415 280 425 350','M365 195 L385 245','M544 244 L537 375 625 437','M612 262 L600 419','M687 287 L675 437','M762 306 L750 475','M525 306 L800 375','M525 356 L800 431','M687 437 L712 500','M762 462 L768 512','M690 475 L800 520'],alley:['M350 270 L390 280 402 313','M380 240 L370 280','M420 285 L450 305 460 340','M350 335 L380 350','M320 290 L345 305'],rural:['M50 350 Q100 450 225 500 T325 635','M-10 512 Q187 525 375 562 T662 625','M175 410 Q225 450 300 470','M420 500 Q480 545 520 625','M50 580 L150 530'],trail:['M500 219 Q562 137 625 162 T750 68','M625 162 Q687 200 800 125','M625 162 Q600 90 550 30','M175 65 Q220 25 300 40','M700 185 Q735 155 780 160']};
for(const [type,paths] of Object.entries(network))paths.forEach(d=>draw(d,type));
// Les ponts suivent exactement la chaussée aux intersections avec la rivière.
const mains=qa('.map-road-main');for(const road of mains){const len=road.getTotalLength();let hits=[];for(let s=0;s<=len;s+=1){const p=road.getPointAtLength(s);if(river.isPointInStroke(p))hits.push(s);}if(!hits.length)continue;let runs=[];for(const s of hits){if(!runs.length||s-runs.at(-1).at(-1)>2)runs.push([]);runs.at(-1).push(s);}for(const run of runs){let d='';for(let s=Math.max(0,run[0]-3);s<=Math.min(len,run.at(-1)+3);s+=1){const p=road.getPointAtLength(s);d+=(d?' L':'M')+p.x+' '+p.y;}create('path',{d,class:'map-bridge'},roads);create('path',{d,class:'map-road-main'},roads);}}
// V1.4 : bâti, avec marges autour des infrastructures
const buildings=create('g',{id:'urban-buildings'},svg);svg.insertBefore(buildings,q('#river')||roads);
const obstacles=[...qa('#road-network path'),river,q('.rail-base')].filter(Boolean).map(p=>{const width=parseFloat(getComputedStyle(p).strokeWidth)||3;const len=p.getTotalLength(),samples=[];for(let s=0;s<len;s+=3)samples.push(p.getPointAtLength(s));samples.push(p.getPointAtLength(len));return{samples,r:width/2+2};});
const landmarks=[
 {x:370,y:255,w:19,h:12,a:0,type:'plaza'},
 {x:435,y:259,w:23,h:12,a:12,type:'market'},
 {x:565,y:283,w:28,h:20,a:8,type:'school'},
 {x:646,y:385,w:28,h:20,a:14,type:'park'},
 {x:125,y:232,w:35,h:12,a:28,type:'station'}
];
const occupied=landmarks.map(s=>({x:s.x,y:s.y,ex:s.w/2+3,ey:s.h/2+3}));seed=199504;
function building(zone,type,x,y,w,h,angle,garden=false){const a=angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),pad=garden?3:0;const ex=(w/2+pad)*Math.abs(cs)+(h/2+pad)*Math.abs(sn),ey=(w/2+pad)*Math.abs(sn)+(h/2+pad)*Math.abs(cs);if(x-ex<2||x+ex>798||y-ey<2||y+ey>623)return;for(const dx of [-ex,0,ex])for(const dy of [-ey,0,ey])if(!inside(zone,x+dx,y+dy))return;if(occupied.some(b=>Math.abs(x-b.x)<ex+b.ex+1&&Math.abs(y-b.y)<ey+b.ey+1))return;
for(const o of obstacles)for(const p of o.samples){if(Math.abs(p.x-x)>ex+o.r||Math.abs(p.y-y)>ey+o.r)continue;const dx=p.x-x,dy=p.y-y,u=dx*cs+dy*sn,v=-dx*sn+dy*cs;if(Math.hypot(Math.max(0,Math.abs(u)-w/2-pad),Math.max(0,Math.abs(v)-h/2-pad))<o.r+1.5)return;}
if(type==='rural'&&(zones.some(z=>inside(z,x,y))||sites.some(([sx,sy])=>Math.hypot(x-sx,y-sy)<55)))return;
occupied.push({x,y,ex,ey});const g=create('g',{transform:`translate(${x} ${y}) rotate(${angle})`},buildings);if(garden)create('rect',{x:-w/2-3,y:-h/2-3,width:w+6,height:h+6,rx:1,class:'map-building-garden'},g);create('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:.5,class:'map-building map-building-'+type},g);if(['industrial','center','rural'].includes(type))create('path',{d:`M${-w/2+1} 0 H${w/2-1}`,class:'map-building-roof'},g);}
// Implantation prioritaire le long des rues, puis remplissage léger.
const configs=[['west',18,10,8,true],['station',15,12,8,false],['center',9,6.5,5,false],['east',24,20,7,false],['industrial',24,18,9,false]];
const streets=qa('.map-road-main,.map-road-secondary,.map-road-alley');
zones.slice(0,5).forEach((z,i)=>{
 const [type,step,w,h,garden]=configs[i];
 for(const road of streets){const len=road.getTotalLength();for(let t=step/2;t<len;t+=step){
 const p=road.getPointAtLength(t),n=road.getPointAtLength(Math.min(len,t+1));const angle=Math.atan2(n.y-p.y,n.x-p.x),offset=h/2+(garden?3:0)+8;
 for(const side of [-1,1]){const x=p.x-Math.sin(angle)*offset*side,y=p.y+Math.cos(angle)*offset*side;if(inside(z,x,y))building(z,type,x,y,w*range(.85,1.1),h,angle*180/Math.PI,garden);}
 }}
 const box=z.getBBox(),stride=type==='industrial'?7:step;
 for(let y=box.y+stride/2;y<box.y+box.height;y+=stride)for(let x=box.x+stride/2;x<box.x+box.width;x+=stride){if(type!=='industrial'&&random()<.45)continue;building(z,type,x,y,w,h,type==='east'||type==='industrial'?14:range(-12,12),garden);}
});
// Bosquets dans les espaces non bâtis, sans empiéter sur les infrastructures.
const greens=create('g',{'data-generated':'transition-green'},svg);svg.insertBefore(greens,buildings);
for(let y=55;y<565;y+=13)for(let x=8;x<795;x+=14){const tx=x+range(-4,4),ty=y+range(-4,4);if(inside(forest,tx,ty)||inside(rural,tx,ty)||zones.some(z=>inside(z,tx,ty)))continue;if(obstacles.some(o=>o.samples.some(p=>Math.hypot(p.x-tx,p.y-ty)<o.r+5)))continue;if(random()<.55)continue;create('ellipse',{cx:tx,cy:ty,rx:range(3,7),ry:range(2,5),class:'map-transition-green'},greens);if(random()<.4)create('use',{href:'#tree-symbol',class:'map-transition-tree',transform:`translate(${tx} ${ty}) scale(.35)`},greens);}
// Espaces verts entre les immeubles.
for(let y=270;y<470;y+=12)for(let x=530;x<795;x+=12){if(!inside(zones[3],x,y)||random()<.7||occupied.some(b=>Math.abs(x-b.x)<b.ex+5&&Math.abs(y-b.y)<b.ey+5)||obstacles.some(o=>o.samples.some(p=>Math.hypot(p.x-x,p.y-y)<o.r+5)))continue;create('ellipse',{cx:x,cy:y,rx:5,ry:3,class:'map-transition-green'},greens);}
// Pont ferroviaire : garde-corps parallèles à la voie existante.
const rail=q('.rail-base'),railGroup=q('#railway');if(rail&&river&&railGroup){const len=rail.getTotalLength(),hits=[];for(let t=0;t<=len;t+=.5){if(river.isPointInStroke(rail.getPointAtLength(t)))hits.push(t);}if(hits.length){const a=rail.getPointAtLength(Math.max(0,hits[0]-5)),b=rail.getPointAtLength(Math.min(len,hits.at(-1)+5)),ang=Math.atan2(b.y-a.y,b.x-a.x);for(const side of [-1,1]){const dx=-Math.sin(ang)*6*side,dy=Math.cos(ang)*6*side;create('path',{'data-generated':'rail-bridge',d:`M${a.x+dx} ${a.y+dy} L${b.x+dx} ${b.y+dy}`,class:'map-rail-bridge'},railGroup);}}}
for(const [x,y] of [[85,470],[205,510],[310,545],[455,555],[620,585]])for(let i=0;i<12;i++)building(rural,'rural',x+range(-22,22),y+range(-18,18),range(6,10),range(5,8),range(-25,25));
// V1.5.1 — équipements et marqueurs
const amenities=create('g',{'data-generated':'amenities'},svg);svg.insertBefore(amenities,q('#river')||roads);
for(const s of landmarks){const g=create('g',{transform:`translate(${s.x} ${s.y}) rotate(${s.a})`},amenities);
 const rect=(x,y,w,h,cl)=>create('rect',{x,y,width:w,height:h,rx:1,class:cl},g);
 rect(-s.w/2,-s.h/2,s.w,s.h,'map-site map-site-'+s.type);
 if(s.type==='plaza'){create('circle',{cx:0,cy:0,r:3,class:'map-site-roof'},g);}
 if(s.type==='market'){for(let i=0;i<3;i++)rect(-10+i*7,-4,6,8,'map-site-roof');}
 if(s.type==='school'){rect(-12,-8,24,5,'map-site-roof');rect(-12,-1,7,9,'map-site-roof');}
 if(s.type==='park'){for(const [x,y] of [[-8,-4],[7,4],[8,-5],[-7,5]])create('use',{href:'#tree-symbol',transform:`translate(${x} ${y}) scale(.32)`,class:'map-transition-tree'},g);}
 if(s.type==='station'){rect(-15,-4,30,7,'map-site-roof');rect(-16,7,32,2,'map-site-platform');}
}
// Géométrie SVG des pictogrammes Lucide (ISC), intégrée sans dépendance externe.
const icons={
 landmark:'M3 22h18 M6 18v-7 M10 18v-7 M14 18v-7 M18 18v-7 M2 8l10-6 10 6z',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 columns:'M3 3h18v18H3z M9 3v18 M15 3v18',
 store:'M3 9l2-6h14l2 6 M3 9v12h18V9 M3 9q3 5 6 0 3 5 6 0 3 5 6 0 M9 21v-7h6v7',
 basket:'M3 10h18l-2 10H5z M8 10l4-7 4 7 M9 14v3 M15 14v3',
 utensils:'M4 3v7a3 3 0 0 0 6 0V3 M7 3v19 M20 3c-5 3-5 9 0 9v10',
 building:'M6 22V2h12v20 M2 22h20 M10 6h.01 M14 6h.01 M10 10h.01 M14 10h.01 M10 14h.01 M14 14h.01 M10 22v-4h4v4',
 library:'M4 3v18 M9 3v18 M14 4l5 16 M2 21h20',
 shield:'M12 22S3 18 3 10V5l9-3 9 3v5c0 8-9 12-9 12z',
 house:'M3 10l9-8 9 8v11H3z M9 21v-7h6v7',
 school:'M3 22V10l9-8 9 8v12 M2 22h20 M9 22v-6h6v6 M12 7v4 M10 9h4',
 bag:'M4 7h16l1 14H3z M8 8V5a4 4 0 0 1 8 0v3',
 gamepad:'M6 8h12c3 0 5 9 3 11-2 2-5-3-7-3h-4c-2 0-5 5-7 3-2-2 0-11 3-11z M7 10v5 M4.5 12.5h5 M16 11h.01 M19 14h.01',
 videotape:'M2 5h20v14H2z M7 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M17 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M7 15h10',
 coffee:'M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 9h2a3 3 0 0 1 0 6h-2 M2 22h18 M7 2v3 M12 2v3',
 cross:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 trees:'M10 2L3 12h4l-5 6h16l-5-6h4z M10 18v4 M17 3l5 9h-3l3 5h-3 M19 17v5',
 dumbbell:'M2 9v6 M5 6v12 M19 6v12 M22 9v6 M5 12h14',
 train:'M5 4q0-2 7-2t7 2v12q0 3-3 3H8q-3 0-3-3z M5 11h14 M12 3v8 M8 15h.01 M16 15h.01 M8 19l-3 3 M16 19l3 3',
 wheat:'M3 22L20 5 M8 17C1 17 2 10 3 9c5 0 7 4 5 8 M12 13C5 13 6 6 7 5c5 0 7 4 5 8 M12 13c0 7 7 6 8 5 0-5-4-7-8-5 M16 9c0 7 7 6 8 5-1-5-4-7-8-5 M16 9c-2-5 1-8 5-8 1 4-1 7-5 8'
};
// [nom, icône, x, y, secteur, niveau] — positions éditables
const places=[
 ['Le centre ancien','landmark',351,225,'center',0],['Les rues commerçantes','store',447,225,'center',0],['Les bâtiments publics','building',450,312,'center',0],['Les habitations du centre','house',349,340,'center',0],
 ['Place centrale','pin',370,255,'center',1],['Bâtiments historiques','columns',398,205,'center',1],['Marché traditionnel','basket',435,259,'center',1],['Restaurants et boutiques','utensils',405,290,'center',1],['Bibliothèques','library',454,347,'center',1],['Poste de police','shield',403,342,'center',1],
 ['Le quartier scolaire','school',565,283,'east',0],['Les rues animées','bag',680,305,'east',0],['Les équipements publics','building',690,385,'east',0],['Les quartiers résidentiels','building',752,420,'east',0],
 ["Salle d’arcade",'gamepad',650,280,'east',1],['Vidéoclub','videotape',710,285,'east',1],['Café','coffee',725,325,'east',1],['Centre médical','cross',740,365,'east',1],['Parc','trees',646,385,'east',1],['Gymnase','dumbbell',565,335,'east',1],
 ['La gare','train',125,232,'west',0],['Les quartiers résidentiels','house',170,130,'west',0],['Les terres agricoles','wheat',260,510,'nature',0],['La forêt','trees',620,105,'nature',0]
];
const markers=create('g',{'data-generated':'places',id:'map-places'},svg);
for(const [name,icon,x,y,sector,level] of places){const r=level?9:13;const g=create('g',{class:`map-place map-place-${sector} map-place-level-${level}`,transform:`translate(${x} ${y})`,'data-name':name,'data-level':level,'aria-label':name},markers);create('circle',{r,class:'map-place-disc'},g);const size=level?12:17;const symbol=create('g',{transform:`translate(${-size/2} ${-size/2}) scale(${size/24})`,class:'map-place-icon'},g);create('path',{d:icons[icon]},symbol);}
// V1.5.2 — légendes publiques (aucune donnée confidentielle)
const legends=[
 {id:'old-bridge',name:'La femme du vieux pont',icon:'waves',x:496,y:286,kind:'point'},
 {id:'loop-trail',name:'Le sentier qui ramène au départ',icon:'footprints',x:560,y:112,rx:46,ry:29,kind:'area'},
 {id:'quarry',name:'Les lumières de la carrière',icon:'pickaxe',x:728,y:148,kind:'point'},
 {id:'mountain-guardian',name:'Le gardien de la montagne',icon:'mountain',x:690,y:35,rx:62,ry:26,kind:'area'},
 {"id": "absent-frequency", "name": "La fréquence des absents", "icon": "radio", "x": 315, "y": 250, "kind": "point", "sector": "Centre ancien"},
 {"id": "unknown-photo", "name": "Celui qui n'était pas sur la photo", "icon": "camera", "x": 105, "y": 110, "kind": "point", "sector": "Quartier résidentiel ouest"},
 {"id": "empty-phone", "name": "Le téléphone qui sonne dans le vide", "icon": "phone", "x": 610, "y": 345, "kind": "point", "sector": "Quartier résidentiel est"},
 {"id": "last-train", "name": "Le dernier train", "icon": "train", "x": 155, "y": 218, "kind": "point", "sector": "Quartier de la gare"}
];
const legendIcons={waves:'M2 7q3-4 6 0t6 0t8 0 M2 12q3-4 6 0t6 0t8 0 M2 17q3-4 6 0t6 0t8 0',footprints:'M7 13c-3 0-4-3-4-6s1-5 3-5 4 3 4 6-1 5-3 5z M5 16h4v4a2 2 0 0 1-4 0z M17 11c-2 0-4 2-4 5s1 6 3 6 4-3 4-6-1-5-3-5z M15 8V4a2 2 0 0 1 4 0v4z',pickaxe:'M4 20 16 8 M3 19l2 2 2-2-2-2z M8 4q8-5 14 9l-3 2Q16 6 8 4z',mountain:'M2 20 9 5l5 9 3-5 5 11z M6 11l3 2 3-2'};
Object.assign(legendIcons,{"radio": "M3 8h18v13H3z M5 8l13-6 M7 12h10 M7 16h.01 M11 16h.01 M15 16h3", "camera": "M3 6h4l2-3h6l2 3h4v15H3z M12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8", "phone": "M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 2-2 3-4 2C8 19 5 16 3 7 2 5 3 3 5 3z"}, {train:icons.train});
const legendTerrain=create('g',{'data-generated':'legend-terrain',id:'map-legend-terrain'},svg);svg.insertBefore(legendTerrain,markers);
// Carrière : dégager les arbres uniquement dans son emprise.
for(const tree of trees.querySelectorAll('use')){const m=tree.getAttribute('transform').match(/translate\(([-.\d]+) ([-.\d]+)\)/);if(m&&Math.pow((+m[1]-728)/32,2)+Math.pow((+m[2]-148)/24,2)<1)tree.remove();}
const quarry=create('g',{transform:'translate(728 148)'},legendTerrain);
create('path',{d:'M-30 -8 -19 -20 5 -23 25 -12 30 5 15 21 -10 19 -28 9Z',class:'map-quarry'},quarry);
create('path',{d:'M-23 -5 -14 -14 5 -16 19 -8 22 4 10 14 -9 12 -20 6Z M-15 -3 -8 -9 7 -9 14 0 7 8 -8 6Z',class:'map-quarry-contour'},quarry);
create('rect',{x:17,y:8,width:9,height:6,transform:'rotate(-12 21 11)',class:'map-quarry-shed'},quarry);
create('path',{d:'M702 172 Q710 164 719 160',class:'map-legend-access'},legendTerrain);
// Pont ancien : centrer le tablier sur la rivière à la hauteur choisie.
let bridgeX=496,bridgeY=286;
if(river){let best=Infinity;for(let t=0;t<=river.getTotalLength();t+=.5){const p=river.getPointAtLength(t);if(Math.abs(p.y-bridgeY)<best){best=Math.abs(p.y-bridgeY);bridgeX=p.x;}}}
legends[0].x=bridgeX;
create('path',{d:`M462 281 L${bridgeX-15} ${bridgeY} M${bridgeX+15} ${bridgeY} L537 292`,class:'map-legend-access'},legendTerrain);
create('path',{d:`M${bridgeX-15} ${bridgeY} H${bridgeX+15}`,class:'map-old-bridge-edge'},legendTerrain);
create('path',{d:`M${bridgeX-15} ${bridgeY} H${bridgeX+15}`,class:'map-old-bridge-deck'},legendTerrain);
const legendAreas=create('g',{'data-generated':'legend-areas',id:'map-legend-areas'},svg);svg.insertBefore(legendAreas,markers);
const legendMarkers=create('g',{'data-generated':'legend-markers',id:'map-legend-markers'},svg);
for(const l of legends){if(l.kind==='area')create('ellipse',{cx:l.x,cy:l.y,rx:l.rx,ry:l.ry,class:'map-legend-area','data-legend-id':l.id},legendAreas);
 const g=create('g',{class:'map-legend-marker',transform:`translate(${l.x} ${l.y})`,'data-legend-id':l.id,'data-name':l.name,'data-kind':l.kind,'data-sector':l.sector||(l.id==='old-bridge'?'Le cœur de Songwon':'Les alentours de Songwon'),'aria-label':l.name},legendMarkers);
 create('circle',{r:11,class:'map-legend-disc'},g);const symbol=create('g',{transform:'translate(-7.5 -7.5) scale(.625)',class:'map-legend-icon'},g);create('path',{d:legendIcons[l.icon]},symbol);
}
const footer=document.querySelector('.sw-map-footer');if(footer)footer.textContent='SONGWON · 1995 — VERSION 1.6';
})();

// V1.5.2.1 — placement des intitulés sans collision.
(()=>{
 const svg=document.querySelector('.sw-map svg'); if(!svg)return;
 const labels=[...svg.querySelectorAll('#labels text')];
 const original=labels.map(el=>({el,x:el.getAttribute('x'),y:el.getAttribute('y')}));
 const layout=()=>{
  const obstacles=[...svg.querySelectorAll('#map-places .map-place-disc,#map-legend-markers .map-legend-disc,#map-legend-areas ellipse')].filter(el=>!el.closest('.map-layer-hidden')).map(el=>{
   const b=el.getBBox(), m=svg.getCTM().inverse().multiply(el.getCTM());
   const pts=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(m));
   return {x:Math.min(...pts.map(p=>p.x)),y:Math.min(...pts.map(p=>p.y)),r:Math.max(...pts.map(p=>p.x)),b:Math.max(...pts.map(p=>p.y))};
  });
  const overlaps=(a,b)=>a.x<b.r+6&&a.r>b.x-6&&a.y<b.b+6&&a.b>b.y-6;
  for(const {el,x,y} of original){el.setAttribute('x',x);el.setAttribute('y',y);}
  for(const {el,x,y} of original){
   const candidates=[[0,0]];for(let d=8;d<=96;d+=8){for(let a=0;a<16;a++){const angle=a*Math.PI/8;candidates.push([Math.round(Math.cos(angle)*d),Math.round(Math.sin(angle)*d)]);}}
   let best=null;
   for(const [dx,dy] of candidates){el.setAttribute('x',Number(x)+dx);el.setAttribute('y',Number(y)+dy);const b=el.getBBox();const box={x:b.x,y:b.y,r:b.x+b.width,b:b.y+b.height};if(box.x<6||box.y<6||box.r>794||box.b>619||obstacles.some(o=>overlaps(box,o)))continue;best=box;break;}
   if(best){obstacles.push(best);}else{el.setAttribute('x',x);el.setAttribute('y',y);console.warn('Intitulé à repositionner :',el.textContent);}
  }
 };
 svg.addEventListener('sw-map-layout',layout);
 layout();if(document.fonts?.ready)document.fonts.ready.then(layout);
})();

// V1.5.3 — filtres et infobulles
(()=>{
 const map=document.querySelector('.sw-map'),svg=map?.querySelector('svg');if(!svg)return;
 const stage=document.createElement('div');stage.className='sw-map-stage';svg.before(stage);stage.append(svg);
 const toolbar=document.createElement('div');toolbar.className='sw-map-filters';toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Explorer Songwon');stage.before(toolbar);
 const tip=document.createElement('div');tip.className='sw-map-tooltip';tip.id='sw-map-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;stage.append(tip);
 const markers=[...svg.querySelectorAll('.map-place,.map-legend-marker')];
 const sectors={center:'Le cœur de Songwon',east:'Songwon est',west:'Songwon ouest',nature:'Les alentours de Songwon'};
 let current=null,pinned=false;
 function hide(){if(current)current.removeAttribute('aria-describedby');current=null;pinned=false;tip.hidden=true;}
 function position(){if(!current||tip.hidden)return;const a=current.getBoundingClientRect(),s=stage.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;let x=a.left-s.left+a.width/2-w/2;let y=a.top-s.top-h-8;if(y<6)y=a.bottom-s.top+8;x=Math.max(6,Math.min(x,s.width-w-6));y=Math.max(6,Math.min(y,s.height-h-6));tip.style.left=x+'px';tip.style.top=y+'px';}
 function show(m,lock=false){if(m.closest('.map-layer-hidden'))return;if(current&&current!==m)current.removeAttribute('aria-describedby');current=m;pinned=lock;const legend=m.classList.contains('map-legend-marker');const type=legend?'Légende locale':m.dataset.level==='1'?'Lieu spécifique':'Espace de jeu';const sector=legend?m.dataset.sector:Object.keys(sectors).find(k=>m.classList.contains('map-place-'+k));const detail=legend?sector:sectors[sector];tip.replaceChildren();for(const [tag,value] of [['small',type.toUpperCase()],['strong',m.dataset.name],['small',detail]]){const el=document.createElement(tag);el.textContent=value||'';tip.append(el);}m.setAttribute('aria-describedby',tip.id);tip.hidden=false;position();}
 for(const m of markers){m.setAttribute('tabindex','0');m.setAttribute('role','button');m.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!pinned)show(m);});m.addEventListener('pointerleave',()=>{if(current===m&&!pinned&&document.activeElement!==m)hide();});m.addEventListener('focus',()=>show(m));m.addEventListener('blur',()=>{if(current===m&&!pinned)hide();});m.addEventListener('click',()=>{hide();svg.dispatchEvent(new CustomEvent('sw-map-select',{detail:m}));});m.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hide();svg.dispatchEvent(new CustomEvent('sw-map-select',{detail:m}));}});}
 const layers=[{name:'Espaces de jeu',selector:'.map-place-level-0',on:true},{name:'Lieux spécifiques',selector:'.map-place-level-1',on:false},{name:'Légendes locales',selector:'#map-legend-markers,#map-legend-areas',on:true}];
 const count=document.createElement("span");count.className="sw-map-count";count.setAttribute("role","status");
 function update(){hide();svg.dispatchEvent(new Event('sw-map-filter-change'));for(const l of layers){l.button.setAttribute('aria-pressed',String(l.on));for(const el of svg.querySelectorAll(l.selector))el.classList.toggle('map-layer-hidden',!l.on);}const visible=markers.filter(m=>!m.closest('.map-layer-hidden')).length;count.textContent=visible+' / '+markers.length+' lieux et légendes visibles';svg.dispatchEvent(new Event('sw-map-layout'));}
 for(const l of layers){const b=document.createElement('button');b.type='button';b.textContent=l.name;l.button=b;b.addEventListener('click',()=>{l.on=!l.on;update();});toolbar.append(b);}
 const reset=document.createElement('button');reset.type='button';reset.className='sw-map-reset';reset.textContent='Réinitialiser';reset.addEventListener('click',()=>{layers.forEach((l,i)=>l.on=i!==1);update();});toolbar.append(reset,count);
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.map-place,.map-legend-marker'))hide();});document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});window.addEventListener('resize',position);if(typeof ResizeObserver!=='undefined')new ResizeObserver(position).observe(stage);update();
})();

// V1.5.4 — Fiches des lieux : modifier uniquement les données ci-dessous.
(()=>{
const data={
  "center|Le centre ancien": {
    "description": "C'est autour de ces quelques rues que Songwon s'est progressivement développée. Les constructions anciennes côtoient des bâtiments plus récents, témoins des transformations qu'a connues la ville au cours des dernières décennies. Certains habitants y ont passé toute leur vie et se souviennent encore d'un Songwon bien différent de celui que connaissent les plus jeunes.",
    "url": "/f24-le-centre-ancien",
    "image": ""
  },
  "center|Place centrale": {
    "description": "Lieu de passage autant que de rencontre, la place centrale accueille les habitants au fil de la journée. On s'y donne rendez-vous, on s'y attarde après avoir fait quelques courses et l'on y croise parfois des connaissances que l'on n'avait pas vues depuis longtemps. À certaines occasions, les festivités locales viennent interrompre le rythme ordinaire de la place.",
    "url": "/f25-place-centrale",
    "image": ""
  },
  "center|Bâtiments historiques": {
    "description": "Quelques constructions ont échappé aux transformations successives de Songwon. Derrière leurs façades parfois vieillissantes subsistent les traces d'une ville que les nouvelles générations n'ont pas connue. Les anciens aiment raconter ce qui se trouvait autrefois à leur emplacement, non sans se contredire sur certains détails.",
    "url": "/f27-batiments-historiques",
    "image": ""
  },
  "center|Les rues commerçantes": {
    "description": "Les devantures se succèdent le long des rues, entre les commerces familiaux installés depuis plusieurs générations et les enseignes apparues plus récemment. Les commerçants connaissent souvent leurs clients par leur nom, parfois même leurs parents et leurs grands-parents. On y vient autant pour faire ses achats que pour prendre des nouvelles.",
    "url": "/f30-les-rues-commercantes",
    "image": ""
  },
  "center|Marché traditionnel": {
    "description": "Dès les premières heures de la matinée, les étals se remplissent de légumes, de poissons, de fruits et de produits venus des exploitations voisines. Les conversations se mêlent aux appels des marchands, aux négociations et aux bruits des préparatifs. Il n'est pas rare d'y apprendre les dernières nouvelles de Songwon avant même d'avoir terminé ses courses.",
    "url": "/f31-marche-traditionnel",
    "image": ""
  },
  "center|Restaurants et boutiques": {
    "description": "De petits restaurants, des épiceries, des boutiques de vêtements et toutes sortes de commerces occupent les rez-de-chaussée des bâtiments. Certaines adresses se transmettent de génération en génération, tandis que d'autres tentent de séduire une clientèle plus jeune. Aux heures des repas, les odeurs de cuisine s'échappent jusque dans les rues.",
    "url": "/f32-restaurants-et-boutiques",
    "image": ""
  },
  "center|Les bâtiments publics": {
    "description": "Une partie de la vie administrative et collective de Songwon s'organise encore dans le centre de la ville. Les habitants s'y rendent pour leurs démarches, pour obtenir des renseignements ou pour solliciter les services dont ils ont besoin. Dans une ville de cette taille, il est parfois difficile de régler une affaire sans rencontrer un visage familier.",
    "url": "/f26-les-batiments-publics",
    "image": ""
  },
  "center|Bibliothèques": {
    "description": "Entre les rayonnages, les tables de lecture et les collections de journaux, les bibliothèques offrent un peu de tranquillité à ceux qui en cherchent. Les élèves viennent y travailler, les habitants y empruntent des ouvrages et certains s'attardent sur les publications des années passées. Il arrive que l'on y retrouve des traces d'un Songwon dont on avait presque oublié l'existence.",
    "url": "/f28-bibliotheques",
    "image": ""
  },
  "center|Poste de police": {
    "description": "Les policiers de Songwon s'occupent principalement des affaires ordinaires d'une petite ville : différends entre voisins, accidents de la circulation, objets perdus ou plaintes diverses. Ils connaissent les rues, les habitudes des habitants et, pour certains, les familles auprès desquelles ils ont eux-mêmes grandi. Toutes les journées ne se ressemblent pas pour autant.",
    "url": "/f29-poste-de-police",
    "image": ""
  },
  "center|Les habitations du centre": {
    "description": "Les maisons anciennes côtoient les constructions de briques et de béton, parfois séparées par d'étroites ruelles. Derrière les murs et les portails se déroule une vie plus intime, rythmée par les repas familiaux, les visites des voisins et les habitudes de chacun. Certaines familles occupent la même adresse depuis plusieurs générations.",
    "url": "/f33-les-habitations-du-centre",
    "image": ""
  },
  "east|Le quartier scolaire": {
    "description": "Une grande partie de la jeunesse de Songwon se retrouve quotidiennement dans ce quartier. Les journées s'y succèdent au rythme des sonneries, des cours, des activités sportives et des heures d'étude qui se prolongent parfois jusque dans la soirée. Entre les amitiés qui se nouent, les premières histoires d'amour et les inquiétudes liées à l'avenir, chacun y construit des souvenirs dont il ne mesure pas encore l'importance.",
    "url": "/f34-le-quartier-scolaire",
    "image": ""
  },
  "east|Les rues animées": {
    "description": "Au fil des dernières années, de nouvelles enseignes ont fait leur apparition dans les rues de Songwon est. Les adolescents s'y retrouvent après les cours, les jeunes adultes y passent une partie de leur temps libre et les commerçants tentent de suivre des modes qui semblent changer toujours plus vite. Les vitrines, les affiches et la musique qui s'échappe de certaines boutiques donnent au quartier un visage bien différent de celui du centre ancien.",
    "url": "/f35-les-rues-animees",
    "image": ""
  },
  "east|Salle d’arcade": {
    "description": "Les mélodies électroniques et le bruit des boutons se mêlent aux exclamations des joueurs venus dépenser quelques pièces. Certains s'y retrouvent régulièrement pour battre leurs propres records ou défier leurs amis, tandis que d'autres se contentent de regarder les parties en attendant leur tour. On y perd facilement la notion du temps, surtout lorsqu'il faudrait déjà être rentré chez soi.",
    "url": "/f36-salle-d-arcade",
    "image": ""
  },
  "east|Vidéoclub": {
    "description": "Des rangées de cassettes VHS occupent les étagères, entre les productions coréennes, les films hongkongais et les grandes productions étrangères. Les habitués viennent chercher les dernières nouveautés, demander conseil ou emprunter une nouvelle fois un film qu'ils connaissent pourtant presque par cœur. Le choix d'une cassette peut parfois prendre autant de temps que le visionnage lui-même.",
    "url": "/f37-videoclub",
    "image": ""
  },
  "east|Café": {
    "description": "Autour d'une tasse de café, d'un thé ou d'une boisson fraîche, les conversations s'étirent parfois bien au-delà de ce qui était prévu. Les jeunes adultes y retrouvent leurs amis, les couples viennent y passer un moment à deux et certains habitants apprécient simplement de pouvoir s'y asseoir loin de l'agitation des rues. La musique diffusée dans la salle accompagne discrètement les discussions.",
    "url": "/f38-cafe",
    "image": ""
  },
  "east|Les équipements publics": {
    "description": "Le développement de Songwon s'est accompagné de la construction de nouveaux équipements destinés à répondre aux besoins d'une population croissante. Les habitants de tous les quartiers s'y croisent pour des raisons aussi diverses que les soins, les loisirs ou les activités sportives. Ces lieux témoignent d'une ville qui s'est progressivement transformée sans perdre tout à fait ses habitudes de petite communauté.",
    "url": "/f39-les-equipements-publics",
    "image": ""
  },
  "east|Centre médical": {
    "description": "Les habitants viennent y consulter pour les maux du quotidien, faire soigner une blessure ou obtenir un avis médical. Dans les salles d'attente, les conversations s'engagent parfois entre des personnes qui ne se connaissent que de vue. Les situations les plus graves nécessitent toutefois un déplacement vers un établissement hospitalier plus important, en dehors de Songwon.",
    "url": "/f40-centre-medical",
    "image": ""
  },
  "east|Parc": {
    "description": "Quelques allées traversent cet espace de verdure aménagé au milieu des constructions plus récentes. Les enfants viennent y jouer, les personnes âgées s'y retrouvent pour discuter et les promeneurs profitent des bancs à l'ombre des arbres. À la fin des journées d'été, lorsque la chaleur devient plus supportable, le parc retrouve une animation que les premières heures du matin ne laissaient pas deviner.",
    "url": "/f41-parc",
    "image": ""
  },
  "east|Gymnase": {
    "description": "Les entraînements, les rencontres sportives et certaines activités collectives rythment la vie du gymnase. Les élèves y côtoient des habitants venus pratiquer un sport après leur journée de travail, parfois avec davantage d'enthousiasme que de talent. Il accueille aussi, à l'occasion, des manifestations réunissant une partie de la communauté locale.",
    "url": "/f42-gymnase",
    "image": ""
  },
  "east|Les quartiers résidentiels": {
    "description": "Les immeubles et les ensembles résidentiels de Songwon est témoignent des transformations urbaines des dernières décennies. De nombreuses familles s'y sont installées à mesure que la ville se développait, certaines venues du centre ancien, d'autres de communes voisines. Dans les espaces communs, les cages d'escalier et les petites aires de jeux, les habitants apprennent progressivement à connaître ceux avec lesquels ils partagent leur quotidien.",
    "url": "/f43-les-quartiers-residentiels",
    "image": ""
  },
  "west|La gare": {
    "description": "Pour certains habitants, la gare représente le point de départ d'une journée de travail ; pour d'autres, celui d'un voyage attendu depuis longtemps. Les trains relient Songwon aux villes voisines et permettent à ceux qui le souhaitent de rejoindre des horizons plus lointains. Sur les quais se croisent ceux qui partent, ceux qui reviennent et ceux qui attendent, parfois avec une impatience qu'ils peinent à dissimuler. Aux alentours, quelques commerces vivent au rythme des arrivées et des départs.",
    "url": "/f44-la-gare",
    "image": ""
  },
  "west|Les quartiers résidentiels": {
    "description": "Les rues de Songwon ouest sont principalement bordées de maisons individuelles, souvent construites en briques ou en béton au cours des dernières décennies. Derrière les portails, de petits jardins, des cours et des espaces de rangement témoignent des habitudes de leurs occupants. Les relations de voisinage se sont tissées au fil des années, entre les services que l'on se rend, les conversations échangées dans la rue et les petites mésententes du quotidien.",
    "url": "/f46-les-quartiers-residentiels",
    "image": ""
  },
  "nature|Les terres agricoles": {
    "description": "Au sud de la ville, les habitations s'espacent progressivement pour laisser place aux champs, aux rizières, aux exploitations maraîchères et aux petits hameaux. Le paysage change au rythme des saisons et des travaux agricoles, dont dépendent encore plusieurs familles de Songwon. Certains habitants viennent y travailler chaque jour, tandis que d'autres y retrouvent des proches ou empruntent simplement les chemins qui traversent la campagne. À quelques kilomètres seulement des rues commerçantes, le temps semble parfois s'écouler autrement.",
    "url": "/f45-les-terres-agricoles",
    "image": ""
  },
  "nature|La forêt": {
    "description": "Les collines boisées qui dominent Songwon offrent aux habitants un paysage familier, visible depuis une grande partie de la ville. Plusieurs sentiers permettent de rejoindre des clairières, de gagner les hauteurs ou de s'éloigner quelque temps de l'agitation des quartiers. Les promeneurs, les familles et les adolescents en quête d'un peu de liberté fréquentent régulièrement les bois. Les plus anciens connaissent encore des chemins que les générations suivantes empruntent rarement. Lorsque le jour décline, les bruits de la ville s'effacent progressivement derrière ceux de la forêt.",
    "url": "/f47-la-foret",
    "image": ""
  },
  "legend|La femme du vieux pont": {
    "description": "Depuis plusieurs générations, le vieux pont permet aux habitants de rejoindre l'autre rive de la rivière. On le traverse au quotidien, on s'y arrête pour regarder l'eau et les adolescents aiment parfois s'y retrouver à l'écart des regards. Une vieille histoire raconte pourtant qu'une femme vêtue à la manière d'une autre époque apparaîtrait près du parapet à la tombée de la nuit. Personne ne semble savoir qui elle serait, ni ce qu'elle attendrait.",
    "url": "/t18-comprendre-l-univers",
    "image": ""
  },
  "legend|Le sentier qui ramène au départ": {
    "description": "Parmi les nombreux chemins qui traversent les collines boisées, il en existerait un dont les promeneurs ne parviendraient jamais à atteindre l'extrémité. Ceux qui affirment l'avoir emprunté racontent s'être retrouvés à leur point de départ après avoir marché parfois longtemps. Les témoignages divergent et personne ne semble capable d'indiquer précisément où commence ce fameux sentier. La zone indiquée sur la carte ne correspond donc qu'aux environs auxquels la légende est généralement associée.",
    "url": "/t18-comprendre-l-univers",
    "image": ""
  },
  "legend|Les lumières de la carrière": {
    "description": "Abandonnée depuis plusieurs années, l'ancienne carrière se trouve à l'écart des habitations. La végétation a progressivement repris possession des lieux, parmi les traces laissées par l'exploitation et les anciennes installations. Quelques habitants prétendent y avoir aperçu des lumières après la tombée de la nuit, sans jamais parvenir à s'accorder sur leur origine. Malgré les mises en garde liées à la dangerosité du site, la carrière continue d'éveiller la curiosité des plus aventureux.",
    "url": "/t18-comprendre-l-univers",
    "image": ""
  },
  "legend|Le gardien de la montagne": {
    "description": "Dans les collines qui dominent Songwon subsistent de vieilles histoires associées à Sansin, le gardien des montagnes. Les récits évoquent tantôt un vieillard sous un pin, tantôt un tigre aperçu entre les arbres ou une présence qui aurait guidé des voyageurs égarés. Aucun lieu précis n'est associé à ces apparitions. La légende appartient davantage à la montagne elle-même qu'à l'un de ses sentiers. Quelques anciens continuent néanmoins de rappeler qu'il convient de respecter les lieux que l'on traverse, même lorsque l'on ne croit plus aux histoires qui leur sont attachées.",
    "url": "/t18-comprendre-l-univers",
    "image": ""
  },
  "legend|La fréquence des absents": {"description": "Ancien magasin de radios et d’électroménager. Certains habitants racontent avoir capté, tard le soir, des fragments de conversations et des voix de personnes parties ou décédées. Les interférences pourraient expliquer ces phénomènes, mais personne ne connaît la fréquence exacte.", "url": "/t18-comprendre-l-univers", "image": ""},
  "legend|Celui qui n'était pas sur la photo": {"description": "Studio de photographie. Une rumeur raconte que des inconnus apparaissent parfois sur les anciens clichés de famille. Une habitante aurait même reconnu le même visage sur plusieurs photographies prises à des années d’intervalle.", "url": "/t18-comprendre-l-univers", "image": ""},
  "legend|Le téléphone qui sonne dans le vide": {"description": "Cabine téléphonique publique. Il arriverait que le téléphone sonne sans raison. Certains passants auraient entendu une voix familière, voire leur propre prénom, avant que la communication ne soit coupée.", "url": "/t18-comprendre-l-univers", "image": ""},
  "legend|Le dernier train": {"description": "Quai de la gare. Certaines nuits, des habitants disent entendre un train après le dernier service de voyageurs. Quelques récits évoquent un convoi à quai dont la destination ne figure sur aucun horaire. Personne ne sait qui les anciens espéraient voir revenir.", "url": "/t18-comprendre-l-univers", "image": ""}
};
const map=document.querySelector('.sw-map'),stage=map?.querySelector('.sw-map-stage'),svg=stage?.querySelector('svg');if(!svg)return;
const sectors={center:'Le cœur de Songwon',east:'Songwon est',west:'Songwon ouest',nature:'Les alentours de Songwon'};
const layout=document.createElement('div');layout.className='sw-map-detail-layout';stage.before(layout);layout.append(stage);
const panel=document.createElement('aside');panel.className='sw-map-detail';panel.hidden=true;panel.setAttribute('aria-label','Fiche du lieu');layout.append(panel);
let selected=null;
function close(restore=false){const old=selected;selected=null;panel.hidden=true;layout.classList.remove('has-detail');if(old){old.setAttribute('aria-expanded','false');if(restore)old.focus();}svg.dispatchEvent(new Event('sw-map-layout'));}
function add(tag,cls,value,parent=panel){const e=document.createElement(tag);e.className=cls;if(value)e.textContent=value;parent.append(e);return e;}
for(const m of svg.querySelectorAll('.map-place,.map-legend-marker'))m.setAttribute('aria-expanded','false');
svg.addEventListener('sw-map-select',e=>{const m=e.detail;if(selected===m){close(true);return;}if(selected)selected.setAttribute('aria-expanded','false');selected=m;m.setAttribute('aria-expanded','true');const legend=m.classList.contains('map-legend-marker');const sector=legend?'legend':Object.keys(sectors).find(k=>m.classList.contains('map-place-'+k));const entry=data[sector+'|'+m.dataset.name];if(!entry){close();return;}panel.replaceChildren();const head=add('div','sw-map-detail-head','');const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');const path=m.querySelector('.map-place-icon path,.map-legend-icon path');if(path)icon.append(path.cloneNode(true));head.append(icon);const b=add('button','sw-map-detail-close','×',head);b.type='button';b.setAttribute('aria-label','Fermer la fiche');b.onclick=()=>close(true);add('small','sw-map-detail-category',legend?'LÉGENDE LOCALE':sectors[sector]);add('h2','sw-map-detail-title',m.dataset.name);add('small','sw-map-detail-type',legend?('Légende publique · '+m.dataset.sector):m.dataset.level==='1'?'Lieu spécifique':'Espace de jeu');if(entry.image){const img=add('img','sw-map-detail-image','');img.src=entry.image;img.alt=m.dataset.name;}add('div','sw-map-detail-description',entry.description);if(entry.url){const a=add('a','sw-map-detail-link',legend?'Consulter les Archives':'Accéder à l’espace RP');a.href=entry.url;}panel.hidden=false;layout.classList.add('has-detail');b.focus();svg.dispatchEvent(new Event('sw-map-layout'));});
svg.addEventListener('sw-map-filter-change',()=>close());document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected)close(true);});
})();

// V1.6 — légende cartographique
(()=>{
 const map=document.querySelector('.sw-map'),svg=map?.querySelector('.sw-map-stage svg');if(!svg)return;
 const legend=document.createElement('section');legend.className='sw-map-key';legend.setAttribute('aria-label','Légende cartographique');
 const add=(parent,tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;if(txt)e.textContent=txt;parent.append(e);return e;};
 add(legend,'small','sw-map-key-kicker','ARCHIVES MUNICIPALES • SONGWON • 1995');add(legend,'h2','','Légende cartographique');
 const groups=[['Les espaces de jeu',[['Centre ancien','center'],['Quartiers est et ouest','district'],['Espaces naturels et ruraux','nature'],['Zone industrielle','industrial']]],['Les marqueurs interactifs',[['Espace RP principal','main'],['Lieu spécifique','specific'],['Légende locale','legend'],['Localisation approximative','area']]],['Les repères géographiques',[['Rivière','water'],['Voie ferrée','rail'],['Routes principales','road'],['Courbes de niveau','contour']]]];
 for(const [title,items] of groups){const group=add(legend,'div','sw-map-key-group');add(group,'h3','',title);const grid=add(group,'div','sw-map-key-grid');for(const [label,type] of items){const row=add(grid,'div','sw-map-key-item');const sample=add(row,'span','sw-map-key-sample sw-map-key-'+type);sample.setAttribute('aria-hidden','true');const selector={main:'.map-place-level-0',specific:'.map-place-level-1',legend:'.map-legend-marker'}[type];if(selector){const original=svg.querySelector(selector);if(original){const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','-16 -16 32 32');const copy=original.cloneNode(true);copy.removeAttribute('transform');for(const attr of ['id','role','tabindex','aria-label','aria-expanded','aria-describedby'])copy.removeAttribute(attr);copy.classList.remove('map-layer-hidden');icon.append(copy);sample.append(icon);}}add(row,'span','',label);}}
 add(legend,'p','sw-map-key-note','Cette carte propose une représentation schématique de Songwon et de ses environs. Certaines localisations sont volontairement approximatives.');
 const footer=map.querySelector('.sw-map-footer');if(footer)footer.before(legend);else map.append(legend);
})();

// V2.1 — navigation et échelle (800 unités = 5000 m)
(()=>{
 const stage=document.querySelector('.sw-map-stage'),svg=stage?.querySelector('svg');if(!svg)return;
 const W=800,H=625,M=6.25;let z=1,x=0,y=0,drag=null,panMode=false,blockClick=false;
 const nav=document.createElement('div');nav.className='sw-map-navigation';nav.setAttribute('role','group');nav.setAttribute('aria-label','Navigation cartographique');stage.append(nav);
 const button=(label,path,fn)=>{const b=document.createElement('button');b.type='button';b.title=label;b.setAttribute('aria-label',label);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';b.addEventListener('click',fn);nav.append(b);return b;};
 const minus=button('Réduire','M5 12h14',()=>zoom(z-.25));const plus=button('Agrandir','M5 12h14M12 5v14',()=>zoom(z+.25));const reset=button('Vue générale','M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5',()=>{z=1;x=y=0;render();});const hand=button('Mode déplacement','M8 13V5a2 2 0 0 1 4 0v7M12 7a2 2 0 0 1 4 0v5M16 9a2 2 0 0 1 4 0v6a7 7 0 0 1-7 7h-1c-3 0-5-2-7-5l-2-3a2 2 0 0 1 3-2l2 2',()=>{panMode=!panMode;render();});
 const status=document.createElement('span');status.className='sw-map-zoom-status';status.setAttribute('aria-live','polite');nav.append(status);
 const scale=document.createElement('div');scale.className='sw-map-scale';scale.setAttribute('aria-label','Échelle graphique indicative');scale.innerHTML='<div class="sw-map-scale-bar"></div><div class="sw-map-scale-labels"><span>0</span><span></span></div>';stage.append(scale);
 function scaleUpdate(){const m=svg.getScreenCTM();if(!m)return;const px=Math.hypot(m.a,m.b);const choices=[100,200,500,1000];const target=Math.min(130,svg.clientWidth*.25);const distance=choices.filter(d=>d/M*px<=target).pop()||100;scale.style.width=(distance/M*px)+'px';scale.lastElementChild.lastElementChild.textContent=distance===1000?'1 km':distance+' m';}
 function render(){x=Math.max(0,Math.min(W-W/z,x));y=Math.max(0,Math.min(H-H/z,y));svg.setAttribute('viewBox',`${x} ${y} ${W/z} ${H/z}`);minus.disabled=z<=1;plus.disabled=z>=3;hand.disabled=z<=1;hand.setAttribute('aria-pressed',String(panMode&&z>1));stage.classList.toggle('is-zoomed',z>1);stage.classList.toggle('is-pan-mode',panMode&&z>1);status.textContent=Math.round(z*100)+' %';scaleUpdate();}
 function zoom(next){next=Math.max(1,Math.min(3,next));const cx=x+W/z/2,cy=y+H/z/2;z=next;x=cx-W/z/2;y=cy-H/z/2;render();}
 svg.addEventListener('pointerdown',e=>{if(z===1||e.button!==0||(!panMode&&e.target.closest('.map-place,.map-legend-marker')))return;const m=svg.getScreenCTM();if(!m)return;drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x,y,px:Math.hypot(m.a,m.b),moved:false};});
 svg.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(!drag.moved&&Math.hypot(dx,dy)<5)return;if(!drag.moved){drag.moved=true;svg.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');}x=drag.x-dx/drag.px;y=drag.y-dy/drag.px;render();});
 function finish(e){if(!drag||drag.id!==e.pointerId)return;blockClick=drag.moved;drag=null;stage.classList.remove('is-dragging');if(blockClick)setTimeout(()=>blockClick=false,0);}
 svg.addEventListener('pointerup',finish);svg.addEventListener('pointercancel',finish);svg.addEventListener('lostpointercapture',finish);svg.addEventListener('click',e=>{if(blockClick){e.preventDefault();e.stopImmediatePropagation();}},true);
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(scaleUpdate).observe(svg);window.addEventListener('resize',scaleUpdate);render();
})();

// V2.1.1 — mesures et itinéraires
(()=>{
 const stage=document.querySelector('.sw-map-stage'),svg=stage?.querySelector('svg'),nav=stage?.querySelector('.sw-map-navigation');if(!svg||!nav)return;
 const NS='http://www.w3.org/2000/svg',M=6.25;let active=false,mode='direct',points=[];
 const layer=document.createElementNS(NS,'g');layer.setAttribute('class','sw-map-measure-layer');layer.setAttribute('aria-hidden','true');svg.append(layer);
 const toggle=document.createElement('button');toggle.type='button';toggle.title='Mesurer un trajet';toggle.setAttribute('aria-label',toggle.title);toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.3 8.7 8.7 21.3a2 2 0 0 1-2.8 0l-3.2-3.2a2 2 0 0 1 0-2.8L15.3 2.7a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8ZM7 11l2 2m2-6 2 2m2-6 2 2"/></svg>';nav.insertBefore(toggle,nav.querySelector('.sw-map-zoom-status'));
 const panel=document.createElement('section');panel.className='sw-map-measure-panel';panel.hidden=true;stage.closest('.sw-map-detail-layout').after(panel);
 panel.innerHTML='<div class="sw-map-measure-head"><strong>Mesurer un trajet</strong><button type="button" data-action="close" aria-label="Fermer la mesure">×</button></div><div class="sw-map-measure-actions"><button type="button" data-mode="direct">Distance directe</button><button type="button" data-mode="route">Itinéraire personnalisé</button><button type="button" data-action="undo">Annuler le dernier point</button><button type="button" data-action="clear">Effacer</button></div><div class="sw-map-measure-result" aria-live="polite"></div>';
 const result=panel.querySelector('.sw-map-measure-result');
 const make=(tag,attrs)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);layer.append(e);return e;};
 const fmt=n=>n<1000?Math.round(n)+' m':(n/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' km';
 function draw(){layer.replaceChildren();const matrix=svg.getScreenCTM(),s=matrix?Math.hypot(matrix.a,matrix.b):1,r=9/(s||1);if(points.length>1)make('polyline',{points:points.map(p=>p.join(',')).join(' '),class:'sw-map-measure-line'});points.forEach((p,i)=>{make('circle',{cx:p[0],cy:p[1],r:i===0||i===points.length-1?r:r*.55,class:i===0?'measure-start':'measure-end'});if(i===0||i===points.length-1){const t=make('text',{x:p[0],y:p[1], 'font-size':r*1.1,'text-anchor':'middle','dominant-baseline':'central'});t.textContent=i===0?'A':'B';}});let metres=0;for(let i=1;i<points.length;i++)metres+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])*M;
 panel.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));panel.querySelectorAll('[data-action=undo],[data-action=clear]').forEach(b=>b.disabled=!points.length);
 if(points.length<2){result.textContent=points.length?'Placez le point suivant sur la carte.':'Placez le point de départ A sur la carte.';return;}
 const estimate=metres*(mode==='direct'?1.25:1);result.innerHTML='<strong>'+fmt(metres)+'</strong> · '+(mode==='direct'?'À vol d’oiseau':'Itinéraire tracé')+'<div class="sw-map-measure-times">'+[['À pied',4.5],['À vélo',15],['En voiture',30]].map(([label,v])=>'<span>'+label+' : <b>≈ '+(estimate===0?'0':Math.max(1,Math.round(estimate/1000/v*60)))+' min</b></span>').join('')+'</div><small>'+(mode==='direct'?'Durées estimées avec 25 % de détour.':'Durées estimées sur le tracé manuel.')+' Vitesses : 4,5 / 15 / 30 km/h. Relief, obstacles et circulation non pris en compte.</small>';
 }
 function activate(v){active=v;stage.classList.toggle('is-measuring',v);toggle.setAttribute('aria-pressed',String(v));panel.hidden=!v;layer.style.display=v?'':'none';if(v)draw();}
 toggle.onclick=()=>activate(!active);panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.mode){mode=b.dataset.mode;points=[];}else if(b.dataset.action==='undo')points.pop();else if(b.dataset.action==='clear')points=[];else if(b.dataset.action==='close'){activate(false);toggle.focus();return;}draw();});
 nav.querySelector('[aria-label="Mode déplacement"]')?.addEventListener('click',()=>activate(false));
 svg.addEventListener('pointerdown',e=>{if(active)e.stopImmediatePropagation();},true);
 svg.addEventListener('click',e=>{if(!active)return;e.preventDefault();e.stopImmediatePropagation();const m=svg.getScreenCTM();if(!m)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());if(p.x<0||p.x>800||p.y<0||p.y>625)return;if(mode==='direct'&&points.length===2)points=[];points.push([p.x,p.y]);draw();},true);
 svg.addEventListener('keydown',e=>{if(active&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();const m=e.target.closest('.map-place,.map-legend-marker');if(m){const t=m.transform.baseVal.consolidate()?.matrix;if(t){if(mode==='direct'&&points.length===2)points=[];points.push([t.e,t.f]);draw();}}}},true);
 document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')activate(false);});new MutationObserver(()=>{if(active)draw();}).observe(svg,{attributes:true,attributeFilter:['viewBox']});if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(active)draw();}).observe(svg);activate(false);
})();

/* V3.1 — Edison */
(()=>{const map=document.querySelector('.sw-map');if(!map)return;
const root=document.documentElement;
function sync(){map.dataset.mapTheme=root.getAttribute('data-color-scheme')==='dark'?'night':'day';}
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-color-scheme']});sync();
const footer=map.querySelector('.sw-map-footer');if(footer)footer.textContent='SONGWON · 1995';
})();


/* V3.2 — workspace layout, preserving existing handlers */
(()=>{
 const map=document.querySelector('.sw-map'), layout=map?.querySelector('.sw-map-detail-layout'), stage=layout?.querySelector('.sw-map-stage');
 const filters=map?.querySelector('.sw-map-filters'), nav=stage?.querySelector('.sw-map-navigation'), key=map?.querySelector('.sw-map-key'), detail=layout?.querySelector('.sw-map-detail'), measure=map?.querySelector('.sw-map-measure-panel');
 if(!stage||!filters||!nav||!key||!detail||!measure)return;
 const controls=document.createElement('div');controls.className='sw-map-controls';filters.before(controls);controls.append(filters,nav);
 const sidebar=document.createElement('div');sidebar.className='sw-map-sidebar';layout.append(sidebar);sidebar.append(key,detail,measure);
 function syncPanel(){key.hidden=!detail.hidden||!measure.hidden;if(!measure.hidden&&!detail.hidden){detail.querySelector('.sw-map-detail-close')?.click();} }
 new MutationObserver(syncPanel).observe(detail,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(syncPanel).observe(measure,{attributes:true,attributeFilter:['hidden']});syncPanel();
 const full=document.createElement('button');full.type='button';full.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M9 9l-6-6m12 6 6-6M9 15l-6 6m12-6 6 6"/></svg>';nav.insertBefore(full,nav.querySelector('.sw-map-zoom-status'));
 function expanded(){return document.fullscreenElement===map||map.classList.contains('sw-map-expanded');}
 function fit(){const h=window.innerHeight;const chrome=layout.getBoundingClientRect().top-map.getBoundingClientRect().top;const footer=map.querySelector('.sw-map-footer');const reserve=(footer?.getBoundingClientRect().height||20)+30;map.style.setProperty('--sw-map-height',Math.max(180,Math.floor(h-chrome-reserve))+'px');full.title=expanded()?'Quitter le plein écran':'Afficher en plein écran';full.setAttribute('aria-label',full.title);full.setAttribute('aria-pressed',String(expanded()));}
 full.addEventListener('click',async()=>{if(document.fullscreenElement===map){await document.exitFullscreen();}else if(map.classList.contains('sw-map-expanded')){map.classList.remove('sw-map-expanded');}else{try{if(!map.requestFullscreen)throw Error();await map.requestFullscreen();}catch(e){map.classList.add('sw-map-expanded');}}fit();});
 document.addEventListener('fullscreenchange',fit);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&map.classList.contains('sw-map-expanded')){map.classList.remove('sw-map-expanded');fit();}});window.addEventListener('resize',fit);if(typeof ResizeObserver!=='undefined')new ResizeObserver(fit).observe(controls);if(document.fonts?.ready)document.fonts.ready.then(fit);fit();
})();

} if(document.readyState=== "loading") document.addEventListener("DOMContentLoaded",initSongwonMap,{once:true}); else initSongwonMap();})();
