let nativeEngine, targetGeneration=0, selectedRun;
function getNativeEngine(){
  if(!nativeEngine)nativeEngine=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='vendor/pdfium.js';
    script.onerror=()=>reject(Error('Could not load the PDF editor.'));
    script.onload=async()=>{try{const engine=await window.loadTextEngine();engine.PDFiumExt_Init();resolve(engine)}catch(error){reject(error)}};
    document.head.append(script);
  }).catch(error=>{nativeEngine=null;throw error});
  return nativeEngine;
}
function withPage(engine,bytes,number,action){
  const heap=engine.pdfium,alloc=heap.wasmExports.malloc,free=heap.wasmExports.free;
  const input=alloc(bytes.byteLength);let doc=0,page=0;
  try{
    heap.HEAPU8.set(new Uint8Array(bytes),input);
    doc=engine.FPDF_LoadMemDocument(input,bytes.byteLength,'');
    if(!doc)throw Error('This PDF could not be opened for text editing.');
    page=engine.FPDF_LoadPage(doc,number-1);if(!page)throw Error('Could not open this page.');
    return action({engine,heap,alloc,free,doc,page});
  }finally{if(page)engine.FPDF_ClosePage(page);if(doc)engine.FPDF_CloseDocument(doc);free(input)}
}
function getRuns(context){
  const {engine,heap,alloc,free,page}=context, text=engine.FPDFText_LoadPage(page),box=alloc(16),runs=[];
  try{
    for(let index=0;index<engine.FPDFPage_CountObjects(page);index++){
      const obj=engine.FPDFPage_GetObject(page,index);
      if(engine.FPDFPageObj_GetType(obj)!==1||!engine.FPDFPageObj_GetBounds(obj,box,box+4,box+8,box+12))continue;
      const length=engine.FPDFTextObj_GetText(obj,text,0,0);if(length<=2)continue;
      const ptr=alloc(length);
      try{engine.FPDFTextObj_GetText(obj,text,ptr,length);
        const value=heap.UTF16ToString(ptr);if(value.trim())runs.push({index,value,box:[0,4,8,12].map(n=>heap.getValue(box+n,'float'))});
      }finally{free(ptr)}
    }
    return runs;
  }finally{free(box);engine.FPDFText_ClosePage(text)}
}
function saveNative({engine,doc,heap,alloc,free}){
  const writer=engine.PDFiumExt_OpenFileWriter();let ptr=0;
  try{engine.PDFiumExt_SaveAsCopy(doc,writer);
    const size=engine.PDFiumExt_GetFileWriterSize(writer);if(!size)throw Error('The PDF could not be saved.');
    ptr=alloc(size);engine.PDFiumExt_GetFileWriterData(writer,ptr,size);return heap.HEAPU8.slice(ptr,ptr+size).buffer;
  }finally{if(ptr)free(ptr);engine.PDFiumExt_CloseFileWriter(writer)}
}
async function updateTargets(){
  const id=++targetGeneration,layer=$('textTargets');layer.replaceChildren();layer.hidden=true;
  if($('mode').value!=='edit'||!basePage||!sourcePDF)return;
  try{
    const number=pages[pageIndex].number,bytes=sourceBytes;
    const [engine,page]=await Promise.all([getNativeEngine(),sourcePDF.getPage(number)]);
    if(id!==targetGeneration)return;
    const vp=page.getViewport({scale:1}),runs=withPage(engine,bytes,number,getRuns);
    for(const run of runs){
      const [a,b,c,d]=vp.convertToViewportRectangle(run.box),btn=document.createElement('button');
      btn.className='textTarget';btn.title=run.value;btn.setAttribute('aria-label','Edit '+run.value);
      Object.assign(btn.style,{left:100*Math.min(a,c)/vp.width+'%',top:100*Math.min(b,d)/vp.height+'%',width:100*Math.abs(c-a)/vp.width+'%',height:100*Math.abs(d-b)/vp.height+'%'});
      btn.onclick=()=>{selectedRun={run,number,bytes};$('replacement').value=run.value;$('editError').textContent='';$('textDialog').showModal();$('replacement').select()};layer.append(btn);
    }
    layer.hidden=false;$('hint').textContent=runs.length?'Click existing text to edit it in its original font.':'This page has no editable text objects. You can still add text or annotations.';
  }catch{$('hint').textContent='Text editing is unavailable for this page. Other PDF tools are available.'}
}
$('cancelText').onclick=()=>$('textDialog').close();
$('replaceForm').onsubmit=async e=>{
  e.preventDefault();const value=$('replacement').value,{run,number,bytes}=selectedRun;
  if(value===run.value){$('textDialog').close();return}
  $('applyText').disabled=true;
  try{
    const engine=await getNativeEngine();
    const changed=withPage(engine,bytes,number,context=>{
      const {page,alloc,free,heap}=context,obj=engine.FPDFPage_GetObject(page,run.index);
      const length=(value.length+1)*2,ptr=alloc(length);
      try{heap.stringToUTF16(value,ptr,length);if(!engine.FPDFText_SetText(obj,ptr)||!engine.FPDFPage_GenerateContent(page))throw Error('This text object cannot be changed.');return saveNative(context)}
      finally{free(ptr)}
    });
    const runs=withPage(engine,changed,number,getRuns);
    if(value.trim()&&!runs.some(r=>r.index===run.index&&r.value===value))throw Error('The original font cannot encode this replacement. Try different characters.');
    const updated=await pdfjsLib.getDocument({data:new Uint8Array(changed.slice(0)),isEvalSupported:false}).promise;
    const previous=sourcePDF;sourcePDF=updated;sourceBytes=changed;await showPage();await previous.destroy();$('textDialog').close();notify('Text updated. Choose Download to save your PDF.');
  }catch(err){$('editError').textContent=err.message||'Could not apply this edit.'}
  finally{$('applyText').disabled=false}
};
