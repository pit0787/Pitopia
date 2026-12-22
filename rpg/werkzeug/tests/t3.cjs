const {open,drv}=require('./t.cjs');(async()=>{const{b,p}=await open();const d=drv(p);await d.start('w');await d.run(5);await p.waitForTimeout(1200);await d.run(1);
await p.evaluate(()=>{const S=__t.S;S.flags.wake=1;S.flags.beyond=1;__t.nofight=1;__t.hooks.fight=async f=>{f.calm=99};__t.hooks.boss=()=>{};document.querySelectorAll('.say').forEach(e=>e.click())});
const L=[['eg',9.7,4,'d'],['eg',15,3,'u'],['kg',6,3,'d'],['wald',9,13,'d'],['wald',24,28,'l'],['wald',45,18,'r'],['dorf',12,14,'d'],['dorf',27,15,'r'],['gasthaus',9.2,5.4,'d'],['schmiede',6,4,'u'],['laden',5.5,4,'u'],['pass',18,24,'r'],['pass',44,14,'r'],['klamm',14,17,'u'],['huette',6,4,'d'],['og',14,3,'d']];
for(let i=0;i<L.length;i++){await d.goto(...L[i]);await d.run(1.2);await d.shot('c'+i)}await b.close()})()
