'use strict';
// Static client for the public Leaflet payloads recovered from the original app.
let atlas;
const maps = {}, tables = {};
const clone = value => JSON.parse(JSON.stringify(value));
const selected = name => document.querySelector(`input[name="${name}"]:checked`).value;
const naturalStyle = {
  version: 8,
  sources: {osm: {type: 'vector', url: 'https://tiles.openfreemap.org/backup_planet', attribution: '<a href="https://openfreemap.org/">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}},
  layers: [
    {id: 'white', type: 'background', paint: {'background-color': '#ffffff'}},
    ...[['wood','#e5ecdf'],['grass','#f0f3e9'],['wetland','#e7efea'],['sand','#f4f1e8'],['ice','#f2f6f8']].map(([kind,color]) => ({id:kind,type:'fill',source:'osm','source-layer':'landcover',filter:['==','class',kind],paint:{'fill-color':color,'fill-opacity':0.8}})),
    {id:'water',type:'fill',source:'osm','source-layer':'water',filter:['!=','brunnel','tunnel'],paint:{'fill-color':'#e6f0f5'}},
    {id:'rivers',type:'line',source:'osm','source-layer':'waterway',filter:['all',['in','class','river','stream'],['!=','brunnel','tunnel']],paint:{'line-color':'#c7dfe9','line-width':['interpolate',['linear'],['zoom'],6,0.4,14,1.6]}}
  ]
};
function invoke(mid,calls) {
  const map=maps[mid];
  calls.forEach(call=>{
    const args=clone(call.args);
    (call.evals||[]).forEach(path=>HTMLWidgets.evaluateStringMember(args,path));
    const method=LeafletWidget.methods[call.method];
    if(!method)throw new Error(`Metodo non supportato: ${call.method}`);
    method.apply(map,args);
  });
}
function drawTable(id,key=id) {
  const x=atlas.tables[key], host=document.getElementById(id);
  if(tables[id]){tables[id].destroy();delete tables[id];}
  host.innerHTML=x.container;
  const rows=x.data[0].map((_,i)=>x.data.map(col=>col[i]));
  tables[id]=$(host.querySelector('table')).DataTable({...clone(x.options),data:rows,scrollX:true});
}
function initialize(mid) {
  if(maps[mid]){maps[mid].invalidateSize();return;}
  const x=clone(atlas.maps[mid]);
  x.options.maxZoom=19;x.options.minZoom=3;
  HTMLWidgets.staticRender();
  const widget=HTMLWidgets.find('#'+mid);widget.renderValue(x);
  const map=widget.getMap();maps[mid]=map;
  const base=L.maplibreGL({style:clone(naturalStyle),interactive:false,attribution:'<a href="https://openfreemap.org/">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
  let warned=false;
  base.getMaplibreMap().on('error',()=>{if(!warned){warned=true;const s=document.getElementById('load-status');s.hidden=false;s.textContent='La base naturale non è disponibile in questo momento. I livelli dell’Atlante restano consultabili.';}});
  if(mid==='map')updatePopulation();
  if(mid==='map2'){updateCulture();drawTable('table_cult');}
  if(mid==='map_access'){drawTable('table_access');updateInfrastructure();}
}
function updatePopulation() {
  if(!maps.map)return;
  const key='pop'+selected('selected_year').replace('show_','');
  invoke('map',[{method:'clearGroup',args:['markers']}]);
  if(document.getElementById('show_markers_by_color').checked)invoke('map',atlas.variants[key]);
  drawTable('table',key==='pop2023'?'table':key);
}
function filterColumns(value,indices,count) {
  if(Array.isArray(value))return value.length===count?indices.map(i=>value[i]):value;
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,filterColumns(v,indices,count)]));
  return value;
}
function updateCulture() {
  if(!maps.map2)return;
  const categories={'Beni culturali nei borghi':'#F0A61C','Beni UNESCO':'#1F85DE','Patrimonio immateriale':'#C33131','Istituzioni culturali':'#622171'};
  const colors=[...document.querySelectorAll('input[name="group_checkbox"]:checked')].map(el=>categories[el.value]);
  const key=document.getElementById('view_mode_cult').value==='clustered'?'cultcluster':'cultnormal';
  invoke('map2',[{method:'clearGroup',args:['Markers']}]);
  atlas.variants[key].filter(c=>c.method==='addCircleMarkers').forEach(c=>{
    const args=clone(c.args),count=args[0].length,indices=args[5].color.map((color,i)=>colors.includes(color)?i:-1).filter(i=>i>=0);
    if(indices.length)invoke('map2',[{...c,args:args.map(a=>filterColumns(a,indices,count))}]);
  });
  document.querySelectorAll('input[name="polygon_checkbox"]').forEach(el=>invoke('map2',[{method:el.checked?'showGroup':'hideGroup',args:[el.value]}]));
}
function updateInfrastructure() {
  if(!maps.map_access)return;
  document.querySelectorAll('input[name="infra_checkbox"]').forEach(el=>invoke('map_access',[{method:el.checked?'showGroup':'hideGroup',args:[el.value==='Grafo stradale'?'Strade':el.value]}]));
}
function updateMetric() {
  if(!maps.map_access)return;
  const keys={'Media.generale_2':'accessgeneral','Media.per.aeroporti_strada_2':'accesscar','Media.per.aeroporti_treni_2':'accesstrain','Media.per.stazioni_strada_2':'accessstation'};
  invoke('map_access',[{method:'clearGroup',args:['Borghi']},{method:'removeControl',args:['legend_access']}]);
  invoke('map_access',atlas.variants[keys[selected('metrica_access')]]);
}
async function start() {
  atlas=window.ATLANTE_DATA;if(!atlas)throw new Error('Impossibile caricare i dati');
  initialize('map');
  document.querySelectorAll('a[data-bs-toggle="tab"]').forEach(el=>el.addEventListener('shown.bs.tab',()=>{
    const mid={'Abitanti':'map','Patrimonio bio-culturale':'map2','Accessibilità':'map_access'}[el.dataset.value];initialize(mid);
    Object.values(tables).forEach(t=>t.columns.adjust());
  }));
  document.querySelectorAll('input[name="selected_year"],#show_markers_by_color').forEach(el=>el.addEventListener('change',updatePopulation));
  document.querySelectorAll('input[name="polygon_checkbox"],input[name="group_checkbox"],#view_mode_cult').forEach(el=>el.addEventListener('change',updateCulture));
  document.querySelectorAll('input[name="infra_checkbox"]').forEach(el=>el.addEventListener('change',updateInfrastructure));
  document.querySelectorAll('input[name="metrica_access"]').forEach(el=>el.addEventListener('change',updateMetric));
  document.getElementById('toggle_legend').addEventListener('click',()=>{const el=document.getElementById('legend_panel');el.style.display=el.style.display==='none'?'block':'none';});
  document.getElementById('load-status').hidden=true;
}
start().catch(error=>{console.error(error);document.getElementById('load-status').textContent='Errore di caricamento: '+error.message;});
