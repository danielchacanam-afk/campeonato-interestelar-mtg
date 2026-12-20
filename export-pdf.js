(function(global){
'use strict';
const number=n=>Number(n).toLocaleString('es-CL',{maximumFractionDigits:2});
const signed=n=>(n>0?'+':'')+number(n);
const colors={ink:[27,34,52],muted:[96,105,122],purple:[75,54,111],gold:[184,137,51],line:[218,221,229],pale:[246,245,250],green:[31,111,68],red:[160,43,57]};
function create(data,JsPDF){
 const width=1190.55,margin=32,gap=12,usable=width-margin*2;
 const measure=new JsPDF({orientation:'landscape',unit:'pt',format:'a3'});
 const wrap=(text,w,size=8,bold=false)=>{measure.setFont('helvetica',bold?'bold':'normal');measure.setFontSize(size);return measure.splitTextToSize(String(text),w);};
 const rankTop=112,rankRow=17,rankBottom=rankTop+24+data.ranking.length*rankRow;
 const roundY=rankBottom+38,roundW=(usable-gap*4)/5;
 const rounds=data.rounds.map(round=>{let height=40;const tables=round.tables.map(table=>{const rows=table.players.map(p=>{const lines=wrap(p.name,roundW-77,8);const h=Math.max(23,lines.length*10+8);height+=h;return {...p,lines,height:h};});height+=38;return {...table,players:rows};});return {...round,tables,height:height+8};});
 const roundHeight=Math.max(...rounds.map(r=>r.height)),detailY=roundY+roundHeight+38,detailW=(usable-gap*2)/3;
 const detailCards=data.details.map(player=>{const entries=player.entries.length?player.entries.map(e=>({...e,lines:wrap(e.label,detailW-60,8)})):[{label:'Sin logros ni penalizaciones registrados.',value:null,lines:wrap('Sin logros ni penalizaciones registrados.',detailW-24,8)}];const height=32+entries.reduce((sum,e)=>sum+Math.max(17,e.lines.length*10+5),0)+10;return {...player,entries,height};});
 const detailRows=[];for(let i=0;i<detailCards.length;i+=3)detailRows.push(detailCards.slice(i,i+3));
 const detailHeight=detailRows.reduce((sum,row)=>sum+Math.max(...row.map(c=>c.height))+10,0);
 const height=Math.max(841.89,detailY+detailHeight+42);
 const doc=new JsPDF({orientation:height>width?'portrait':'landscape',unit:'pt',format:[width,height],compress:true});
 doc.setProperties({title:'Campeonato Interestelar - Resultados',subject:'Resultados, logros y penalizaciones al '+data.generatedLabel,author:'Campeonato Interestelar MTG',creator:'Campeonato Interestelar MTG'});
 const text=(value,x,y,size=8,color='ink',bold=false,options={})=>{doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(...colors[color]);doc.text(value,x,y,{lineHeightFactor:1.2,...options});};
 const rect=(x,y,w,h,fill='pale')=>{doc.setFillColor(...colors[fill]);doc.rect(x,y,w,h,'F');};
 const line=(x1,y1,x2,y2)=>{doc.setDrawColor(...colors.line);doc.setLineWidth(.5);doc.line(x1,y1,x2,y2);};
 const heading=(title,x,y)=>text(title,x,y,11,'purple',true);
 rect(0,0,width,5,'gold');text('CAMPEONATO INTERESTELAR',margin,34,19,'purple',true);text('Resultados del campeonato',margin,56,11,'ink');
 text(data.participantCount+' jugadores | Mesas: '+data.tableSizes.join(' / '),width-margin,32,9,'ink',true,{align:'right'});text('Exportado: '+data.generatedLabel,width-margin,49,8,'muted',false,{align:'right'});
 const completed=data.rounds.reduce((sum,r)=>sum+r.tables.filter(t=>t.saved).length,0);text(completed+' de 15 mesas guardadas. Los registros sin guardar se indican como borrador.',margin,76,8,'muted');
 heading(data.finished?'CLASIFICACIÓN DEFINITIVA':'CLASIFICACIÓN PROVISIONAL',margin,rankTop-10);
 const columns=[0,38,276,414,482,550,618,686,768,850];
 const headers=['Lugar','Competidor','R1 / R2 / R3 / R4','Posición','Logros','Sanciones','Revisión','Total','Final','Estado'];
 rect(margin,rankTop,usable,24,'purple');headers.forEach((h,i)=>text(h,margin+columns[i]+8,rankTop+15,8,'pale',true));
 data.ranking.forEach((p,index)=>{const y=rankTop+24+index*rankRow;if(index%2===0)rect(margin,y,usable,rankRow);const row=[(index+1)+'.',p.name,p.roundPoints.map(x=>number(x)).join(' / '),number(p.points),signed(p.logros),p.penalty?'-'+number(p.penalty):'0',signed(p.award),number(p.total),p.finalPlace?p.finalPlace+'.':'-',data.finished?'Definitivo':'Provisional'];row.forEach((value,i)=>text(value,margin+columns[i]+8,y+11.5,8,i===5&&p.penalty?'red':i===4&&p.logros?'green':'ink',i===7));line(margin,y+rankRow,width-margin,y+rankRow);});
 heading('MESAS Y PUESTOS POR RONDA',margin,roundY-12);
 rounds.forEach((round,r)=>{const x=margin+r*(roundW+gap);rect(x,roundY,roundW,roundHeight);rect(x,roundY,roundW,28,'purple');text(round.name,x+10,roundY+18,10,'pale',true);let y=roundY+39;round.tables.forEach(table=>{text(table.name,x+9,y,8,'purple',true);text(table.saved?'Guardada':table.draft?'Borrador':'Pendiente',x+roundW-9,y,7,table.saved?'green':'muted',false,{align:'right'});y+=9;table.players.forEach(p=>{line(x+9,y,x+roundW-9,y);text(p.place?p.place+'.':'-',x+10,y+13,8,'ink',true);text(p.lines,x+31,y+12,8);text(p.points===null?'-':number(p.points)+' pts',x+roundW-10,y+13,7.5,'muted',false,{align:'right'});y+=p.height;});y+=29;});});
 heading('LOGROS, PENALIZACIONES Y REVISIÓN FINAL',margin,detailY-12);
 let y=detailY;detailRows.forEach(row=>{const rowH=Math.max(...row.map(c=>c.height));row.forEach((player,col)=>{const x=margin+col*(detailW+gap);rect(x,y,detailW,rowH);text(player.name,x+10,y+17,9,'purple',true);let ey=y+32;player.entries.forEach(e=>{text(e.lines,x+10,ey,8,e.value===null?'muted':e.value<0?'red':'ink');if(e.value!==null)text(signed(e.value),x+detailW-10,ey,8,e.value<0?'red':'green',true,{align:'right'});ey+=Math.max(17,e.lines.length*10+5);});});y+=rowH+10;});
 line(margin,height-31,width-margin,height-31);text('Las sumas de posición incluyen solo mesas guardadas. La final no entrega puntos, logros ni penalizaciones.',margin,height-17,7,'muted');text('1 / 1',width-margin,height-17,7,'muted',false,{align:'right'});
 return doc;
}
let library;
function loadLibrary(){if(global.jspdf?.jsPDF)return Promise.resolve(global.jspdf.jsPDF);if(!library)library=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='assets/vendor/jspdf.umd.min.js';script.onload=()=>global.jspdf?.jsPDF?resolve(global.jspdf.jsPDF):reject(Error('No se pudo cargar el generador de PDF.'));script.onerror=()=>{library=null;script.remove();reject(Error('No se pudo cargar el generador de PDF. Revisa la conexión y vuelve a intentar.'));};document.head.append(script);});return library;}
async function download(data){const JsPDF=await loadLibrary(),doc=create(data,JsPDF),stamp=data.generatedAt.replace(/[:.]/g,'-');doc.save('campeonato-interestelar-'+data.participantCount+'-jugadores-'+stamp+'.pdf');}
global.InterestelarPDF={create,download};if(typeof module!=='undefined')module.exports=global.InterestelarPDF;
})(typeof window!=='undefined'?window:globalThis);
