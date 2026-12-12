import { assertEquals, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { buildQuoteEmail, deliverOnce, QUOTE_WARNING, type DeliveryStatus, type DeliveryStore } from './quote.ts';
const request={id:'request-1',user_id:'member',request_type:'Partial piece',description:'<script>alert("x")</script> & detail',hair_length:'14 inches',base_details:'8x10',color:'1B',curl_or_wave:'wave',needed_by:'2026-12-20',contact_name:"O'Neil",contact_email:'test@example.com',contact_phone:'555'};
Deno.test('all specifications and both account and submitted contacts are escaped',()=>{
 const html=buildQuoteEmail(request,{name:'Member',email:'account@example.com',phone:'777'});
 for(const value of ['request-1','Partial piece','14 inches','8x10','1B','wave','2026-12-20','O&#39;Neil','test@example.com','555','account@example.com','777']) assertStringIncludes(html,value);
 assertEquals(html.includes('<script>'),false); assertStringIncludes(html,'&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; detail');
});
Deno.test('quote disclaimer is exact and is not a production order',()=>{assertStringIncludes(buildQuoteEmail(request,{name:'M',email:'e',phone:'p'}),'QUOTE REQUEST ONLY — DO NOT PRODUCE OR SHIP. Barber Launch will review and approve the quote first.');assertEquals(QUOTE_WARNING,'QUOTE REQUEST ONLY — DO NOT PRODUCE OR SHIP. Barber Launch will review and approve the quote first.');});
function store(initial: DeliveryStatus='pending') {
 let state=initial; let sends=0;
 const db:DeliveryStore={claim:async()=>{if(state==='pending'||state==='failed'){state='sending';return 'claimed';}return state;},finish:async(status)=>{state=status;}};
 return {db,get state(){return state},get sends(){return sends},send:async()=>{sends++;return {ok:true as const,messageId:'mock-id'}}};
}
Deno.test('sent delivery cannot replay',async()=>{const s=store();assertEquals(await deliverOnce(s.db,s.send),'sent');assertEquals(await deliverOnce(s.db,s.send),'sent');assertEquals(s.sends,1);});
Deno.test('concurrent delivery sends once',async()=>{const s=store();await Promise.all([deliverOnce(s.db,s.send),deliverOnce(s.db,s.send)]);assertEquals(s.sends,1);});
Deno.test('known no-send failure can retry',async()=>{const s=store();assertEquals(await deliverOnce(s.db,async()=>({ok:false,safeRetry:true})),'failed');assertEquals(await deliverOnce(s.db,s.send),'sent');assertEquals(s.sends,1);});
Deno.test('ambiguous failure is not retried',async()=>{const s=store();assertEquals(await deliverOnce(s.db,async()=>({ok:false,safeRetry:false})),'uncertain');await deliverOnce(s.db,s.send);assertEquals(s.sends,0);});
Deno.test('timeout is not retried',async()=>{const s=store();assertEquals(await deliverOnce(s.db,async()=>{throw new Error('timeout')}),'uncertain');await deliverOnce(s.db,s.send);assertEquals(s.sends,0);});
Deno.test('stale sending cannot be automatically reclaimed',async()=>{const s=store('sending');assertEquals(await deliverOnce(s.db,s.send),'sending');assertEquals(s.sends,0);});
Deno.test('accepted send with database outage remains reserved',async()=>{const s=store();const db={...s.db,finish:async()=>{throw new Error('database unavailable')}};try{await deliverOnce(db,s.send)}catch{}await deliverOnce(s.db,s.send);assertEquals(s.sends,1);assertEquals(s.state,'sending');});
Deno.test('supplier failure does not suppress Chris SMS',async()=>{const supplier=store();const sms=store();await Promise.all([deliverOnce(supplier.db,async()=>({ok:false,safeRetry:true})),deliverOnce(sms.db,sms.send)]);assertEquals(supplier.state,'failed');assertEquals(sms.state,'sent');assertEquals(sms.sends,1);});
