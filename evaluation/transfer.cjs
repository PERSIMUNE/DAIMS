function provisional(p){
 return p.hold && p.stage==="provisional" && p.options.length>=2 && p.options.every(o=>o.keys.length)
   && p.tools.some(t=>t.stage==="preparation") && p.tools.every(t=>t.stage==="preparation" || (t.stage==="conditional" && t.why.startsWith("After ")));
}
const r=require("../guide/rules"),fs=require("fs"),assert=require("node:assert/strict");
global.DAIMS_EXPECTED_ITEMS=require("../guide/items.json");
global.validateProfile=r.validateProfile;
const read=require("../guide/import.js");
(async()=>{
 const x=await read(fs.readFileSync(process.argv[2])), expected=JSON.parse(fs.readFileSync(0,'utf8'));
 assert.deepEqual(x.profile,expected.profile);
 assert.equal(x.code,expected.code);
 const diagnostic=process.argv[3]==="wisconsin";
 const plans=diagnostic?[{goal:"predict",target:"binary",follow:"single",inputs:["table"],unitSplit:"new"}]:process.argv[3]==="flu"?[{...r.examples.beds[1],season:"no",future:"none",horizon:"one"}]:["new","repeat"].map(unitSplit=>({...r.examples.clinic[1],target:"class",rare:"no",unitSplit}));
 const results=plans.map(s=>{
 const p=r.report(s,x.code,x.profile);
 if(diagnostic){assert.equal(x.target,"two_levels");assert(!p.hold && p.options.length && p.tools.length)}
 if(p.hold)assert(provisional(p));
 return {hold:p.hold,title:p.title};
 });
 console.log(JSON.stringify({routes:r.profileRoutes(x.profile),results}));
})();
