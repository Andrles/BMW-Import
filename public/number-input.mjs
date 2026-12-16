function compactNumber(value) {
 let integer='',fraction='',decimal='',hasDecimal=false;
 for(const char of String(value??'').replace(/[\s\u00a0\u202f]/g,'')){
  if(/[0-9]/.test(char)){if(hasDecimal)fraction+=char;else integer+=char;}
  else if((char==='.'||char===',')&&!hasDecimal){decimal=char;hasDecimal=true;}
 }
 return {integer,fraction,decimal,hasDecimal};
}
function tokenCount(value) {
 const {integer,fraction,hasDecimal}=compactNumber(value);
 return integer.length+fraction.length+(hasDecimal?1:0);
}
function positionForTokens(value,count) {
 if(count<=0)return 0;
 let seen=0;
 for(let i=0;i<value.length;i++){
  if(/[0-9.,]/.test(value[i])){
   seen++;
   if(seen===count)return i+1;
  }
 }
 return value.length;
}
export function groupNumberInput(value,selectionStart=String(value??'').length,selectionEnd=selectionStart) {
 const raw=String(value??'');
 const startTokens=tokenCount(raw.slice(0,selectionStart));
 const endTokens=tokenCount(raw.slice(0,selectionEnd));
 const {integer,fraction,decimal,hasDecimal}=compactNumber(raw);
 const grouped=integer.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(hasDecimal?decimal+fraction:'');
 return {value:grouped,selectionStart:positionForTokens(grouped,startTokens),selectionEnd:positionForTokens(grouped,endTokens)};
}

export function groupMoneyInput(value,start=String(value??'').length,end=start){
 const raw=String(value??'');
 if(!/^[\d\s.,]*$/.test(raw)||((raw.match(/[.,]/g)||[]).length>1))return {value:raw,selectionStart:start,selectionEnd:end};
 return groupNumberInput(raw.replace('.',','),start,end);
}
