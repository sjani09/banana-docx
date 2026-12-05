const $=id=>document.getElementById(id);
const paths={word:'M3 4h18v16H3z M6 8l2 8 4-7 4 7 2-8',folder:'M3 6h7l2 3h9v11H3z',file:'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h6',pen:'M4 16l-1 5 5-1L20 8l-4-4z M14 6l4 4',device:'M3 4h18v13H3z M8 21h8 M12 17v4',upload:'M12 16V3 M7 8l5-5 5 5 M4 16v5h16v-5',download:'M12 3v13 M7 11l5 5 5-5 M4 17v4h16v-4',plus:'M12 5v14 M5 12h14',eye:'M2 12q10-15 20 0-10 15-20 0z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2',brief:'M3 8h18v12H3z M8 8V5h8v3 M3 12q9 5 18 0',edu:'M2 9l10-5 10 5-10 5z M6 12v5q6 5 12 0v-5',skills:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z'};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const blank=()=>({id:crypto.randomUUID(),first:'',last:'',role:'',email:'',phone:'',location:'',website:'',summary:'',experience:[],education:[],skills:'',theme:'Editorial'});
const sample={...blank(),first:'Alex',last:'Morgan',role:'Product Designer',email:'alex.morgan@example.com',phone:'(415) 555-0142',location:'San Francisco, CA',website:'alexmorgan.design',summary:'Product designer with six years of experience turning complex workflows into clear, approachable digital experiences. I bring research, interaction design, and a collaborative mindset to every project.',experience:[{title:'Senior Product Designer',org:'Forma Studio',dates:'2022 – Present',body:'Led end-to-end design for a collaborative planning platform. Partnered with product and engineering to simplify onboarding and establish a shared design system.'},{title:'Product Designer',org:'Northline',dates:'2019 – 2022',body:'Designed and tested web experiences for growing teams, from early research through launch.'}],education:[{title:'BFA, Interaction Design',org:'California College of the Arts',dates:'2015 – 2019',body:''}],skills:'Interaction design, User research, Prototyping, Figma, Design systems'};
let resumes=[],active,view='resume',timer;
try{resumes=JSON.parse(localStorage.getItem('folio.documents')||'[]');active=resumes.find(x=>x.id===localStorage.getItem('folio.active'))}catch{}
if(!resumes.length)resumes=[sample];active=active||resumes[0];
function notify(s){$('notice').textContent=s;$('notice').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('notice').style.display='none',3500)}
function save(){try{localStorage.setItem('folio.documents',JSON.stringify(resumes));localStorage.setItem('folio.active',active.id);$('status').innerHTML='Saved in this browser. Choose Download for a file.'}catch{$('status').textContent='Local storage unavailable'}}
function field(key,label,wide=false,area=false,obj=active,prefix=''){const tag=area?'textarea':'input',val=esc(obj[key]);return '<label class="'+(wide?'wide':'')+'">'+label+(area?'<textarea data-key="'+prefix+key+'">'+val+'</textarea>':'<input data-key="'+prefix+key+'" value="'+val+'">')+'</label>'}
function section(label,ic,content,open=false){return '<details '+(open?'open':'')+'><summary><span class="tile">'+icon(ic)+'</span>'+label+'</summary><div class="fields">'+content+'</div></details>'}
function entries(key){return active[key].map((r,i)=>{const pre=key+'.'+i+'.';return '<div class="entry wide">'+field('title',key==='education'?'Degree':'Job title',true,false,r,pre)+field('org',key==='education'?'School':'Employer',true,false,r,pre)+field('dates','Dates',true,false,r,pre)+field('body','Description',true,true,r,pre)+'<button data-remove="'+key+'.'+i+'">Remove entry</button></div>'}).join('')+'<button class="wide" data-add="'+key+'">+ Add entry</button>'}
function render(){const open=[...$('sections').querySelectorAll('details')].map(e=>e.open);$('sections').innerHTML=section('Personal details','user',field('first','First name')+field('last','Last name')+field('role','Professional title',true)+field('email','Email address')+field('phone','Phone number')+field('location','Location')+field('website','Website'),true)+section('Professional summary','file',field('summary','Summary',true,true))+section('Work experience','brief',entries('experience'))+section('Education','edu',entries('education'))+section('Skills','skills',field('skills','Skills',true,true))+(active.imported!==undefined?section('Original document','file',field('imported','Document text',true,true)):'');open.forEach((v,i)=>{if($('sections').children[i])$('sections').children[i].open=v});$('theme').value=active.theme;preview()}
function blocks(){const a=active,out=[];if(a.summary)out.push(['Profile',[{body:a.summary}]]);if(a.experience.length)out.push(['Experience',a.experience]);if(a.education.length)out.push(['Education',a.education]);if(a.skills)out.push(['Skills',[{body:a.skills}]]);if(a.imported)out.push(['Document',[{body:a.imported}]]);return out}
function contact(){return [active.email,active.phone,active.location,active.website].filter(Boolean).join('  ·  ')}
function fullName(){return [active.first,active.last].filter(Boolean).join(' ')||'Untitled resume'}
function preview(){$('paper').className='page '+active.theme.toLowerCase();$('paper').innerHTML='<h3>'+esc(fullName())+'</h3><div class="role">'+esc(active.role)+'</div><div class="contact">'+esc(contact())+'</div>'+blocks().map(([name,rows])=>'<div class="block"><h4>'+name+'</h4>'+rows.map(r=>(r.title?'<strong>'+esc(r.title)+'</strong>':'')+([r.org,r.dates].filter(Boolean).length?'<div class="meta">'+esc([r.org,r.dates].filter(Boolean).join('  ·  '))+'</div>':'')+'<p>'+esc(r.body)+'</p>').join('')+'</div>').join('')}
$('sections').oninput=e=>{if(!e.target.dataset.key)return;const parts=e.target.dataset.key.split('.'),key=parts.pop(),obj=parts.reduce((o,k)=>o[k],active);obj[key]=e.target.value;save();preview()};
$('sections').onclick=e=>{const add=e.target.dataset.add,del=e.target.dataset.remove;if(add)active[add].push({title:'',org:'',dates:'',body:''});else if(del){const [k,i]=del.split('.');active[k].splice(+i,1)}else return;render();save()};
$('theme').onchange=e=>{active.theme=e.target.value;save();preview()};
function modal(title,items){$('dlgtitle').textContent=title;$('dlgbody').replaceChildren();items.forEach(([name,fn])=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{$('dlg').close();fn()};$('dlgbody').append(b)});$('dlg').showModal()}
$('close').onclick=()=>$('dlg').close();
function switchView(v){view=v;const pdf=v==='pdf',isWord=v==='word';$('wordpanel').hidden=!isWord;$('wordNav').classList.toggle('active',isWord);$('studio').hidden=pdf||isWord;$('pdfpanel').hidden=!pdf;$('pdfNav').classList.toggle('active',pdf);$('resumeNav').classList.toggle('active',!pdf&&!isWord);$('heading').textContent=pdf?'PDF editor':isWord?'Document editor':'Resume builder';$('status').innerHTML='Choose Download to save a copy to your device.'}
$('pdfNav').onclick=()=>switchView('pdf');$('resumeNav').onclick=()=>switchView('resume');
function selectResume(r){active=r;switchView('resume');$('sections').replaceChildren();render();save()}
function newResume(){const r=blank();resumes.push(r);selectResume(r);$('sections input').focus()}
$('new').onclick=newResume;$('library').onclick=()=>modal('My resumes',[['+ Create new resume',newResume],['Open a Word resume',()=>pick('resume')],...resumes.map(r=>[[r.first,r.last].filter(Boolean).join(' ')||'Untitled resume',()=>selectResume(r)])]);
let filePurpose='edit';
function pick(purpose='edit'){
  filePurpose=purpose;
  $('file').accept=purpose==='pdf'?'.pdf':purpose==='resume'?'.docx':'.docx,.pdf';
  $('file').click();
}
$('import').onclick=()=>pick();
$('openpdf').onclick=()=>pick('pdf');
$('file').onchange=async event=>{
  const file=event.target.files[0],purpose=filePurpose;
  event.target.value='';
  filePurpose='edit';
  if(!file)return;
  try{
    const bytes=await file.arrayBuffer();
    if(purpose!=='resume'&&/\.pdf$/i.test(file.name)){
      await loadPDF(bytes,file.name);
      return;
    }
    if(!/\.docx$/i.test(file.name))throw Error();
    if(purpose!=='resume'){
      openWord(bytes,file.name);
      return;
    }
    const result=await mammoth.extractRawText({arrayBuffer:bytes});
    const lines=result.value.trim().split(/\n+/);
    const resume=blank();
    resume.first=lines.shift()||file.name.replace(/\.docx$/i,'');
    resume.imported=lines.join('\n\n');
    resumes.push(resume);selectResume(resume);
    $('sections').lastElementChild.open=true;
    notify('Your Word text is ready to edit.');
  }catch{notify('Could not open this file. Choose a readable DOCX or unencrypted PDF.')}
};
function showDownloadMessage(name){$('status').textContent='Download started. Find '+name+' in your browser’s downloads.'}
function download(bytes,name,type){const url=URL.createObjectURL(new Blob([bytes],{type})),link=document.createElement('a');link.href=url;link.download=name;link.click();showDownloadMessage(name);setTimeout(()=>URL.revokeObjectURL(url),30000)}
async function word(){const z=new JSZip(),wordns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';let xml='';function para(s,size=22,bold=false){for(const line of String(s||'').split('\n'))xml+='<w:p><w:r><w:rPr>'+(bold?'<w:b/>':'')+'<w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+esc(line)+'</w:t></w:r></w:p>'}para(fullName(),56,true);para(active.role,26);para(contact(),19);for(const [title,rows] of blocks()){para(title.toUpperCase(),23,true);for(const r of rows){if(r.title)para(r.title,24,true);if(r.org||r.dates)para([r.org,r.dates].filter(Boolean).join(' · '),21);para(r.body)}}z.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');z.file('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');z.file('word/document.xml','<w:document xmlns:w="'+wordns+'"><w:body>'+xml+'<w:sectPr/></w:body></w:document>');download(await z.generateAsync({type:'uint8array'}),fullName()+'.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document')}
$('export').onclick=()=>view==='word'?postWord({type:'save'}):view==='pdf'?exportPDF():modal('Download your resume',[['PDF · Choose Save as PDF in the print window',()=>window.print()],['Word document (.docx)',word]]);
render();save();

let wordReady=false,pendingWord=null;
function postWord(message){$('wordFrame').contentWindow.postMessage({folioWord:true,...message},window.origin==='null'?'*':window.origin)}
function openWord(bytes,name){
  switchView('word');
  if(arguments.length)pendingWord={type:'open',bytes,name};
  if(!$('wordFrame').hasAttribute('src'))$('wordFrame').src='word.html';
  if(wordReady&&pendingWord){postWord(pendingWord);pendingWord=null}
}
window.addEventListener('message',e=>{
  if(e.origin!==window.origin||e.source!==$('wordFrame').contentWindow||!e.data?.folioWord)return;
  if(e.data.type==='ready'){wordReady=true;if(pendingWord){postWord(pendingWord);pendingWord=null}}
  if(e.data.type==='saved')showDownloadMessage((e.data.name||'Document')+'.docx');
  if(e.data.type==='download')download(e.data.bytes,(e.data.name||'Document')+'.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  if(e.data.type==='error')notify(e.data.message||'Could not edit this document.');
});
$('wordNav').onclick=()=>openWord();$('blankWord').onclick=()=>modal('Start a new Word document?',[['Keep editing',()=>{}],['Start blank document',()=>openWord(null,'Untitled document')]]);

openWord();

