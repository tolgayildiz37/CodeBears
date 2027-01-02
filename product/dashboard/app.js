const language=document.documentElement.lang;
const t=(key,values={})=>window.codebearsMessages[key].replace(/\{(\w+)\}/g,(_,name)=>String(values[name]));
const formatPercent=value=>new Intl.NumberFormat(language,{style:'percent',maximumFractionDigits:1}).format(value/100);
const el=id=>document.getElementById(id);
const keys=['project','job','provider','model','stage','source','from','to'];
const number=value=>value===null||value===undefined?t('ui.unknown'):new Intl.NumberFormat(language).format(value);
const labels={planning:t('ui.planning'),implementation:t('ui.implementation'),review:'Review',unknown:t('ui.unknown')};
let pending=0;
function options(id,values,current,defaultLabel){
 const select=el(id);select.replaceChildren(new Option(defaultLabel,''));
 for(const item of values)select.add(new Option(item.name,item.id));
 select.value=current;
}
function node(name,attrs={}){const element=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [key,value] of Object.entries(attrs))element.setAttribute(key,String(value));return element;}
function chart(svgId,emptyId,groups,maxGroups){
 const svg=el(svgId),empty=el(emptyId),all=groups.filter(g=>g.input.value!==null||g.output.value!==null),shown=all.slice(-maxGroups);
 svg.replaceChildren();svg.hidden=shown.length===0;empty.hidden=shown.length>0;
 if(!shown.length)return {shown:0,total:all.length};
 const width=Math.max(400,shown.length*70),height=220,base=175,area=145;
 svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.setAttribute('preserveAspectRatio','xMidYMid meet');
 const maximum=Math.max(1,...shown.flatMap(g=>[g.input.value??0,g.output.value??0]));
 for(let i=0;i<shown.length;i++){
  const group=shown[i],center=(i+.5)*width/shown.length;
  for(const [type,metric,dx] of [['input',group.input,-16],['output',group.output,3]]){
   if(metric.value===null)continue;
   const barHeight=metric.value===0?1:Math.max(2,metric.value/maximum*area);
   const bar=node('rect',{x:center+dx,y:base-barHeight,width:13,height:barHeight,rx:4,class:`bar-${type}`,tabindex:'0',role:'img','aria-label':`${group.label}: ${type==='input'?t('ui.input.lower'):t('ui.output.lower')} ${number(metric.value)} token`});
   const title=node('title');title.textContent=bar.getAttribute('aria-label');bar.append(title);svg.append(bar);
  }
  const label=node('text',{x:center,y:199,'text-anchor':'middle'});label.textContent=labels[group.label]??group.label.slice(5);svg.append(label);
 }
 return {shown:shown.length,total:all.length};
}
function render(data){
 const s=data.summary;
 el('notice').textContent=t('ui.selected.records.summary',{selected:s.selected,excluded:s.excludedOverlappingOrUnknown})+(data.unattributable?t('ui.unattributed',{count:data.unattributable}):'')+'.';
 for(const id of ['input','output','cacheRead']){const value=s[id];el(id).textContent=number(value.value);el(id+'Coverage').textContent=value.value===null&&value.known?t('ui.partial',{known:value.known,total:value.total,value:number(value.knownValue)}):t('ui.known.records',value);}
 const percent=s.cacheReadRatio===null?null:Math.round(s.cacheReadRatio*1000)/10;
 el('ratio').textContent=percent===null?t('ui.unknown'):formatPercent(percent);el('cachePercent').textContent=percent===null?'—':formatPercent(percent);
 const coverage=t('ui.eligible.records',s.cacheRatioCoverage);el('ratioCoverage').textContent=coverage;el('cacheDetail').textContent=coverage;
 el('cacheRing').setAttribute('stroke-dasharray',`${percent??0} 100`);el('cacheChart').setAttribute('aria-label',percent===null?t('ui.cache.ratio.unknown'):t('ui.cache.percent',{percent}));el('cacheWrite').textContent=number(s.cacheWrite.value);
 el('cacheHit').textContent=data.cacheRequests.ratio===null?t('ui.unknown'):formatPercent(Math.round(data.cacheRequests.ratio*1000)/10);el('cacheHitCoverage').textContent=t('ui.cache.calls',data.cacheRequests);
 const daily=chart('dailyChart','dailyEmpty',data.daily,30);el('dailyNote').textContent=daily.total>daily.shown?t('ui.daily.limit',{count:daily.shown}):'';
 chart('stageChart','stageEmpty',data.stages,10);
 const heat=el('heatmap');heat.replaceChildren();const maximum=Math.max(1,...data.heatmap.flatMap(day=>day.stages.map(cell=>cell.input??0)));for(const day of data.heatmap){const tr=document.createElement('tr'),date=document.createElement('th');date.scope='row';date.textContent=day.date;tr.append(date);for(const cell of day.stages){const td=document.createElement('td');td.textContent=cell.count?number(cell.input):'—';td.className=cell.input===null?'heat-unknown':`heat-${Math.min(4,Math.max(1,Math.ceil(cell.input/maximum*4)))}`;td.title=cell.count?t('ui.call.input',{count:cell.count,value:number(cell.input)}):t('ui.no.records');tr.append(td);}heat.append(tr);}el('heatEmpty').hidden=data.heatmap.length>0;
 const reviews=el('liveReviewRows');reviews.replaceChildren();for(const item of data.liveReviews.slice(0,100)){const tr=document.createElement('tr');for(const value of [`${item.projectName} / ${item.jobTitle}`,item.result,number(item.findings),item.jobState,item.recordedAt.slice(0,10)]){const td=document.createElement('td');td.textContent=value;tr.append(td);}reviews.append(tr);}el('liveReviewEmpty').hidden=data.liveReviews.length>0;
 const traces=el('traceRows');traces.replaceChildren();for(const item of data.executionTrace.slice(0,100)){const tr=document.createElement('tr');for(const value of [`${item.projectName} / ${item.jobTitle}`,`${labels[item.stage]??item.stage} / ${item.runtime}`,`${item.state}${item.failureCode?' / '+item.failureCode:''}`,item.promptVersion??t('ui.unknown'),`${number(item.contextBytes)} / ${number(item.contextBudget)}`,`${number(item.inputTokens)} / ${number(item.outputTokens)}`,item.verificationPassed===null?'—':`${number(item.gateCount)} · ${item.verificationPassed?'PASS':'FAIL'}`,item.toolSummary?number(item.toolSummary.total)+' / '+number(item.toolSummary.failed):'—',item.durationMs===null?'—':t('ui.seconds',{value:(item.durationMs/1000).toFixed(1)})]){const td=document.createElement('td');td.textContent=value;tr.append(td);}traces.append(tr);}el('traceEmpty').hidden=data.executionTrace.length>0;
 const quality=el('qualityRows');quality.replaceChildren();for(const item of data.quality){const tr=document.createElement('tr');for(const value of [`${item.model} / ${item.category}`,`${item.runtime} · rubric ${item.rubricVersion} · harness ${item.harnessVersion}`,number(item.pass),number(item.fail),number(item.blocked+item.cancelled+item.notEvaluated+item.inProgress+item.stale),item.successRate===null?t('ui.unknown'):formatPercent(Math.round(item.successRate*1000)/10)]){const td=document.createElement('td');td.textContent=value;tr.append(td);}quality.append(tr);}el('qualityEmpty').hidden=data.quality.length>0;
 const body=el('rows');body.replaceChildren();for(const row of data.rows.slice(0,100)){
  const tr=document.createElement('tr');const values=[`${row.projectName} / ${row.jobTitle}`,row.recordedAt.slice(0,10),row.granularity,row.runtime?`${row.runtime} / ${row.model==='UNKNOWN'&&row.requestedModel?row.requestedModel+t('ui.requested'):row.model??t('ui.unknown')}`:row.provider?`${row.provider} / ${row.model}`:t('ui.unknown'),labels[row.stage]??t('ui.unknown'),number(row.input),number(row.output),row.durationMs==null?"—":t('ui.seconds',{value:(row.durationMs/1000).toFixed(1)}),row.source==='FIXTURE'?t('ui.fixture'):row.source==='RUNTIME_REPORTED'?t('ui.runtime.reported'):t('ui.imported')];
  for(const value of values){const td=document.createElement('td');td.textContent=value;tr.append(td);}body.append(tr);
 }
 el('tableEmpty').hidden=data.rows.length>0;el('tableNote').textContent=t('ui.records.count',{count:data.rows.length})+(data.rows.length>100?t('ui.first.100'):'');
 const legacy=el('legacyRows');legacy.replaceChildren();for(const row of data.legacy.rows.slice(0,100)){
  const tr=document.createElement('tr');for(const value of [`${row.projectName} / ${row.jobTitle}`,row.recordedAt.slice(0,10),row.provider,number(row.input),number(row.output),number(row.cacheRead)]){const td=document.createElement('td');td.textContent=value;tr.append(td);}legacy.append(tr);
 }
 el('legacyEmpty').hidden=data.legacy.rows.length>0;el('legacyNote').textContent=t('ui.records.count',{count:data.legacy.rows.length})+(data.legacy.rows.length>100?t('ui.first.100'):'')+(data.legacy.excludedForUnknownDimensions?t('ui.legacy.excluded',{count:data.legacy.excludedForUnknownDimensions}):'');
 el('updated').textContent=data.updatedAt?t('ui.last.record',{value:data.updatedAt}):t('ui.no.last.record');
 options('project',data.projects,data.filters.project,t('ui.all.projects'));options('job',data.jobs,data.filters.job,t('ui.all.jobs'));options('model',data.models.map(id=>({id,name:id})),data.filters.model,t('ui.all.models'));
}
function query(){const params=new URLSearchParams();for(const key of keys){const value=el(key).value;if(value)params.set(key,value);}return params;}
async function refresh(params){
 const request=++pending;
 try{
  const response=await fetch('/api/report?'+params.toString());if(!response.ok)throw new Error(t('ui.filter.invalid'));
  const data=await response.json();if(request!==pending)return;render(data);
  const locationParams=new URLSearchParams(params);locationParams.set('lang',language);history.replaceState(null,'','?'+locationParams.toString());
  for(const [id,format] of [['exportJson','json'],['exportCsv','csv']]){const exportParams=new URLSearchParams(params);exportParams.set('format',format);el(id).href='/api/export?'+exportParams.toString();}
 }catch(error){if(request===pending)el('notice').textContent=t('ui.report.error',{message:error.message});}
}
el('filters').addEventListener('submit',event=>{event.preventDefault();refresh(query());});
el('reset').addEventListener('click',()=>{el('filters').reset();refresh(new URLSearchParams());});
let reduced=false;try{reduced=localStorage.getItem('codebears-reduced-motion')==='true';}catch{}
function updateMotion(){document.body.classList.toggle('reduce-motion',reduced);el('motion').setAttribute('aria-pressed',String(reduced));el('motion').textContent=reduced?t('ui.enable.motion'):t('ui.reduce.motion');}
el('motion').addEventListener('click',()=>{reduced=!reduced;try{localStorage.setItem('codebears-reduced-motion',String(reduced));}catch{}updateMotion();});updateMotion();
el('language').value=language;
el('language').addEventListener('change',()=>{
 const selected=el('language').value;
 document.cookie=`codebears_language=${selected}; Max-Age=31536000; Path=/; SameSite=Strict`;
 const url=new URL(location.href);url.searchParams.set('lang',selected);location.assign(url);
});
const initial=new URLSearchParams(location.search);initial.delete('lang');for(const key of keys)if(initial.has(key)&&!['project','job','model'].includes(key))el(key).value=initial.get(key);refresh(initial);
