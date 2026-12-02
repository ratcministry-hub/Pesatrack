import test from 'node:test';
import assert from 'node:assert/strict';
import {sameOriginRequest} from '../src/lib/security';
test('allows same-origin browser mutations',()=>{const req=new Request('https://pesatrack.example/api/transactions',{method:'POST',headers:{origin:'https://pesatrack.example','sec-fetch-site':'same-origin'}});assert.equal(sameOriginRequest(req),true);});
test('blocks cross-origin form submissions',()=>{const req=new Request('https://pesatrack.example/api/transactions',{method:'POST',headers:{origin:'https://evil.example','sec-fetch-site':'cross-site'}});assert.equal(sameOriginRequest(req),false);});
test('blocks cross-site fetch metadata even without Origin',()=>{const req=new Request('https://pesatrack.example/api/transactions',{method:'POST',headers:{'sec-fetch-site':'cross-site'}});assert.equal(sameOriginRequest(req),false);});
