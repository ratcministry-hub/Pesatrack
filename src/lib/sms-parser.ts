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
 const occurred=now.toISOString(),source=/M-?PESA|MPESA|\bConfirmed\b/i.test(clean)?'mpesa':'bank';
 const basis=[amount.toFixed(2),merchant.toLowerCase(),direction,ref||clean.toLowerCase()].join('|');
 let h1=0x811c9dc5,h2=0x45d9f3b;
 for(let i=0;i<basis.length;i++){const c=basis.charCodeAt(i);h1=Math.imul(h1^c,0x01000193);h2=Math.imul(h2^c,0x5bd1e995);}
 const dedupe_hash='sms-'+(h1>>>0).toString(16).padStart(8,'0')+(h2>>>0).toString(16).padStart(8,'0');
 return {amount,merchant,direction,occurred_at:occurred,source,description:clean.slice(0,300),dedupe_hash};
}
