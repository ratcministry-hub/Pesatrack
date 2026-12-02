export type ParsedSms={amount:number;merchant:string;direction:'in'|'out';occurred_at:string;source:'mpesa'|'bank';description:string;dedupe_hash:string};
export function parseKenyanTransactionSms(text:string,now=new Date()):ParsedSms|null{
 if(typeof text!=='string'||text.length>5000)return null;
 const clean=text.replace(/[\u200B-\u200D\uFEFF]/g,' ').replace(/\s+/g,' ').trim();
 if(/\b(?:OTP|one[- ]time password|PIN|passcode)\b/i.test(clean))return null;
 const amountMatch=clean.match(/(?:Ksh|KES)\s*([\d,]+(?:\.\d{1,2})?)/i);
 if(!amountMatch)return null;
 const amount=Number(amountMatch[1].replace(/,/g,''));if(!Number.isFinite(amount)||amount<=0)return null;
 const incoming=/\b(?:received|credited|deposit(?:ed)?)\b/i.test(clean);
 const direction:'in'|'out'=incoming?'in':'out';
 const marker=direction==='in'?/(?:received from|credited by|deposit(?:ed)? from|from)\s+(.+?)(?=\s+(?:on\s+)?\d{1,2}[\/\-]|\s+on\s+|\s+at\s+|\.\s|$)/i:/(?:paid to|sent to|withdrawn from|bought airtime for|paybill(?: payment)? to|till payment to|purchase at|debited at|debit(?:ed)? from|at)\s+(.+?)(?=\s+(?:on\s+)?\d{1,2}[\/\-]|\s+on\s+|\s+at\s+|\.\s|$)/i;
 const merchant=(clean.match(marker)?.[1]||'').replace(/\s+(?:0?\d{9,12}|254\d{9})\b.*$/,'').trim().slice(0,120);
 if(!merchant)return null;
 const ref=clean.match(/\b([A-Z0-9]{8,12})\s+Confirmed\b/i)?.[1]||'';
 const dateMatch=clean.match(/\bon\s+(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})(?:\s+at\s+(\d{1,2}):(\d{2})\s*(AM|PM)?)?/i);
 let occurred=now.toISOString();
 if(dateMatch){const day=Number(dateMatch[1]),month=Number(dateMatch[2]),yearRaw=Number(dateMatch[3]),year=yearRaw<100?2000+yearRaw:yearRaw;let hour=Number(dateMatch[4]||0);const minute=Number(dateMatch[5]||0),ampm=(dateMatch[6]||'').toUpperCase();if(ampm==='PM'&&hour<12)hour+=12;if(ampm==='AM'&&hour===12)hour=0;if(day>=1&&day<=31&&month>=1&&month<=12&&hour<=23&&minute<=59){const local=new Date(Date.UTC(year,month-1,day,hour-3,minute));if(!Number.isNaN(local.getTime()))occurred=local.toISOString();}}
 const source=/M-?PESA|MPESA|\bConfirmed\b/i.test(clean)?'mpesa':'bank';
 const basis=[amount.toFixed(2),merchant.toLowerCase(),direction,ref||clean.toLowerCase()].join('|');
 let h1=0x811c9dc5,h2=0x45d9f3b;
 for(let i=0;i<basis.length;i++){const c=basis.charCodeAt(i);h1=Math.imul(h1^c,0x01000193);h2=Math.imul(h2^c,0x5bd1e995);}
 const dedupe_hash='sms-'+(h1>>>0).toString(16).padStart(8,'0')+(h2>>>0).toString(16).padStart(8,'0');
 return {amount,merchant,direction,occurred_at:occurred,source,description:clean.slice(0,300),dedupe_hash};
}
