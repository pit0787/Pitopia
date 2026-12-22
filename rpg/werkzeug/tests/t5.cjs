const {open,drv}=require('./t.cjs');(async()=>{const mode=process.argv[2],g=mode==='mag'?'w':'m';const {b,p}=await open();const d=drv(p);await d.start(g);
const r=await p.evaluate(async mode=>{const t=__t,D=t.D,log=[];t.clock.speed=60;t.manual=1;
 let go=true;(async()=>{while(go){t.tick(.05,false);await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)})}})();
 const sl=ms=>new Promise(r=>setTimeout(r,ms));await sl(1500);const S=t.S;S.flags.beyond=1;S.flags.wake=1;t.flow.busy=0;
 const H=S.chars.hero,stat={kra:['kra','kra','aus'],mag:['int','int','aus'],ges:['ges','ges','aus']}[mode],tree={kra:['barbar','feuer'],mag:['feuer','blitz'],ges:['wind','heilung']}[mode];
 const w={kra:['axt1','axt2'],mag:['zauberstab1','stab1','stab2'],ges:['dolch1','bogen1','dolch2']}[mode];
 let fights=0,loss=0,turnsMax=0;
 const grow=()=>{while(H.pts>0){H.add[stat[H.pts%3]]=(H.add[stat[H.pts%3]]||0)+1;H.pts--}while(H.sp>0){const c=[...tree.flatMap(D.treeSkills),...D.COMBOS,...Object.keys(D.SKILLS)].find(k=>D.SKILLS[k]&&(D.SKILLS[k].t||D.SKILLS[k].combo)&&D.canLearn(H,k));if(!c)break;H.skills.push(c);H.sp--}};
 const have=i=>S.inv[i]||0,add=(i,n)=>{S.inv[i]=have(i)+n;if(S.inv[i]<=0)delete S.inv[i]};
 const full=()=>{for(const k in S.chars){const c=S.chars[k],m=D.maxOf(c);c.hp=m.hp;c.mp=m.mp}};
 const st=()=>`L${H.lv} HP${H.hp}/${D.maxOf(H).hp} Gold${S.gold} Heil${have('heil')} Team[${S.party.map(i=>i+S.chars[i].lv)}]`;
 const camp=()=>{grow();for(const id of ['hero',...S.party]){const c=S.chars[id];while(c.hp<D.maxOf(c).hp*.5&&have('heil')){add('heil',-1);c.hp=Math.min(D.maxOf(c).hp,c.hp+50)}}};
 const smith=()=>{const made=[];for(const [r,m,g] of D.RECIPES){const it=D.ITEMS[r];if(it.kind==='trank')continue;if(it.kind==='waffe'&&!w.includes(r))continue;if(it.kind==='schild'&&mode!=='kra')continue;const sl=it.slot==='hand'?(it.kind==='schild'?'links':'rechts'):it.slot;const cur=D.ITEMS[H.equip[sl]];if(cur&&cur.tier>=it.tier&&cur.kind===it.kind)continue;if(S.gold<g||Object.keys(m).some(k=>have(k)<m[k]))continue;for(const k in m)add(k,-m[k]);S.gold-=g;H.equip[sl]=r;if(it.two)delete H.equip.links;made.push(it.name)}while(S.gold>40&&have('heil')<6){S.gold-=18;add('heil',1)}if(made.length)log.push('  Schmied: '+made.join(', '))};
 const area=async(m,x,z,skip)=>{await t.World.load(m,x,z,'r');t.World.hudUpdate();for(const f of t.W.ctx.foes.slice()){if(Math.random()<skip)continue;camp();const l=H.lv;t.W.on=true;const h0=H.hp;await t.hooks.fight(f);fights++;if(S.map!==m){loss++;log.push(`  verloren gegen ${f.k} ${st()}`);await t.World.load(m,x,z,'r');}else log.push(`  ${f.k}: HP ${h0}->${H.hp} ${st()}`)}};
 const q=async id=>{await t.World.load('gasthaus',9.2,5.8,'u');const a=t.W.ctx.acts.find(a=>a.label===D.HEROES[id].name);if(!a)return log.push('KEIN '+id);await (a.fn||a.act||a.run||a.f)();log.push(` Begleiter ${id}: ${!!S.chars[id]} ${st()}`)};
 try{ add('heil',3);await area('wald',6,10,.25);log.push('Wald fertig '+st());S.flags.inn=1;smith();full();grow();
 add('runenstab',1);await q('runa');log.push('lose Stab? '+have('runenstab'));
 let tr=0;while(!S.chars.hedda&&tr++<3){full();const g0=S.gold;await q('hedda')}
 while(have('heil')<3&&S.gold>=18){S.gold-=18;add('heil',1)}S.flags.qFalk=1;await q('falk');
 smith();full();await area('pass',4,10,.25);add('frostkraut',3);await q('benno');log.push('Pass fertig '+st());smith();grow();full();
 for(let i=0;i<4;i++){full();await t.World.load('klamm',5,10,'r');const n=performance.now();const r=await t.battle([['frostwolf']],{boss:1,bg:'klamm',hooks:t.hooks});log.push(`Boss ${i}: ${r} ${st()} `+['hero',...S.party].map(k=>S.chars[k].hp).join('/'));if(r==='win'&&i<3){}}
 }catch(e){log.push('FEHLER '+e.stack)}go=false;return {fights,loss,log,busy:t.flow.busy}},mode);
console.log(mode,JSON.stringify({f:r.fights,l:r.loss,busy:r.busy}));console.log(r.log.join('\n'));await b.close()})()
