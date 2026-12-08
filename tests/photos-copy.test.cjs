const {test}=require('node:test'),assert=require('node:assert/strict'),core=require('../library-core.js');
function recipe(){return {id:'original',name:'Released original',status:'Released',rev:'B',product:'P',stage:'Attach',stageOrder:1,flavors:['A','B'],allFlavors:false,tools:[{name:'Bonder',setting:'B-1',images:[{id:'tool-photo',caption:'Tool front'}]}],images:[{id:'recipe-photo',caption:'Pattern'}],epoxies:[{name:'Epoxy',pn:'0001'}],jigs:[],steps:['Place part'],cure:{segments:[{temp:150,min:20}]},_id:'original',_base:'source-token',updatedAt:'2026-11-19T10:00:00Z'};}
test('copy creates an independent named Draft retaining tool/recipe pictures and recipe data',()=>{
 const original=recipe(),before=JSON.stringify(original),copy=core.copyRecipe(original,'New recipe');assert.notEqual(copy.id,original.id);assert.equal(copy.name,'New recipe');assert.equal(copy.status,'Draft');assert(!copy._id&&!copy._base&&!copy.updatedAt);assert.deepEqual(copy.images,original.images);assert.deepEqual(copy.tools[0].images,original.tools[0].images);assert.deepEqual(copy.cure,original.cure);assert.deepEqual(copy.flavors,['A','B']);copy.tools[0].name='Other tool';copy.images[0].caption='Changed';assert.equal(JSON.stringify(original),before);core.validate(copy);
});
test('copy requires a genuinely changed non-empty name',()=>{assert.throws(()=>core.copyRecipe(recipe(),''),/different name/);assert.throws(()=>core.copyRecipe(recipe(),' Released original '),/different name/);});
test('tool groups accept four picture references and reject five or malformed lists',()=>{
 const r=recipe();r.tools[0].images=Array.from({length:4},(_,i)=>({id:'tool-'+i}));core.validate(r);r.tools[0].images.push({id:'fifth'});assert.throws(()=>core.validate(r),/4 pictures per individual tool/);r.tools[0].images={0:{id:'a'}};assert.throws(()=>core.validate(r),/must be an array/);
});
test('legacy recipe galleries with more than four images are kept on edit and copy',()=>{
 const r=recipe();r.images=Array.from({length:8},(_,i)=>({id:'legacy-'+i}));core.validate(r);const copy=core.copyRecipe(r,'Legacy copy');assert.equal(copy.images.length,8);core.validate(copy);
});
test('missing tool picture aborts the whole save before any write',async()=>{
 let writes=0;const store=core.createStore('https://test.invalid/library',async(_,o)=>{if(o.method==='PUT')writes++;return new Response(JSON.stringify({images:{'recipe-photo':{data:'data:image/jpeg;base64,YQ=='}}}),{headers:{etag:'"1"'}});});
 const r=core.copyRecipe(recipe(),'New recipe');await assert.rejects(store.save(r,'null'),/tool-photo.*missing/);assert.equal(writes,0);
});
test('saving a copy retains both records and safely shares existing picture blobs',async()=>{
 const original=recipe();delete original._id;delete original._base;const before=JSON.stringify(original);let data={recipes:{original},images:{'recipe-photo':{data:'data:image/jpeg;base64,YQ=='},'tool-photo':{data:'data:image/jpeg;base64,Yg=='}}};
 const store=core.createStore('https://test.invalid/library',async(_,o)=>{if(o.method==='PUT')data=JSON.parse(o.body);return new Response(JSON.stringify(data),{headers:{etag:'"1"'}});});const copy=core.copyRecipe(original,'Named copy');await store.save(copy,'null');assert.equal(JSON.stringify(data.recipes.original),before);assert(data.recipes[copy.id]);assert.equal(Object.keys(data.images).length,2);
});
