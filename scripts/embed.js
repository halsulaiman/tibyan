// Use complete, redistributable static Cairo fonts, including their Arabic shaping tables.
async function embedCairo(zip){
 const pp='ppt/presentation.xml',pr='ppt/_rels/presentation.xml.rels',ct='[Content_Types].xml';
 let xml=await zip.file(pp).async('string'),rels=await zip.file(pr).async('string'),types=await zip.file(ct).async('string');
 let family='<p:embeddedFontLst><p:embeddedFont><p:font typeface="Cairo" pitchFamily="34" charset="0"/>';
 for(const kind of ['regular','bold']){
  const rid='rIdCairo'+kind,sub='fonts/Cairo-'+kind+'.fntdata';
  zip.file('ppt/'+sub,cairoEot[kind],{base64:true});
  rels=rels.replace('</Relationships>','<Relationship Id="'+rid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="'+sub+'"/></Relationships>');
  family+='<p:'+kind+' r:id="'+rid+'"/>'
 }
 family+='</p:embeddedFont></p:embeddedFontLst>';
 types=types.replace('</Types>','<Default Extension="fntdata" ContentType="application/x-fontdata"/></Types>');
 xml=xml.replace(/ saveSubsetFonts="[^"]*"/g,'').replace('<p:presentation ','<p:presentation embedTrueTypeFonts="1" saveSubsetFonts="0" ').replace(/<p:defaultTextStyle\b|<p:extLst\b|<\/p:presentation>/,s=>family+s);
 zip.file(pp,xml);zip.file(ct,types);zip.file(pr,rels);
 for(const k of Object.keys(zip.files).filter(n=>/^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(n))){
  let text=await zip.file(k).async('string');
  text=text.replace(/<a:p>(?:(?!<\/a:p>)[\s\S])*?<\/a:p>/g,p=>{
   const value=p.match(/<a:t>([\s\S]*?)<\/a:t>/)?.[1];if(!value||!isAR(value))return p;
   return value.split(/\r?\n/).map(line=>{const ar=isAR(line),font=ar?'Cairo':'Arial';
    return '<a:p><a:pPr algn="'+(ar?'r':'l')+'" rtl="'+Number(ar)+'"/><a:r><a:rPr lang="'+(ar?'ar-SA':'en-US')+'" sz="1200"><a:latin typeface="'+font+'"/><a:cs typeface="Cairo"/></a:rPr><a:t>'+line+'</a:t></a:r></a:p>'}).join('')
  });zip.file(k,text)
 }
}
