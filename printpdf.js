// 手機／平板「列印」：iPhone Safari 常常叫不出列印視窗，所以改成做成 PDF，
// 做好後選 JPG／Word／PDF／列印。電腦照舊用 window.print()。
(function(){
function ld(u){return new Promise(function(r,j){var s=document.createElement("script");s.src=u;s.onload=r;s.onerror=j;document.head.appendChild(s)})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
window.isTouchPrint=function(){try{return matchMedia("(pointer:coarse)").matches}catch(e){return false}};
// 做好後的選單：🖼️ JPG／📝 Word／📄 PDF／🖨️ 列印（檔案先全部做好，按下去馬上分享，iPhone 才不會擋）
function b64(d){var x=atob(d.split(",")[1]),u=new Uint8Array(x.length);for(var i=0;i<x.length;i++)u[i]=x.charCodeAt(i);return u}
function mkDocx(pg,L){var z=new JSZip(),E=36000,W=(L?297:210)*E,H=(L?210:297)*E,rel="",body="";
 pg.forEach(function(q,i){var n=i+1;z.file("word/media/p"+n+".jpg",b64(q.d));rel+='<Relationship Id="r'+n+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/p'+n+'.jpg"/>';
  var cx=Math.round(q.w*E),cy=Math.round(q.h*E);
  body+='<w:p><w:pPr>'+(i?'<w:pageBreakBefore/>':'')+'<w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr><w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="'+n+'" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>'+Math.round(q.x*E)+'</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>'+Math.round(q.y*E)+'</wp:posOffset></wp:positionV><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="'+n+'" name="p'+n+'"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="'+n+'" name="p'+n+'.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="r'+n+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r></w:p>'});
 z.file("[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 z.file("_rels/.rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 z.file("word/_rels/document.xml.rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rel+'</Relationships>');
 z.file("word/document.xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>'+body+'<w:sectPr><w:pgSz w:w="'+Math.round(W/635)+'" w:h="'+Math.round(H/635)+'"'+(L?' w:orient="landscape"':'')+'/><w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>');
 return z.generateAsync({type:"blob",mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})}
function ready(bl,name,f,pg,L){var old=document.getElementById("pdfok");if(old)old.remove();var base=name.replace(/\.pdf$/i,""),u=URL.createObjectURL(bl),d=document.createElement("div");d.id="pdfok";
 var J=(pg||[]).map(function(q,i){return new File([b64(q.d)],base+(pg.length>1?"-"+(i+1):"")+".jpg",{type:"image/jpeg"})}),Wd=null;
 if(window.JSZip&&pg&&pg.length)mkDocx(pg,L).then(function(b){Wd=new File([b],base+".docx",{type:b.type})}).catch(function(e){console.error(e)});
 d.style.cssText="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99999;background:#fff;border:3px solid #4d4a47;border-radius:20px;padding:16px;width:min(340px,92vw);max-height:94vh;overflow:auto;text-align:center;font:16px/1.5 sans-serif;color:#4d4a47;box-shadow:0 8px 30px rgba(0,0,0,.3)";
 var bs="border:0;border-radius:16px;padding:14px 4px;font:inherit;font-size:17px;font-weight:700;cursor:pointer;color:#4d4a47;display:flex;flex-direction:column;align-items:center;gap:2px";
 var th=(pg||[]).map(function(q,i){return'<img data-pv="'+i+'" src="'+q.d+'" style="height:150px;flex:none;border:1px solid #ddd;border-radius:6px;box-shadow:0 2px 6px rgba(0,0,0,.15);cursor:zoom-in;background:#fff">'}).join("");
 d.innerHTML='<b>✅ 做好了</b><div style="font-size:12px;color:#8c857d">'+esc(base)+(pg&&pg.length>1?'・共 '+pg.length+' 頁':'')+'</div>'+(th?'<div style="display:flex;gap:8px;overflow-x:auto;padding:10px 2px 4px;justify-content:'+(pg.length>2?'flex-start':'center')+'">'+th+'</div><button data-k="pv" style="border:0;background:#f4f1ea;border-radius:99px;padding:7px 16px;font:inherit;font-size:15px;color:#4d4a47;cursor:pointer;margin-top:4px">🔍 放大預覽</button>':'')+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">'+
  '<button data-k="jpg" style="'+bs+';background:#e4ebe0"><span style="font-size:28px">🖼️</span>JPG</button><button data-k="doc" style="'+bs+';background:#e3ecf7"><span style="font-size:28px">📝</span>Word</button>'+
  '<button data-k="pdf" style="'+bs+';background:#f3e6c2"><span style="font-size:28px">📄</span>PDF</button><button data-k="prt" style="'+bs+';background:#c98a2b;color:#fff"><span style="font-size:28px">🖨️</span>列印</button></div>'+
  '<div id="pkm" style="font-size:13px;color:#8c857d;min-height:20px;margin-top:8px"></div><button data-k="x" style="border:0;background:none;font:inherit;color:#8c857d;padding:4px 20px;cursor:pointer">關閉</button>';
 document.body.appendChild(d);var msg=function(t){d.querySelector("#pkm").textContent=t};
 function dl(file){var a=document.createElement("a"),x=URL.createObjectURL(file);a.href=x;a.download=file.name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(x)},2000)}
 function give(fs){if(navigator.canShare&&navigator.canShare({files:fs})){navigator.share({files:fs}).catch(function(){});return true}fs.forEach(dl);return false}
// 全螢幕預覽：上下滑看每一頁，兩指可放大
 function pv(i){var v=document.createElement("div");v.style.cssText="position:fixed;inset:0;z-index:100000;background:rgba(40,38,35,.96);overflow:auto;-webkit-overflow-scrolling:touch;padding:56px 10px 30px;text-align:center";
  v.innerHTML='<button style="position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:10px;z-index:1;border:0;border-radius:99px;background:#fff;color:#4d4a47;font:700 16px sans-serif;padding:9px 18px;cursor:pointer">✕ 關閉預覽</button>'+pg.map(function(q,k){return'<div style="color:#ddd;font:13px sans-serif;margin:6px 0 4px">第 '+(k+1)+' / '+pg.length+' 頁</div><img src="'+q.d+'" style="width:100%;max-width:800px;background:#fff;box-shadow:0 4px 16px rgba(0,0,0,.4)">'}).join("");
  document.body.appendChild(v);v.querySelector("button").onclick=function(){v.remove()};var im=v.querySelectorAll("img")[i];if(im&&i)setTimeout(function(){im.scrollIntoView()},50)}
 d.querySelectorAll("img[data-pv]").forEach(function(im){im.onclick=function(){pv(+im.dataset.pv)}});
 d.querySelectorAll("button[data-k]").forEach(function(b){b.onclick=function(){var k=b.dataset.k;
  if(k==="pv"){pv(0);return}
  if(k==="x"){d.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000);return}
  if(k==="jpg"){if(!J.length)return msg("沒有圖片");msg(give(J)?"選「儲存"+(J.length>1?" "+J.length+" 張":"")+"影像」存到照片":"已下載 JPG");return}
  if(k==="doc"){if(!Wd)return msg("Word 還在製作，請再按一次");msg(give([Wd])?"選「儲存到檔案」或用 Word 打開":"已下載 Word");return}
  if(k==="pdf"){msg(give([f])?"選「儲存到檔案」":"已下載 PDF");return}
  if(k==="prt"){if(navigator.canShare&&navigator.canShare({files:[f]})){msg("往下滑，按「列印」");navigator.share({files:[f]}).catch(function(){})}else{window.open(u,"_blank");msg("在 PDF 畫面按列印")}}}})}
// o: el 要印的區塊（需有 id）、name 檔名、margin 頁邊（mm）、width 區塊寬度、cuts 每頁開頭的元素、rows 可以換頁的位置（例如 tr）、scale、prep(d) 複本額外調整、land 橫式
window.mkPdf=async function(o){
 if(!window.html2canvas)await ld("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
 if(!window.jspdf)await ld("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
 try{if(!window.JSZip)await ld("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js")}catch(e){}
 var m=o.margin||0,info={},fx=document.createElement("style");
 fx.textContent="body>iframe.html2canvas-container:not(#x){display:block!important}";document.head.appendChild(fx);
 try{
 var cv=await html2canvas(o.el,{scale:o.scale||2,backgroundColor:"#fff",windowWidth:o.ww||1200,scrollX:0,scrollY:0,foreignObjectRendering:!!o.fo,onclone:function(d){
  // 在複本裡套用列印樣式（畫面不會閃）
  d.querySelectorAll("style").forEach(function(s){s.textContent=s.textContent.replace(/@media\s+print\s*\{/g,"@media print,screen{")});
  d.querySelectorAll("input").forEach(function(x){if(x.type==="checkbox"||x.type==="radio"){if(x.checked)x.setAttribute("checked","");else x.removeAttribute("checked")}else x.setAttribute("value",x.value)});
  d.querySelectorAll("textarea").forEach(function(x){x.textContent=x.value});
  var root=d.getElementById(o.el.id);if(!root)return;if(o.width)root.style.width=o.width;if(o.css){var xs=d.createElement("style");xs.textContent=o.css;d.head.appendChild(xs)}if(o.prep)o.prep(d,root);
  var R=root.getBoundingClientRect();info.W=R.width;info.H=root.scrollHeight||R.height;
  info.st=o.cuts?[].map.call(root.querySelectorAll(o.cuts),function(e){return e.getBoundingClientRect().top-R.top}):[];
  info.rw=o.rows?[].map.call(root.querySelectorAll(o.rows),function(e){return e.getBoundingClientRect().bottom-R.top}):[];
  info.im=[].map.call(root.querySelectorAll("img"),function(im){var r=im.getBoundingClientRect();return r.width?[im.currentSrc||im.src,r.left-R.left,r.top-R.top,r.width,r.height]:null}).filter(Boolean)}});
 }finally{fx.remove()}
 var W=info.W||cv.width/(o.scale||2),k=cv.width/W;
 // Safari 在 foreignObject 模式會漏畫圖片，補畫上去
 try{var cx=cv.getContext("2d");cx.setTransform(1,0,0,1,0,0);for(var q=0;q<(info.im||[]).length;q++){var it=info.im[q],ig=await new Promise(function(r){var i=new Image();i.onload=function(){r(i)};i.onerror=function(){r(null)};i.src=it[0]});if(ig)cx.drawImage(ig,it[1]*k,it[2]*k,it[3]*k,it[4]*k)}}catch(x){}
 var L=!!o.land,cw=(L?297:210)-2*m,ch=(L?210:297)-2*m,PH=W*ch/cw,H=cv.height/k,st=(info.st&&info.st.length?info.st:[0]).slice().sort(function(a,b){return a-b}),rw=(info.rw||[]).slice().sort(function(a,b){return a-b}),S=[];
 if(st[0]>2)st.unshift(0);
 st.forEach(function(y,i){var end=i+1<st.length?st[i+1]:H;while(end-y>PH+1){var cut=0;rw.forEach(function(r){if(r>y+20&&r<=y+PH)cut=r});if(!cut)cut=y+PH;S.push([y,cut]);y=cut}if(end-y>2)S.push([y,end])});
 var P=new jspdf.jsPDF(L?"l":"p","mm","a4"),PG=[];
 S.forEach(function(s,i){var h=Math.min(Math.round((s[1]-s[0])*k),cv.height-Math.round(s[0]*k));if(h<1)return;var c=document.createElement("canvas");c.width=cv.width;c.height=h;var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,h);g.drawImage(cv,0,Math.round(s[0]*k),cv.width,h,0,0,cv.width,h);
  var du=c.toDataURL("image/jpeg",.9),hh=Math.min(ch,h/k*cw/W);if(i)P.addPage();P.addImage(du,"JPEG",m,m,cw,hh);PG.push({d:du,x:m,y:m,w:cw,h:hh})});
 var bl=P.output("blob"),f=new File([bl],o.name,{type:"application/pdf"});ready(bl,o.name,f,PG,L);return S.length};
})();
