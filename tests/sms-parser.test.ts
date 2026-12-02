import test from 'node:test';
import assert from 'node:assert/strict';
import {parseKenyanTransactionSms} from '../src/lib/sms-parser';
test('parses outgoing M-Pesa merchant payment',()=>{const x=parseKenyanTransactionSms('QK12ABC34 Confirmed. Ksh1,234.00 paid to NAIVAS SUPERMARKET on 2/12/26 at 9:30 AM. New M-PESA balance is Ksh2,000.00.',new Date('2026-12-02T06:00:00Z'));assert.equal(x?.amount,1234);assert.equal(x?.merchant,'NAIVAS SUPERMARKET');assert.equal(x?.direction,'out');assert.equal(x?.source,'mpesa');});
test('parses incoming transfer',()=>{const x=parseKenyanTransactionSms('QK12ABC34 Confirmed. You have received Ksh 500.00 from JANE DOE 0712345678 on 2/12/26 at 10:00 AM.');assert.equal(x?.direction,'in');assert.equal(x?.amount,500);});
test('parses a bank debit alert',()=>{const x=parseKenyanTransactionSms('Your account has been debited with KES 2,500.00 at NAIVAS SUPERMARKET on 02/12/2026.');assert.equal(x?.direction,'out');assert.equal(x?.merchant,'NAIVAS SUPERMARKET');assert.equal(x?.source,'bank');});
test('rejects OTP, PIN and non-transaction messages',()=>{assert.equal(parseKenyanTransactionSms('Your M-PESA one time password is 123456'),null);assert.equal(parseKenyanTransactionSms('Your PIN is 1234'),null);});
test('rejects non-positive and oversized input',()=>{assert.equal(parseKenyanTransactionSms('Ksh 0 paid to SHOP'),null);assert.equal(parseKenyanTransactionSms('x'.repeat(5001)),null);});
test('creates a bounded stable dedupe key',()=>{const a=parseKenyanTransactionSms('QK12ABC34 Confirmed. Ksh500 paid to SHOP on 2/12/26.');const b=parseKenyanTransactionSms('QK12ABC34 Confirmed. Ksh500 paid to SHOP on 2/12/26.');assert.equal(a?.dedupe_hash,b?.dedupe_hash);assert.ok((a?.dedupe_hash.length||999)<=128);});
