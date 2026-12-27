// The image, preview stream and OCR results stay in the browser.
function scannerMarkup(){
 return `<p>Fill the frame with the English nutrition panel. Keep the per 100 g or 100 ml column first and avoid glare.</p>
 <div id="sources">
 <button class="primary" id="startLive">${icon('camera')}Use camera</button>
 <div class="photoChoices"><button id="takeNative">Take a photo</button><button id="chooseImage">Choose photo</button></div>
 <input hidden type="file" accept="image/*" capture="environment" id="native">
 <input hidden type="file" accept="image/*" id="library">
 <label class="priceMode"><input id="priceOnly" type="checkbox"> Scan a separate price tag</label></div>
 <div id="liveBox" hidden><video playsinline muted autoplay id="preview"></video>
 <div class="photoChoices"><button id="cancelLive">Cancel</button><button class="primary" disabled id="snap">Capture</button></div></div>
 <p id="status" role="status">Photos are read on this device.</p>
 <div id="images"></div><details><summary>Recognised text</summary><pre style="white-space:pre-wrap" id="raw"></pre></details>
 <p>Check the figures against the pack. Add the price and pack size if missing.</p>`
}
function setupScan(){
 const status=$('status'),box=$('liveBox'),video=$('preview'),sources=$('sources'),snap=$('snap')
 let stream,attempt=0
 const stop=()=>{
  attempt++
  stream?.getTracks().forEach(t=>t.stop())
  stream=null;video.srcObject=null;box.hidden=true;sources.hidden=false;snap.disabled=true
 }
 const hide=()=>{if(!box.hidden){stop();status.textContent='Camera stopped. Tap Use camera to restart.'}}
 const background=()=>{if(document.hidden)hide()}
 window.addEventListener('pagehide',hide)
 document.addEventListener('visibilitychange',background)
 dlg.addEventListener('close',()=>{
  stop()
  window.removeEventListener('pagehide',hide)
  document.removeEventListener('visibilitychange',background)
  if(status===$('status'))$('body').replaceChildren()
 },{once:true})
 $('cancelLive').onclick=()=>{stop();status.textContent='Camera stopped.'}
 $('takeNative').onclick=()=>$('native').click()
 $('chooseImage').onclick=()=>$('library').click()
 for(const id of ['native','library'])$(id).onchange=e=>{
  const file=e.target.files[0];e.target.value=''
  if(file)readPhoto(file,$('priceOnly').checked)
 }
 if(!navigator.mediaDevices?.getUserMedia){
  $('startLive').hidden=true
  $('takeNative').className='primary'
 }
 $('startLive').onclick=async()=>{
  const seq=++attempt
  sources.hidden=true;box.hidden=false
  status.textContent='Allow camera access to see the preview.'
  try{
   const cam=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}}})
   if(seq!==attempt||!dlg.open||document.hidden){cam.getTracks().forEach(t=>t.stop());return}
   stream=cam;video.srcObject=cam
   await video.play()
   if(seq!==attempt)return
   snap.disabled=false;status.textContent=$('priceOnly').checked?'Frame the price tag.':'Frame the nutrition label, then tap Capture.'
  }catch{
   if(seq!==attempt)return
   stop();status.textContent='Camera unavailable. Check your browser permissions, take a photo or choose one from your phone.'
  }
 }
 snap.onclick=()=>{
  if(!video.videoWidth)return
  const c=document.createElement('canvas')
  c.width=video.videoWidth;c.height=video.videoHeight
  c.getContext('2d').drawImage(video,0,0)
  const price=$('priceOnly').checked
  stop();readPhoto(c,price)
 }
}
async function readPhoto(file,price){
 const status=$('status'),apply=$('apply'),sources=$('sources')
 if(!status||apply.disabled)return
 let worker,url,timeout
 apply.disabled=true;apply.textContent='Reading photo…';sources.hidden=true
 status.textContent='Reading on this device…'
 try{
  let img=file
  if(!(file instanceof HTMLCanvasElement)){
   img=new Image();url=URL.createObjectURL(file);img.src=url;await img.decode()
  }
  if(status!==$('status'))return
  const c=document.createElement('canvas'),scale=Math.min(2,2200/Math.max(img.width,img.height))
  c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale)
  c.getContext('2d').drawImage(img,0,0,c.width,c.height)
  const thumb=new Image();thumb.src=c.toDataURL('image/jpeg',.77);thumb.alt=price?'Price tag':'Nutrition label'
  thumb.id=price?'tagThumb':'labelThumb';$(thumb.id)?.remove();$('images').append(thumb)
  const path=new URL('.',location.href).href
  const recognise=async()=>{
   worker=await Tesseract.createWorker('eng',1,{workerPath:path+'worker.min.js',corePath:path+'tesseract-core-lstm.wasm.js',langPath:path.slice(0,-1),workerBlobURL:false,logger:m=>{if(m.status==='recognizing text')apply.textContent=status.textContent='Reading… '+Math.round(m.progress*100)+'%'}})
   if(!apply.disabled||status!==$('status')){worker.terminate();return ''}
   await worker.setParameters({tessedit_pageseg_mode:'6'})
   return (await worker.recognize(c)).data.text
  }
  const text=await Promise.race([recognise(),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Recognition timed out')),75000)})])
  if(status!==$('status'))return
  const previous=rows.map((_,i)=>$('v'+i).value)
  if(!price)rows.forEach((_,i)=>$('v'+i).value='')
  $('raw').textContent+=text+'\n'
  const found=parse(text,price)
  const count=rows.filter((_,i)=>$('v'+i).value!=='').length
  if(!price&&!count)previous.forEach((value,i)=>$('v'+i).value=value)
  status.textContent=price?(found?'Check the price below.':'No price detected. Try again or type it below.'):count?'Read '+count+' of 8 nutrition fields. Check each value below.':'No nutrients recognised. Try a closer photo or enter the values below.'
  $('priceOnly').checked=false
 }catch{status.textContent='Could not read this image. Try another clear photo or enter the values below.'}
 finally{clearTimeout(timeout);if(url)URL.revokeObjectURL(url);worker?.terminate();apply.disabled=false;apply.textContent='Calculate';sources.hidden=false}
}
