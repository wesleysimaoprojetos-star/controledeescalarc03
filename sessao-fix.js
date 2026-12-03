(function(){var K='lemar_sess';function g(k){try{return sessionStorage.getItem(k)}catch(e){return null}}function s(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}function d(k){try{sessionStorage.removeItem(k)}catch(e){}}function hook(){try{if(typeof window.logout==='function'&&!window.logout.__fx){var o=window.logout;window.logout=function(){d(K);return o.apply(this,arguments)};window.logout.__fx=1}}catch(e){}}function persist(){try{if(window.S&&S.sess){var c=JSON.stringify(S.sess);if(g(K)!==c)s(K,c)}}catch(e){}}hook();try{localStorage.removeItem(K)}catch(e){}var restored=false;try{if(window.S&&!S.sess){var r=g(K);if(r){var v=JSON.parse(r);if(v&&v.t){S.sess=v;restored=true}}}}catch(e){}if(restored){var t=0;var iv=setInterval(function(){t++;try{if(window.S&&S.staff&&S.staff.length){if(typeof render==='function')render();clearInterval(iv)}}catch(e){}if(t>60)clearInterval(iv)},100)}setInterval(function(){hook();persist()},1000)})();(function(){try{if(window.Blob&&Blob.prototype&&Blob.prototype.text){var ot=Blob.prototype.text;Blob.prototype.text=function(){return ot.call(this).then(function(t){return String(t).replace(/^\uFEFF/,'')})}}}catch(e){}try{if(window.FileReader){var ort=FileReader.prototype.readAsText;FileReader.prototype.readAsText=function(b,e){var self=this;var ow=this.onload;this.onload=function(ev){try{if(typeof self.result==='string'){var v=self.result.replace(/^\uFEFF/,'');try{Object.defineProperty(self,'result',{value:v,configurable:true,writable:true})}catch(_){}}}catch(_){}if(typeof ow==='function')ow.call(self,ev)};return ort.call(this,b,e)}}}catch(e){}})();(function(){
function norm(s){return String(s==null?'':s).replace(/\u00A0/g,' ').trim()}
function dig(s){return String(s==null?'':s).replace(/\D/g,'')}
function up(s){return norm(s).toUpperCase().replace(/\s+/g,' ')}
function fmtCpf(d){return d.length===11?d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6,9)+'-'+d.slice(9):''}
function roleOf(f){var u=up(f);
 if(u.indexOf('MOTORISTA')>=0)return 'Motorista';
 if(u.indexOf('ANALISTA')>=0)return 'Analista ADM';
 if(u.indexOf('TORRE')>=0)return 'Torre de Controle';
 if(u.indexOf('MANOBRA')>=0)return 'Manobrista';
 if(u.indexOf('LIDER')>=0||u.indexOf('PATIO')>=0)return 'Líder de Pátio';
 return 'Motorista'}
function presTime(dep){var m=/^(\d{2}):(\d{2})$/.exec(dep);if(!m)return dep;
 var t=(+m[1])*60+(+m[2])-90;if(t<0)t+=1440;
 return ('0'+Math.floor(t/60)).slice(-2)+':'+('0'+(t%60)).slice(-2)}
function parseCsv(txt){txt=String(txt).replace(/^\uFEFF/,'');
 var lines=txt.split(/\r?\n/).filter(function(l){return l.trim()!==''});
 return lines.map(function(l){var out=[],cur='',q=false;
  for(var i=0;i<l.length;i++){var c=l[i];
   if(q){if(c==='"'){if(l[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
   else{if(c==='"')q=true;else if(c===';'){out.push(cur);cur=''}else cur+=c}}
  out.push(cur);return out.map(norm)})}
function show(m,ok,id){try{var d=document.getElementById(id||'fx-imp');
 if(!d){d=document.createElement('div');d.id=id||'fx-imp';
  d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;color:#fff;font:12px/1.45 monospace;padding:10px 12px;border-radius:6px;white-space:pre-wrap;max-height:45vh;overflow:auto;box-shadow:0 4px 18px rgba(0,0,0,.5)';
  document.body.appendChild(d)}
 d.style.background=ok?'#14532d':'#7a2626';d.textContent=String(m).slice(0,1400);
 d.onclick=function(){d.remove()}}catch(e){}}
function persist(){var n=['saveStaff','persistState','saveColaboradores','saveState','saveAll'];
 for(var i=0;i<n.length;i++){if(typeof window[n[i]]==='function'){try{window[n[i]]();return n[i]}catch(e){}}}
 return null}
function apply(rows){
 var S=window.S;if(!S||!Array.isArray(S.staff))return 'ERRO: S.staff indisponivel';
 if(!rows.length)return 'ERRO: arquivo vazio';
 var h=rows[0].map(up);
 function col(){for(var i=0;i<arguments.length;i++){var k=h.indexOf(arguments[i]);if(k>=0)return k}return -1}
 var iCpf=col('CPF'),iNome=col('NOME'),iFun=col('FUNCAO','FUNÇÃO'),iHor=col('HORARIO','HORÁRIO'),
     iPl=col('PLACA'),iTur=col('TURMA'),iSt=col('STATUS');
 if(iNome<0)return 'ERRO: coluna NOME nao encontrada. Cabecalho: '+rows[0].join(' | ');
 var byCpf={},byName={};
 S.staff.forEach(function(p){var d=dig(p.cpf);if(d)byCpf[d]=p;var nm=up(p.name||p.nome);if(nm)byName[nm]=p});
 var tpl=S.staff[0]?JSON.parse(JSON.stringify(S.staff[0])):null;
 var maxNum=S.staff.reduce(function(a,p){return Math.max(a,+p.num||0)},0);
 var used={},upd=0,add=0,skip=0,dup=[];
 for(var r=1;r<rows.length;r++){
  var row=rows[r];var nome=norm(row[iNome]);if(!nome){skip++;continue}
  var cpfD=dig(row[iCpf]);var cpf=fmtCpf(cpfD);
  var p=null;
  if(cpfD&&!used[cpfD])p=byCpf[cpfD]||null;
  if(!p)p=byName[up(nome)]||null;
  if(cpfD){if(used[cpfD])dup.push(nome);used[cpfD]=1}
  var isNew=!p;
  if(isNew){if(!tpl){skip++;continue}
   p=JSON.parse(JSON.stringify(tpl));maxNum++;p.num=maxNum;p.id='I'+maxNum;
   p.days=new Array(42).fill(true);p.dias=new Array(42).fill(true);
   p.turnos=new Array(42).fill('');p.ed=[];add++}
  else upd++;
  var role=roleOf(row[iFun]);var hor=norm(row[iHor]);var isM=role==='Motorista';
  var plate=norm(row[iPl])||'--';var turma=norm(row[iTur]);
  p.name=nome;p.nome=nome;
  p.cpf=cpf||p.cpf||'';
  p.plate=plate;p.placa=plate;
  p.role=role;p.dep=hor;
  p.pres=isM?presTime(hor):hor;
  p.turma=isM?('Turma '+turma.replace(/^Turma\s+/i,'')):turma;
  p.slot=isM?(/^\d{2}:\d{2}$/.test(hor)?hor.slice(0,2)+':00':''):turma;
  p.status=norm(row[iSt])||'Ativo';
  if(isNew)S.staff.push(p);
  if(cpfD)byCpf[cpfD]=p;byName[up(nome)]=p}
 return {upd:upd,add:add,skip:skip,total:S.staff.length,dup:dup}}
window.__fxApply=apply;window.__fxParse=parseCsv;window.__fxPersist=persist;window.__fxShow=show;window.__fxUp=up;
function pick(){
 var fi=document.createElement('input');fi.type='file';fi.accept='.csv,text/csv';
 fi.onchange=function(){
  var f=fi.files&&fi.files[0];if(!f)return;
  f.text().then(function(txt){
   var res=apply(parseCsv(txt));
   if(typeof res==='string'){show(res,false);return}
   var saved=persist();
   try{if(typeof render==='function')render()}catch(e){}
   var extra=res.dup.length?('\nCPF repetido no arquivo (mantidos separados): '+res.dup.join(', ')):'';
   show('Importacao concluida\nAtualizados: '+res.upd+'\nNovos: '+res.add+'\nIgnorados: '+res.skip+'\nTotal na lista: '+res.total+'\nPersistencia: '+(saved?('ok ('+saved+')'):'NAO SALVO - apenas em memoria')+extra,!!saved);
  }).catch(function(e){show('Falha ao ler o arquivo: '+e,false)})};
 fi.click()}
function hook(){
 var els=document.querySelectorAll('button,a,label,span,div');
 for(var i=0;i<els.length;i++){var t=norm(els[i].textContent);
  if(t==='Importar Cadastro'&&!els[i].__fxImp){els[i].__fxImp=1;
   els[i].addEventListener('click',function(ev){ev.preventDefault();ev.stopImmediatePropagation();pick()},true)}}}
hook();setInterval(hook,700);
})();(function(){
var CSV="CPF;NOME;FUNCAO;HORARIO;PLACA;TURMA;STATUS\n224.391.008-03;JOSE VANES DE LIMA SILVA;Motorista;05:30;SXK8F40;Turma A;Ativo\n311.514.138-60;JACKSON FELIX DO NASCIMENTO;Motorista;05:30;SXK8F50;Turma B;Ativo\n#N/D;NOVO MOTORISTA 5X2 03;Motorista;05:30;RODIZIO;Turma E;Ativo\n024.107.904-70;ADELINO PRADO FERREIRA;Motorista;06:30;SXK8F60;Turma C;Ativo\n030.371.834-03;JOSENILDO PEREIRA BERNADINO;Motorista;06:30;SXK6C10;Turma D;Ativo\n094.525.034-75;GILBERTO RAMOS DA SILVA;Motorista;06:30;SXW2F81;Turma E;Ativo\n027.686.914-10;JOSE NIVALDO FERREIRA SOARES;Motorista;06:30;SXK6C30;Turma F;Ativo\n#N/D;NOVO MOTORISTA 5X2 04;Motorista;06:30;RODIZIO;Turma F;Ativo\n#N/D;NOVO MOTORISTA 5X2 12;Motorista;06:30;RODIZIO;Turma E;Ativo\n037.099.625-95;EDICARLOS DA PAIXAO CONCEICAO;Motorista;07:30;SXK6B30;Turma G;Ativo\n001.810.445-28;SILVESTRE SILVA DE JESUS;Motorista;07:30;SXK6B80;Turma A;Ativo\n274.668.328-81;MARCIO RICARDO GOMES DINIZ;Motorista;07:30;UOH4F31;Turma B;Ativo\n448.162.208-36;DANIEL MEDEIROS;Motorista;07:30;SXK6C70;Turma C;Ativo\n#N/D;NOVO MOTORISTA 5X2 05;Motorista;07:30;RODIZIO;Turma G;Ativo\n496.912.788-39;VINNYCIUS AUGUSTO DA SILVA;Motorista;08:30;TMD8H24;Turma D;Ativo\n226.421.478-35;PAULO ROBERTO DAS DORES;Motorista;08:30;SXK8I20;Turma E;Ativo\n146.051.328-21;ROGERIO FELIX DA SILVA;Motorista;08:30;SXS3D59;Turma F;Ativo\n302.294.338-55;EMILIO PINTO DE ALMEIDA NETO;Motorista;08:30;SXK6C80;Turma G;Ativo\n#N/D;NOVO MOTORISTA 5X2 06;Motorista;08:30;RODIZIO;Turma A;Ativo\n343.322.348-39;ALEX SANDRO SILVA DE LIMA;Motorista;09:30;SXK8E70;Turma A;Ativo\n980.386.053-49;VALDIMAR DA ROCHA BRANDAO;Motorista;09:30;SXS3D19;Turma B;Ativo\n322.038.648-26;EMERSON DA SILVA REZENDE;Motorista;09:30;SXK6C90;Turma C;Ativo\n#N/D;NOVO MOTORISTA 5X2 07;Motorista;09:30;RODIZIO;Turma B;Ativo\n033.273.084-03;JOSE NILDO DA SILVA;Motorista;10:30;SXK6C50;Turma D;Ativo\n401.373.788-40;CLAUDIO ALVES DANTAS;Motorista;10:30;UOM5A64;Turma E;Ativo\n169.291.918-09;GESIEL DE SOUZA;Motorista;10:30;SXK6B70;Turma F;Ativo\n282.464.308-07;CARLOS ROSA DOS SANTOS;Motorista;10:30;SXK6C20;Turma G;Ativo\n140.705.268-38;EDIMILSON BEZERRA RIBEIRO;Motorista;11:30;SXK6C60;Turma A;Ativo\n082.693.535-40;MICAEL DE JESUS SANTOS;Motorista;11:30;SXK6C40;Turma B;Ativo\n392.305.258-80;EDILSON CONCEICAO DA ROCHA;Motorista;11:30;SXS3D29;Turma C;Ativo\n134.772.558-01;DAVID LUIZ DE ALMEIDA JUNIOR;Motorista;11:30;SXK6B40;Turma D;Ativo\n344.387.068-66;THIAGO TADEU DO NASCIMENTO;Motorista;12:30;SXK6C10;Turma E;Ativo\n402.617.668-13;ISRAEL MATIAS MARTINS;Motorista;12:30;SXK6B30;Turma F;Ativo\n463.990.568-88;BRUNO FRANCISCO DOS SANTOS;Motorista;12:30;SXK6B50;Turma G;Ativo\n356.917.368-25;DIEGO FRANCISCO ARROYO DA SILVA;Motorista;12:30;SXK6B90;Turma A;Ativo\n#N/D;NOVO MOTORISTA 5X2 08;Motorista;13:30;RODIZIO;Turma C;Ativo\n940.475.530-34;FABRICIO ALVES AUDE;Motorista;13:30;SXS3C99;Turma B;Ativo\n364.472.228-51;RICARDO PIERINI TRONCOSO;Motorista;13:30;SXQ3A09;Turma C;Ativo\n297.700.698-25;REINALDO CAVALCANTE MORAIS;Motorista;13:30;SXK6C50;Turma D;Ativo\n#N/D;NOVO MOTORISTA 5X2 01;Motorista;14:30;RODIZIO;Turma C;Ativo\n#N/D;NOVO MOTORISTA 5X2 02;Motorista;14:30;RODIZIO;Turma D;Ativo\n026.298.554-30;JOZI CLECIO CAVALCANTE BARROS;Motorista;14:30;TMD8H24;Turma E;Ativo\n319.857.028-00;RAMON PEREIRA FELIX;Motorista;14:30;SXK8F50;Turma G;Ativo\n#N/D;NOVO MOTORISTA 5X2 11;Motorista;14:30;RODIZIO;Turma E;Ativo\n471.120.808-94;CHRISTOPHER ANDERSSON ALVES DA SILVA VIEIRA;Motorista;15:30;RODIZIO;Turma D;Ativo\n006.086.715-92;FLAVIO DOS SANTOS CARNEIRO;Motorista;15:30;SXK6B80;Turma B;Ativo\n362.720.748-32;JOSE CARLOS DOS SANTOS BRAZ DE MACEDO;Motorista;15:30;SXK8I20;Turma C;Ativo\n099.718.656-96;SAULO TASSIO MIGUEL;Motorista;15:30;SXS3C99;Turma D;Ativo\n282.575.508-76;ANDERSON FERREIRA SPARVOLI;Motorista;15:30;BACKUP;Turma E;Ativo\n145.126.478-05;APARECIDO TATTER;Motorista;16:30;SXK8F60;Turma F;Ativo\n083.069.085-97;THOMAZ MACHADO GOMES DE SENA;Motorista;16:30;SXK8E70;Turma G;Ativo\n273.018.388-40;ROBERTO BAZOLLI DA COSTA;Motorista;16:30;SXS3D59;Turma A;Ativo\n136.471.278-41;IVANILDO CORDEIRO DE ARAUJO;Motorista;16:30;SXK6C80;Turma B;Ativo\n345.596.598-93;THIAGO DE OLIVEIRA SOUZA;Motorista;17:30;SXK6B50;Turma D;Ativo\n282.170.698-75;ALEXSANDER SANTOS;Motorista;17:30;SXK6C70;Turma E;Ativo\n484.233.498-37;ANDRE ANTONIO ANSELMO FILHO;Motorista;17:30;SXK6C30;Turma F;Ativo\n073.839.865-98;JANIEL FONSECA DE ALMEIDA;Motorista;18:30;UOH4F31;Turma G;Ativo\n858.573.575-94;KLEBERSON NEI MACHADO OLIVEIRA;Motorista;18:30;UOM5A64;Turma A;Ativo\n035.646.054-10;JOSE PEREIRA DE ARAUJO;Motorista;18:30;SXK6C20;Turma B;Ativo\n414.017.988-02;CASSIO OLIVEIRA DA SILVA;Motorista;18:30;SXK6C90;Turma C;Ativo\n315.303.268-85;ALEXANDRE OZIDIA;Motorista;19:30;SXK6C60;Turma D;Ativo\n362.809.328-77;ALEX DOS SANTOS PEREIRA;Motorista;19:30;SXK6B90;Turma E;Ativo\n401.184.118-88;DIEGO REIS DOS ANJOS;Motorista;19:30;SXK6C40;Turma F;Ativo\n273.018.388-40;EDSON APARECIDO PEREIRA DA SILVA;Motorista;19:30;SXS3D29;Turma G;Ativo\n#N/D;NOVO MOTORISTA 5X2 10;Motorista;20:30;RODIZIO;Turma E;Ativo\n361.924.118-08;FELIPE PAULINO DA SILVA BARROS;Motorista;20:30;SXK6C50;Turma A;Ativo\n270.668.988-93;MARCELO SANTOS MORAES HASSE;Motorista;20:30;SXK6B70;Turma B;Ativo\n#N/D;WESLEY VIEIRA ALVES;Analista ADM;05:00-14:00;;ADM;Ativo\n#N/D;GABRIEL ANDRADE DA SILVA;Torre de Controle;05:00-14:00;;TORRE;Ativo\n#N/D;MARIA JOSE VIEIRA EDUARDO;Lider de Patio;06:00-18:00;;PATIO;Ativo\n#N/D;LIDER DE PATIO 04;Lider de Patio;06:00-18:00;;PATIO;Ativo\n329.851.648-18;ROBERTO PEREIRA DE OLIVEIRA;Manobrista;06:00-18:00;;MANOBRA;Ativo\n411.025.058-70;ROGERIO ARAUJO DA SILVA;Manobrista;06:00-18:00;;MANOBRA;Ativo\n157.056.778-63;PAULO ROBERTO CORDEIRO;Manobrista;06:00-18:00;;MANOBRA;Ativo\n285.433.058-70;ALEXANDRE LACOTIS DE FARIAS;Manobrista;06:00-18:00;;MANOBRA;Ativo\n541.795.598-11;CAMILA VITORIA ALVES FERREIRA;Analista ADM;13:00-22:00;;ADM;Ativo\n492.349.238-47;AZRAEL OLIVEIRA MANI;Torre de Controle;13:00-22:00;;TORRE;Ativo\n221.447.018-22;LUIZ FERNANDO SAMPAIO SOUZA;Lider de Patio;18:00-06:00;;PATIO;Ativo\n#N/D;LIDER DE PATIO 03;Lider de Patio;18:00-06:00;;PATIO;Ativo\n054.556.204-01;ANDRE FELIPE BEZERRA FILHO;Manobrista;18:00-06:00;;MANOBRA;Ativo\n077.243.948-65;DIRCEU MENDES PEREIRA;Manobrista;18:00-06:00;;MANOBRA;Ativo\n393.685.038-00;ALESSANDRO LIMA DE OLIVEIRA;Manobrista;18:00-06:00;;MANOBRA;Ativo\n#N/D;MANOBRISTA 08;Manobrista;18:00-06:00;;MANOBRA;Ativo\n#N/D;ANALISTA ADM 03;Analista ADM;FOLGUISTA;;ADM;Ativo\n#N/D;OPERADOR TORRE 03;Torre de Controle;FOLGUISTA;;TORRE;Ativo";
function run(){
 try{
  if(localStorage.getItem('lemar_import_v3'))return true;
  var S=window.S;if(!S||!Array.isArray(S.staff)||!S.staff.length)return false;
  if(!window.__fxApply)return false;
  var rows=window.__fxParse(CSV);
  var keep={};for(var i=1;i<rows.length;i++){var nm=window.__fxUp(rows[i][1]);if(nm)keep[nm]=1}
  window.__fxKeep=keep;
  var res=window.__fxApply(rows);
  if(typeof res==='string'){window.__fxShow(res,false,'fx-auto');return true}
  var saved=window.__fxPersist();
  try{if(typeof generate==='function')generate()}catch(e){}
  try{if(typeof render==='function')render()}catch(e){}
  if(saved)localStorage.setItem('lemar_import_v3','1');
  var extra=res.dup.length?('\nCPF repetido (mantidos separados): '+res.dup.join(', ')):'';
  window.__fxShow('Cadastro atualizado\nAtualizados: '+res.upd+'\nNovos: '+res.add+'\nTotal: '+res.total+'\nPersistencia: '+(saved?('ok ('+saved+')'):'NAO SALVO - apenas em memoria')+extra,!!saved,'fx-auto');
  return true}catch(e){return true}}
var n=0;var iv=setInterval(function(){n++;if(run()||n>120)clearInterval(iv)},300);
})();(function(){
function run(){
 try{
  if(localStorage.getItem('lemar_cleanup_v3'))return true;
  var S=window.S;if(!S||!Array.isArray(S.staff)||!S.staff.length)return false;
  if(!window.__fxKeep)return false;
  var keep=window.__fxKeep,removed=[];
  S.staff=S.staff.filter(function(p){
   var nm=window.__fxUp(p.name||p.nome);
   if(keep[nm])return true;
   removed.push(nm+' ['+(p.role||'')+']');return false});
  var saved=null;
  if(removed.length){
   var fns=['saveStaff','persistState','saveColaboradores','saveState','saveAll'];
   for(var i=0;i<fns.length;i++){if(typeof window[fns[i]]==='function'){try{window[fns[i]]();saved=fns[i];break}catch(e){}}}
   try{if(typeof generate==='function')generate()}catch(e){}
   try{if(typeof render==='function')render()}catch(e){}
   window.__fxShow('Cadastro sincronizado com o arquivo\nRemovidos: '+removed.length+'\n'+removed.join('\n')+'\nTotal agora: '+S.staff.length+'\nPersistencia: '+(saved||'NAO SALVO'),!!saved,'fx-cln');
  }
  localStorage.setItem('lemar_cleanup_v3','1');
  return true}catch(e){return true}}
var n=0;var iv=setInterval(function(){n++;if(run()||n>140)clearInterval(iv)},300);
})();