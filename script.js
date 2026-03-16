// Storage
function get(k){return JSON.parse(localStorage.getItem(k)||'null');}
function set(k,v){localStorage.setItem(k,JSON.stringify(v));}
function getFarmers(){return get('farmers')||[];}
function getEntries(){return get('entries')||[];}
function getFatRate(){return parseFloat(get('fatRate'))||0;}

function showMsg(el,text,isError){
  el.textContent=text;
  el.className='msg'+(isError?' error':'');
  setTimeout(function(){el.textContent='';el.className='msg';},3000);
}

// Init
window.addEventListener('DOMContentLoaded',function(){
  var today=new Date().toISOString().split('T')[0];
  document.getElementById('entry-date').value=today;
  document.getElementById('filter-date').value=today;
  var d=new Date();
  document.getElementById('sum-to').value=today;
  d.setDate(d.getDate()-9);
  document.getElementById('sum-from').value=d.toISOString().split('T')[0];
  var rate=getFatRate();
  if(rate){
    document.getElementById('fat-rate-input').value=rate;
    document.getElementById('rate-display').textContent='Current FAT Rate: Rs.'+rate+' per point';
  }
  refreshAll();
});

function refreshAll(){
  renderDashboard();
  renderFarmerTable();
  populateFarmerSelects();
  renderRecords();
  renderSummary();
}

// Navigation
function showPage(id){
  document.querySelectorAll('.page').forEach(function(p){p.classList.remove('active');});
  document.getElementById('page-'+id).classList.add('active');
  document.querySelector('.nav-links').classList.remove('open');
  if(id==='records')renderRecords();
  if(id==='summary')renderSummary();
}

function toggleMenu(){
  document.querySelector('.nav-links').classList.toggle('open');
}

// FAT Rate - sirf ek baar set karo
function saveFatRate(){
  var val=parseFloat(document.getElementById('fat-rate-input').value);
  var msg=document.getElementById('fat-rate-msg');
  if(!val||val<=0){showMsg(msg,'Valid rate daalo.',true);return;}
  set('fatRate',val);
  document.getElementById('rate-display').textContent='Current FAT Rate: Rs.'+val+' per point';
  showMsg(msg,'Rate save hua: Rs.'+val+' per FAT point. Ab yeh rate sab entries mein use hogi.');
  renderDashboard();
}

// Dashboard
function renderDashboard(){
  var today=new Date().toISOString().split('T')[0];
  var entries=getEntries().filter(function(e){return e.date===today;});
  var totalMilk=entries.reduce(function(s,e){return s+e.milk;},0);
  var totalPay=entries.reduce(function(s,e){return s+e.amount;},0);
  var rate=getFatRate();
  document.getElementById('dash-farmers').textContent=getFarmers().length;
  document.getElementById('dash-milk').textContent=totalMilk.toFixed(2);
  document.getElementById('dash-payment').textContent='Rs.'+totalPay.toFixed(2);
  document.getElementById('dash-rate').textContent=rate?'Rs.'+rate:'Set karein';
  if(rate)document.getElementById('fat-rate-input').value=rate;
}

// Farmers
function addFarmer(){
  var id=document.getElementById('farmer-id').value.trim();
  var name=document.getElementById('farmer-name').value.trim();
  var msg=document.getElementById('farmer-msg');
  if(!id||!name){showMsg(msg,'ID aur Name dono zaroori hain.',true);return;}
  var farmers=getFarmers();
  if(farmers.find(function(f){return f.id===id;})){showMsg(msg,'Yeh ID pehle se exist karta hai.',true);return;}
  farmers.push({id:id,name:name});
  set('farmers',farmers);
  document.getElementById('farmer-id').value='';
  document.getElementById('farmer-name').value='';
  showMsg(msg,'"'+name+'" add ho gaya.');
  renderFarmerTable();
  populateFarmerSelects();
  renderDashboard();
}

function deleteFarmer(id){
  if(!confirm('Is farmer aur uske saare records delete karein?'))return;
  set('farmers',getFarmers().filter(function(f){return f.id!==id;}));
  set('entries',getEntries().filter(function(e){return e.farmerId!==id;}));
  renderFarmerTable();
  populateFarmerSelects();
  refreshAll();
}

function renderFarmerTable(){
  var tbody=document.getElementById('farmer-tbody');
  var farmers=getFarmers();
  if(!farmers.length){
    tbody.innerHTML='<tr><td colspan="3" style="text-align:center;color:#999">Koi farmer nahi hai.</td></tr>';
    return;
  }
  tbody.innerHTML=farmers.map(function(f){
    return '<tr><td>'+f.id+'</td><td>'+f.name+'</td><td><button class="danger" onclick="deleteFarmer(\''+f.id+'\')">Delete</button></td></tr>';
  }).join('');
}

function populateFarmerSelects(){
  var farmers=getFarmers();
  var opts=farmers.map(function(f){
    return '<option value="'+f.id+'">'+f.name+' ('+f.id+')</option>';
  }).join('');
  document.getElementById('entry-farmer').innerHTML='<option value="">-- Farmer chunein --</option>'+opts;
  document.getElementById('filter-farmer').innerHTML='<option value="">Sab Farmers</option>'+opts;
  document.getElementById('report-farmer').innerHTML='<option value="">Farmer chunein</option>'+opts;
}

// Milk Entry - sirf milk aur fat daalo, rate auto
function calcAmount(){
  var milk=parseFloat(document.getElementById('entry-milk').value)||0;
  var fat=parseFloat(document.getElementById('entry-fat').value)||0;
  var rate=getFatRate();
  var amt=milk*fat*rate;
  document.getElementById('entry-amount').value=amt>0?amt.toFixed(2):'';
  if(rate>0){
    document.getElementById('entry-rate-show').textContent='FAT Rate: Rs.'+rate+' per point';
  }
}

function addEntry(){
  var date=document.getElementById('entry-date').value;
  var shift=document.getElementById('entry-shift').value;
  var farmerId=document.getElementById('entry-farmer').value;
  var milk=parseFloat(document.getElementById('entry-milk').value);
  var fat=parseFloat(document.getElementById('entry-fat').value);
  var rate=getFatRate();
  var msg=document.getElementById('entry-msg');
  if(!date||!farmerId){showMsg(msg,'Date aur farmer chunein.',true);return;}
  if(!milk||milk<=0){showMsg(msg,'Milk liters sahi daalo.',true);return;}
  if(!fat||fat<=0){showMsg(msg,'FAT value sahi daalo.',true);return;}
  if(!rate||rate<=0){showMsg(msg,'Pehle Dashboard pe FAT Rate set karein!',true);return;}
  var farmer=getFarmers().find(function(f){return f.id===farmerId;});
  var amount=parseFloat((milk*fat*rate).toFixed(2));
  var entries=getEntries();
  entries.push({date:date,shift:shift,farmerId:farmerId,farmerName:farmer.name,milk:milk,fat:fat,rate:rate,amount:amount});
  set('entries',entries);
  document.getElementById('entry-milk').value='';
  document.getElementById('entry-fat').value='';
  document.getElementById('entry-amount').value='';
  showMsg(msg,shift+' entry save hui | '+farmer.name+' | '+milk+'L x FAT '+fat+' x Rs.'+rate+' = Rs.'+amount);
  renderDashboard();
}

// Records
function renderRecords(){
  var dateFilter=document.getElementById('filter-date').value;
  var farmerFilter=document.getElementById('filter-farmer').value;
  var allEntries=getEntries();
  var entries=allEntries.slice();
  if(dateFilter)entries=entries.filter(function(e){return e.date===dateFilter;});
  if(farmerFilter)entries=entries.filter(function(e){return e.farmerId===farmerFilter;});
  entries.sort(function(a,b){
    var d=b.date.localeCompare(a.date);
    if(d!==0)return d;
    return a.shift>b.shift?1:-1;
  });
  var tbody=document.getElementById('records-tbody');
  if(!entries.length){
    tbody.innerHTML='<tr><td colspan="8" style="text-align:center;color:#999">Koi record nahi mila.</td></tr>';
    document.getElementById('records-total').textContent='';
    return;
  }
  tbody.innerHTML=entries.map(function(e){
    var realIdx=allEntries.findIndex(function(r){
      return r.date===e.date&&r.shift===e.shift&&r.farmerId===e.farmerId&&r.milk===e.milk&&r.fat===e.fat&&r.amount===e.amount;
    });
    var badge=e.shift==='Morning'?'🌅 Morning':'🌙 Evening';
    return '<tr><td>'+e.date+'</td><td>'+badge+'</td><td>'+e.farmerName+'</td><td>'+e.milk.toFixed(2)+'</td><td>'+e.fat.toFixed(1)+'</td><td>Rs.'+e.rate+'</td><td>Rs.'+e.amount.toFixed(2)+'</td><td><button onclick="openEdit('+realIdx+')">Edit</button> <button class="danger" onclick="deleteEntry('+realIdx+')">Del</button></td></tr>';
  }).join('');
  var totalMilk=entries.reduce(function(s,e){return s+e.milk;},0);
  var totalPay=entries.reduce(function(s,e){return s+e.amount;},0);
  document.getElementById('records-total').textContent='Total: '+totalMilk.toFixed(2)+' L | Rs.'+totalPay.toFixed(2);
}

function deleteEntry(idx){
  if(!confirm('Yeh record delete karein?'))return;
  var entries=getEntries();
  entries.splice(idx,1);
  set('entries',entries);
  renderRecords();
  renderDashboard();
}

function openEdit(idx){
  var e=getEntries()[idx];
  if(!e)return;
  document.getElementById('edit-date').value=e.date;
  document.getElementById('edit-shift').value=e.shift||'Morning';
  document.getElementById('edit-milk').value=e.milk;
  document.getElementById('edit-fat').value=e.fat;
  document.getElementById('edit-rate').value=e.rate;
  document.getElementById('edit-amount').value=e.amount.toFixed(2);
  document.getElementById('edit-index').value=idx;
  document.getElementById('edit-modal').style.display='flex';
}

function calcEditAmount(){
  var milk=parseFloat(document.getElementById('edit-milk').value)||0;
  var fat=parseFloat(document.getElementById('edit-fat').value)||0;
  var rate=parseFloat(document.getElementById('edit-rate').value)||0;
  document.getElementById('edit-amount').value=(milk*fat*rate).toFixed(2);
}

function saveEdit(){
  var idx=parseInt(document.getElementById('edit-index').value);
  var entries=getEntries();
  var e=entries[idx];
  if(!e)return;
  e.date=document.getElementById('edit-date').value;
  e.shift=document.getElementById('edit-shift').value;
  e.milk=parseFloat(document.getElementById('edit-milk').value);
  e.fat=parseFloat(document.getElementById('edit-fat').value);
  e.rate=parseFloat(document.getElementById('edit-rate').value);
  e.amount=parseFloat(document.getElementById('edit-amount').value);
  set('entries',entries);
  document.getElementById('edit-modal').style.display='none';
  renderRecords();
  renderDashboard();
}

function closeEdit(ev){
  if(ev.target===document.getElementById('edit-modal'))
    document.getElementById('edit-modal').style.display='none';
}

// Summary - har din alag + grand total
function renderSummary(){
  var from=document.getElementById('sum-from').value;
  var to=document.getElementById('sum-to').value;
  if(!from||!to)return;
  var entries=getEntries().filter(function(e){return e.date>=from&&e.date<=to;});
  var grandMilk=entries.reduce(function(s,e){return s+e.milk;},0);
  var grandPay=entries.reduce(function(s,e){return s+e.amount;},0);
  var days=Math.round((new Date(to)-new Date(from))/86400000)+1;
  document.getElementById('summary-totals').innerHTML=
    '<div class="card"><div class="card-label">Kul Milk (L)</div><div class="card-value">'+grandMilk.toFixed(2)+'</div></div>'+
    '<div class="card"><div class="card-label">Kul Payment</div><div class="card-value">Rs.'+grandPay.toFixed(2)+'</div></div>'+
    '<div class="card"><div class="card-label">Range (Din)</div><div class="card-value">'+days+'</div></div>';
  var byDate={};
  entries.forEach(function(e){
    if(!byDate[e.date])byDate[e.date]=[];
    byDate[e.date].push(e);
  });
  var sortedDates=Object.keys(byDate).sort();
  if(!sortedDates.length){
    document.getElementById('summary-days').innerHTML='<p style="color:#999;text-align:center;padding:1rem">Is range mein koi data nahi.</p>';
    return;
  }
  var html='';
  sortedDates.forEach(function(date){
    var dayEntries=byDate[date];
    var morning=dayEntries.filter(function(e){return e.shift==='Morning';});
    var evening=dayEntries.filter(function(e){return e.shift==='Evening';});
    var dayMilk=dayEntries.reduce(function(s,e){return s+e.milk;},0);
    var dayPay=dayEntries.reduce(function(s,e){return s+e.amount;},0);
    html+='<div class="day-block">';
    html+='<div class="day-header"><span>📅 '+date+'</span><span>'+dayMilk.toFixed(2)+' L | Rs.'+dayPay.toFixed(2)+'</span></div>';
    function shiftTable(list,label,icon){
      if(!list.length)return '';
      var t='<div class="shift-label '+(label==='Morning'?'morning-label':'evening-label')+'">'+icon+' '+label+'</div>';
      t+='<table><thead><tr><th>Farmer</th><th>Milk (L)</th><th>FAT</th><th>Rate</th><th>Amount</th></tr></thead><tbody>';
      list.forEach(function(e){
        t+='<tr><td>'+e.farmerName+'</td><td>'+e.milk.toFixed(2)+'</td><td>'+e.fat.toFixed(1)+'</td><td>Rs.'+e.rate+'</td><td>Rs.'+e.amount.toFixed(2)+'</td></tr>';
      });
      var sm=list.reduce(function(s,e){return s+e.milk;},0);
      var sp=list.reduce(function(s,e){return s+e.amount;},0);
      t+='<tr class="subtotal-row"><td><strong>Subtotal</strong></td><td><strong>'+sm.toFixed(2)+'</strong></td><td>-</td><td>-</td><td><strong>Rs.'+sp.toFixed(2)+'</strong></td></tr>';
      t+='</tbody></table>';
      return t;
    }
    html+=shiftTable(morning,'Morning','🌅');
    html+=shiftTable(evening,'Evening','🌙');
    html+='</div>';
  });
  // Grand Total row
  html+='<div class="grand-total-block">';
  html+='<table><tbody><tr class="grand-total-row"><td colspan="3"><strong>GRAND TOTAL ('+from+' to '+to+')</strong></td><td><strong>'+grandMilk.toFixed(2)+' L</strong></td><td><strong>Rs.'+grandPay.toFixed(2)+'</strong></td></tr></tbody></table>';
  html+='</div>';
  document.getElementById('summary-days').innerHTML=html;
}

// Reports
function renderReport(){
  var farmerId=document.getElementById('report-farmer').value;
  if(!farmerId){
    document.getElementById('report-cards').innerHTML='';
    document.getElementById('report-tbody').innerHTML='';
    return;
  }
  var entries=getEntries().filter(function(e){return e.farmerId===farmerId;});
  entries.sort(function(a,b){return b.date.localeCompare(a.date);});
  var totalMilk=entries.reduce(function(s,e){return s+e.milk;},0);
  var totalPay=entries.reduce(function(s,e){return s+e.amount;},0);
  var avgFat=entries.length?entries.reduce(function(s,e){return s+e.fat;},0)/entries.length:0;
  document.getElementById('report-cards').innerHTML=
    '<div class="card"><div class="card-label">Total Milk (L)</div><div class="card-value">'+totalMilk.toFixed(2)+'</div></div>'+
    '<div class="card"><div class="card-label">Avg FAT</div><div class="card-value">'+avgFat.toFixed(2)+'</div></div>'+
    '<div class="card"><div class="card-label">Total Payment</div><div class="card-value">Rs.'+totalPay.toFixed(2)+'</div></div>';
  document.getElementById('report-tbody').innerHTML=entries.length?entries.map(function(e){
    return '<tr><td>'+e.date+'</td><td>'+(e.shift==='Morning'?'🌅':'🌙')+' '+e.shift+'</td><td>'+e.milk.toFixed(2)+'</td><td>'+e.fat.toFixed(1)+'</td><td>Rs.'+e.rate+'</td><td>Rs.'+e.amount.toFixed(2)+'</td></tr>';
  }).join(''):'<tr><td colspan="6" style="text-align:center;color:#999">Koi record nahi.</td></tr>';
}

// Receipt
function generateReceipt(){
  var farmerId=document.getElementById('report-farmer').value;
  if(!farmerId){alert('Pehle farmer chunein.');return;}
  var farmer=getFarmers().find(function(f){return f.id===farmerId;});
  var entries=getEntries().filter(function(e){return e.farmerId===farmerId;});
  entries.sort(function(a,b){return b.date.localeCompare(a.date);});
  if(!entries.length){alert('Is farmer ka koi record nahi.');return;}
  var totalMilk=entries.reduce(function(s,e){return s+e.milk;},0);
  var totalPay=entries.reduce(function(s,e){return s+e.amount;},0);
  var avgFat=entries.reduce(function(s,e){return s+e.fat;},0)/entries.length;
  var rows=entries.map(function(e){
    return '<div class="receipt-row"><span>'+e.date+' '+(e.shift==='Morning'?'🌅':'🌙')+'</span><span>'+e.milk.toFixed(2)+'L x '+e.fat+' x Rs.'+e.rate+'</span><span>Rs.'+e.amount.toFixed(2)+'</span></div>';
  }).join('');
  document.getElementById('receipt-content').innerHTML=
    '<div class="receipt-row"><span>Farmer</span><span>'+farmer.name+' ('+farmer.id+')</span></div>'+
    '<div class="receipt-row"><span>Total Milk</span><span>'+totalMilk.toFixed(2)+' L</span></div>'+
    '<div class="receipt-row"><span>Avg FAT</span><span>'+avgFat.toFixed(2)+'</span></div>'+
    '<hr style="margin:0.5rem 0;border-color:#eee"/>'+rows+
    '<div class="receipt-total"><span>Total Payment</span><span>Rs.'+totalPay.toFixed(2)+'</span></div>'+
    '<p style="font-size:0.75rem;color:#999;margin-top:0.75rem;text-align:center">Generated: '+new Date().toLocaleString()+'</p>';
  document.getElementById('receipt-modal').style.display='flex';
}

function printReceipt(){window.print();}

function closeReceipt(ev){
  if(ev.target===document.getElementById('receipt-modal'))
    document.getElementById('receipt-modal').style.display='none';
}

// CSV
function downloadCSV(){
  var dateFilter=document.getElementById('filter-date').value;
  var farmerFilter=document.getElementById('filter-farmer').value;
  var entries=getEntries();
  if(dateFilter)entries=entries.filter(function(e){return e.date===dateFilter;});
  if(farmerFilter)entries=entries.filter(function(e){return e.farmerId===farmerFilter;});
  if(!entries.length){alert('Koi record nahi.');return;}
  var rows=['Date,Shift,Farmer ID,Farmer Name,Milk (L),FAT,Rate,Amount'].concat(entries.map(function(e){
    return e.date+','+e.shift+','+e.farmerId+',"'+e.farmerName+'",'+e.milk+','+e.fat+','+e.rate+','+e.amount;
  }));
  var blob=new Blob([rows.join('\n')],{type:'text/csv'});
  var a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='dairy-records.csv';
  a.click();
}
