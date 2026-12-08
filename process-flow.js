(function(){
  'use strict';
  var names=['CDR LID','TIA and Caps attach','ROSA WB','Rosa test','MB to PCBA','TOSA WB','TEC WB','TOSA test','TX FAB','RX FAB','LD lens','TEC Lid','RX Lid','MB Lid','MA'];
  var seed={id:'splinter',product:'Splinter',steps:names.map(function(name,i){return {id:'splinter-step-'+(i+1),name:name,type:i===3||i===7?'testing':'process',comment:'',recipeId:''};})};
  var stryfeNames=['Post SMT Test','Sagitta inspection & cleaning','Post Cleaning Test','EOA Assembly','Post EOA Test','EOA & PCBA Plasma Cleaning','FAU Active Alignment','Lids Assembly','BKS Assembly','FT Tests','Coupling and Calibration','ORL','LUT tuning','HS','Compliancy','Customization','NV: FT','NV: SLT BER'];
  var stryfe={id:'stryfe',product:'Stryfe',note:'Preliminary process flow — will be updated after TO. Step types follow the supplied image: blue = Process; orange = Testing.',steps:stryfeNames.map(function(name,i){return {id:'stryfe-step-'+(i+1),name:name,type:[1,3,5,6,7,8].includes(i)?'process':'testing',comment:'',recipeId:''};})};
  var seeds={splinter:seed,stryfe:stryfe};
  function matchKey(value){return String(value||'').normalize('NFKC').trim().toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ');}
  function recipeTargets(flow,step,recipes){
    var product=matchKey(flow.product),sameProduct=recipes.filter(function(r){return matchKey(r.product)===product;});
    if(Array.isArray(step.recipeIds)||step.recipeLinksExplicit===true){var ids=new Set(step.recipeIds||[]);return sameProduct.filter(function(r){return ids.has(r.id);});}
    var linked=sameProduct.find(function(r){return r.id===step.recipeId;});
    var stage=matchKey(linked?linked.stage:step.name);
    return sameProduct.filter(function(r){return matchKey(r.stage)===stage;});
  }
  function norm(f,id,toArr){var p=JSON.parse(JSON.stringify(f));p.id=id;p.steps=toArr(p.steps).map(function(s){var step=Object.assign({comment:'',recipeId:''},s);if(step.recipeIds!==undefined)step.recipeIds=toArr(step.recipeIds);return step;});return p;}
  function recipeLabel(r){return r.stage+' · '+r.name+' · '+(r.allFlavors?'All flavors':(r.flavors||[r.flavor]).join(', '));}
  function recipePicker(ctx,flow,step){
    var el=ctx.el,candidates=ctx.recipes.filter(function(r){return matchKey(r.product)===matchKey(flow.product);}),selected=new Set(recipeTargets(flow,step,ctx.recipes).map(function(r){return r.id;}));
    var explicit=Array.isArray(step.recipeIds)||step.recipeLinksExplicit===true;
    if(explicit)(step.recipeIds||[]).forEach(function(id){selected.add(id);});
    var count=el('div',{class:'sub',role:'status'},selected.size+' recipe(s) selected'),list=el('div',{style:'max-height:300px;overflow:auto;display:grid;gap:8px;margin-top:8px'}),rows=[];
    function add(id,label){var input=el('input',{type:'checkbox',checked:selected.has(id),style:'width:18px;min-height:18px;flex:none',onchange:function(){if(input.checked)selected.add(id);else selected.delete(id);step.recipeIds=Array.from(selected);step.recipeLinksExplicit=true;step.recipeId=step.recipeIds[0]||'';count.textContent=selected.size+' recipe(s) selected';ctx.changed();}});
      var row=el('label',{style:'display:flex;align-items:center;gap:10px;border:1px solid var(--border);border-radius:8px;padding:10px;cursor:pointer'},input,el('span',{style:'overflow-wrap:anywhere'},label));rows.push({row:row,label:label.toLowerCase()});list.append(row);}
    candidates.forEach(function(r){add(r.id,recipeLabel(r));});
    selected.forEach(function(id){if(!candidates.some(function(r){return r.id===id;}))add(id,'Unavailable linked recipe ('+id+') · Uncheck to remove');});
    if(!rows.length)list.append(el('div',{class:'sub'},'No recipes for this product yet. Create recipes in the Recipes page first.'));
    var search=el('input',{type:'search','aria-label':'Search recipes to link',placeholder:'Search stage, recipe name, or flavor…',oninput:function(){var query=search.value.toLowerCase().trim(),visible=0;rows.forEach(function(item){item.row.hidden=!item.label.includes(query);item.row.style.display=item.row.hidden?'none':'flex';if(!item.row.hidden)visible++;});empty.hidden=visible>0||!rows.length;}}),empty=el('div',{class:'sub',hidden:true},'No recipes match your search.');
    return el('fieldset',{'data-linked-recipes':'true',style:'border:1px solid var(--border);border-radius:8px;margin:12px 0 0;padding:12px;min-width:0'},el('legend',{},'Linked recipes'),el('p',{class:'sub',style:'margin-top:0'},'Select all recipes for this step, including different flavors. Each selection is saved with the flow.'),search,count,list,empty);
  }
  function openRecipes(ctx,step,targets){if(Array.isArray(step.recipeIds)||step.recipeLinksExplicit===true)ctx.openLinkedRecipes(targets);else ctx.openStage(targets,step.recipeId);}
  function style(){if(document.getElementById('process-flow-styles'))return;var s=document.createElement('style');s.id='process-flow-styles';s.textContent=`
    .process-map{display:flex;flex-direction:column;gap:38px;margin:22px 0 30px}.process-map-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:30px}.process-node{position:relative;min-width:0}.process-node::after{content:attr(data-arrow);position:absolute;top:19px;right:-25px;font-size:28px;font-weight:900;text-shadow:.5px 0 currentColor,-.5px 0 currentColor,0 .5px currentColor,0 -.5px currentColor;line-height:1.2;color:var(--text);pointer-events:none}.process-node.reverse::after{right:auto;left:-25px}.process-node.down::after{right:auto;left:calc(50% - 10px);top:auto;bottom:-38px}.process-step{width:100%;height:100%;min-height:100px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:5px;text-align:left;padding:12px;overflow-wrap:anywhere;border:1px solid var(--border)}.process-step.process{background:#163b65;color:#ffffff}.process-step.testing{background:#075f4c;color:#ffffff}.process-step[aria-pressed=true]{outline:3px solid var(--text);outline-offset:2px}.process-step .flow-caption{font-size:12px;font-weight:600;color:#ffffff}.process-legend{display:flex;flex-wrap:wrap;gap:18px;font-size:13px}.process-legend span{display:flex;align-items:center;gap:6px}.process-swatch{display:inline-block;width:20px;height:15px;border:1px solid var(--border);border-radius:3px}.process-swatch.process{background:#163b65}.process-swatch.testing{background:#075f4c}
    @media(max-width:760px){.process-map{gap:30px}.process-map-row{display:contents}.process-node{order:var(--flow-index)}.process-step{min-height:76px}.process-node::after,.process-node.reverse::after,.process-node.down::after{content:'↓';left:calc(50% - 9px);right:auto;top:auto;bottom:-32px}.process-node[data-arrow='']::after{content:''}}`;
    document.head.append(s);
  }
  function render(ctx){
    style();var el=ctx.el,flow=ctx.flow,editing=ctx.editing,selected=Math.min(ctx.state.selected||0,Math.max(0,flow.steps.length-1));ctx.state.selected=selected;
    var box=el('div',{'data-product-flow':editing?'editor':'view'}),head=el('div',{class:'recipe-head'},el('div',{},el('h3',{style:'margin:0 0 4px'},flow.product?flow.product+' · Process flow':'New product flow'),el('div',{class:'sub'},flow.steps.length+' ordered steps')));
    var actions=el('div',{class:'actions noprint'});
    if(!editing&&ctx.canEdit)actions.append(el('button',{class:'primary',onclick:ctx.edit},'Edit flow'),el('button',{onclick:ctx.create},'+ New product flow'));
    if(!editing)actions.append(el('button',{onclick:function(){window.print();}},'Print'));head.append(actions);box.append(el('div',{class:'card'},head));
    if(!editing){var selector=el('select',{id:'flow-product',onchange:function(e){ctx.selectProduct(e.target.value);}},Object.keys(ctx.catalog).sort(function(a,b){return ctx.catalog[a].product.localeCompare(ctx.catalog[b].product);}).map(function(id){return el('option',{value:id},ctx.catalog[id].product);}));selector.value=flow.id;box.append(el('div',{class:'field noprint',style:'max-width:360px;margin-bottom:20px'},el('label',{for:'flow-product'},'Flow product'),selector));if(!ctx.stored&&seeds[flow.id])box.append(el('div',{class:'note'},flow.product+' starting flow. Choose Edit flow → Save flow once to store it in shared data and backups.'));}
    else box.append(el('div',{class:'card'},ctx.textField('Flow product name',flow,'product'),ctx.textField('Flow note',flow,'note',{area:true})));
    if(flow.note)box.append(el('div',{class:'note',style:'white-space:pre-wrap'},flow.note));
    box.append(el('div',{class:'process-legend','aria-label':'Step types'},el('span',{},el('i',{class:'process-swatch process','aria-hidden':'true'}),'Process'),el('span',{},el('i',{class:'process-swatch testing','aria-hidden':'true'}),'Testing')));
    var map=el('div',{class:'process-map','aria-label':'Ordered process flow'});
    for(var start=0;start<flow.steps.length;start+=5){var indices=Array.from({length:Math.min(5,flow.steps.length-start)},function(_,i){return start+i;}),reverse=(start/5)%2===1;if(reverse)indices.reverse();var row=el('div',{class:'process-map-row'});
      indices.forEach(function(i){var step=flow.steps[i],last=i===flow.steps.length-1,lastInRow=i===Math.min(start+4,flow.steps.length-1),node=el('div',{class:'process-node'+(reverse?' reverse':'')+(lastInRow&&!last?' down':''),'data-arrow':last?'':lastInRow?'↓':reverse?'←':'→',style:'--flow-index:'+i+';grid-column:'+(reverse?5-(i-start):i-start+1)});
        var targets=editing?[]:recipeTargets(flow,step,ctx.recipes);
        node.append(el('button',{class:'process-step '+step.type,'data-step-id':step.id,'data-step-type':step.type,'aria-pressed':String(i===selected),title:targets.length?'Open '+flow.product+' · '+step.name+' recipes':'Show step details',onclick:function(){ctx.state.selected=i;if(!editing&&targets.length)openRecipes(ctx,step,targets);else ctx.rerender();}},el('span',{class:'flow-caption'},String(i+1).padStart(2,'0')+' · '+(step.type==='testing'?'Testing':'Process')),el('strong',{},step.name||'Unnamed step')));row.append(node);
      });map.append(row);
    }box.append(map);
    if(!flow.steps.length)box.append(el('div',{class:'card empty'},'No flow steps yet.'));
    var step=flow.steps[selected];
    if(step){var detail=el('div',{class:'card','data-flow-details':'true'},el('h2',{},'Step '+(selected+1)+' · '+(step.name||'Unnamed step')));
      if(editing){var type=el('select',{'aria-label':'Step type',onchange:function(e){step.type=e.target.value;ctx.changed();ctx.rerender();}},el('option',{value:'process'},'Process'),el('option',{value:'testing'},'Testing'));type.value=step.type;
        detail.append(el('div',{class:'row'},ctx.textField('Step name',step,'name'),el('div',{class:'field'},el('label',{},'Step type'),type)),ctx.textField('Step comment',step,'comment',{area:true}),recipePicker(ctx,flow,step));
        var move=function(delta){var next=selected+delta;if(next<0||next>=flow.steps.length)return;var tmp=flow.steps[next];flow.steps[next]=step;flow.steps[selected]=tmp;ctx.state.selected=next;ctx.changed();ctx.rerender();};
        detail.append(el('div',{class:'actions',style:'margin-top:12px'},el('button',{disabled:selected===0,onclick:function(){move(-1);}},'Move earlier'),el('button',{disabled:selected===flow.steps.length-1,onclick:function(){move(1);}},'Move later'),el('button',{class:'danger',onclick:function(){if(window.confirm('Remove this step from the flow draft?')){flow.steps.splice(selected,1);ctx.state.selected=Math.max(0,selected-1);ctx.changed();ctx.rerender();}}},'Remove step')));
      }else{detail.append(el('div',{class:'sub'},step.type==='testing'?'Testing step':'Process step'));if(step.comment)detail.append(el('p',{style:'white-space:pre-wrap'},step.comment));var targets=recipeTargets(flow,step,ctx.recipes);if(targets.length)detail.append(el('button',{onclick:function(){openRecipes(ctx,step,targets);}},'Open recipes for '+step.name));else detail.append(el('div',{class:'sub',style:'margin-top:8px'},'No recipe available for '+flow.product+' · '+step.name+'.'));}
      box.append(detail);
    }
    if(editing){var error=el('div',{class:'err',role:'alert'}),history=el('div',{});box.append(el('div',{class:'actions'},el('button',{onclick:function(){flow.steps.push({id:ctx.uid(),name:'New step',type:'process',comment:'',recipeId:''});ctx.state.selected=flow.steps.length-1;ctx.changed();ctx.rerender();}},'+ Add step'),el('button',{class:'primary',onclick:function(){ctx.save(error);}},'Save flow'),el('button',{onclick:ctx.cancel},'Cancel flow edits'),el('button',{onclick:ctx.download},'Download draft'),el('button',{onclick:function(){ctx.history(history,error);}},'Process flow history')),error,history);}
    if(editing)box.addEventListener('input',function(){head.querySelector('h3').textContent=flow.product?flow.product+' · Process flow':'New product flow';flow.steps.forEach(function(s){var button=box.querySelector('[data-step-id="'+s.id+'"]');if(button)button.querySelector('strong').textContent=s.name||'Unnamed step';});var heading=box.querySelector('[data-flow-details] h2');if(heading&&flow.steps[selected])heading.textContent='Step '+(selected+1)+' · '+(flow.steps[selected].name||'Unnamed step');});
    return box;
  }
  var api={seed:seed,seeds:seeds,normalize:norm,render:render,matchKey:matchKey,recipeTargets:recipeTargets};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.ProcessFlowPage=api;
})();


