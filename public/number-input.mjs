function compactNumber(value) {
 let digits='', decimal='', hasDecimal=false;
 for(const char of String(value??'').replace(/[\\s\\u00a0\\u202f]/g,'')){
  if(/[0-9]/.test(char))digits+=char;
  else if((char==='.'||char===',')&&!hasDecimal){decimal=char;hasDecimal=true;}
 }
 return {digits,decimal,hasDecimal};
}
function tokenCount(value) {
 const {digits,decimal,hasDecimal}=compactNumber(value);
 return digits.length+(hasDecimal?1:0);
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
 const {digits,decimal,hasDecimal}=compactNumber(raw);
 const grouped=digits.replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ')+(hasDecimal?decimal:'');
 return {value:grouped,selectionStart:positionForTokens(grouped,startTokens),selectionEnd:positionForTokens(grouped,endTokens)};
}
