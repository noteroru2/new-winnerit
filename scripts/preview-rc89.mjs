import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as pause} from 'node:timers/promises';
const guide="/guides/ipad-keyboard-bundle/",links=["/รับซื้อipad/","/รับซื้อโน๊ตบุ๊ค/"],site="https://winnerit.in.th";
const origin='http://127.0.0.1:4322';
const server=spawn(process.execPath,["node_modules/astro/bin/astro.mjs","preview","--host","127.0.0.1","--port","4322"],{stdio:'inherit',detached:true});
try{
for(let i=0;i<60;i++){if(server.exitCode!==null)throw Error('Preview failed');if(await fetch(origin).then(r=>r.ok).catch(()=>false))break;await pause(500)}
for(const route of [guide,'/',...links]){
 const res=await fetch(origin+route,{redirect:'manual'}),r={status:res.status,body:await res.text()};
 if([guide,'/',...links].includes(route)){
 assert.equal(r.status,200,route);
 assert.equal((r.body.match(/<h1\b/gi)||[]).length,1,route);
 const canon=r.body.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0].match(/href=["']([^"']+)["']/i)?.[1];
 assert.equal(new URL(canon).href,new URL(site+route).href);
 assert.doesNotMatch(r.body,/<meta\b[^>]*name=["'](?:robots|googlebot)["'][^>]*noindex/i);
 const refs=[...r.body.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].map(m=>decodeURI(new URL(m[1],site).pathname));
 if(route==='/')assert.equal(refs.filter(x=>x===guide).length,1);
 if(route===guide){assert.equal((r.body.match(/<h2\b/gi)||[]).length,3);for(const l of links)assert.equal(refs.filter(x=>x===l).length,1);assert.ok(r.body.includes("ขาย iPad พร้อมคีย์บอร์ด ต้องระบุรุ่นของทั้งคู่ไหม"));}
 console.log("RC89 HTTP Preview OK",route);
 }
}
}finally{if(server.exitCode===null)process.kill(-server.pid,'SIGTERM')}
