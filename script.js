const defaults = [
  {name:"Laptop",weight:5,value:60},
  {name:"Camera",weight:3,value:40},
  {name:"Headphones",weight:2,value:30},
  {name:"Water bottle",weight:4,value:20}
];
let currentResults = {};
let activeAlgorithm = "brute";
const descriptions = {
  brute:{name:"Brute Force",complexity:"O(2ⁿ)",description:"Checks every possible combination of items and selects the valid combination with the highest value.",explanation:"For n items, it checks all 2ⁿ possible subsets. It calculates each subset's total weight and value, rejects subsets that exceed capacity, and keeps the highest-value valid subset."},
  greedy:{name:"Greedy",complexity:"O(n log n)",description:"Sorts items by value per unit of weight and chooses the most valuable ratio first.",explanation:"The algorithm calculates value ÷ weight for every item, sorts from highest ratio to lowest, and adds an item whenever it fits. It is fast, but for 0/1 Knapsack it does not always find the globally optimal answer."},
  dp:{name:"Dynamic Programming",complexity:"O(n × W)",description:"Builds a table of the best value possible for each item prefix and capacity.",explanation:"For each item and each capacity, it compares skipping the item with taking it (if it fits). The table stores the better value. Tracing back through the table reveals the selected items. This gives an optimal answer for integer weights."},
  backtrack:{name:"Backtracking",complexity:"O(2ⁿ) worst case",description:"Explores include-or-exclude decisions and stops exploring a branch when its weight is already too high.",explanation:"At each item, it branches into two choices: include it or leave it out. If the current weight exceeds capacity, that branch is abandoned. The best valid combination found is returned."}
};
function renderInputs(items=defaults){
  const list=document.getElementById("items-list"); list.innerHTML="";
  items.forEach((item,index)=>{
    const row=document.createElement("div");row.className="item-row";
    row.innerHTML=`<input aria-label="Item ${index+1} name" class="item-name" placeholder="Item name" value="${escapeHtml(item.name)}"><input aria-label="Item ${index+1} weight" class="item-weight" type="number" min="1" placeholder="Wt" value="${item.weight}"><input aria-label="Item ${index+1} value" class="item-value" type="number" min="1" placeholder="Val" value="${item.value}"><button class="remove-item" type="button" aria-label="Remove item">×</button>`;
    row.querySelector(".remove-item").addEventListener("click",()=>{row.remove();updateCount()});
    list.appendChild(row);
  });updateCount();
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function updateCount(){document.getElementById("item-count").textContent=`${document.querySelectorAll(".item-row").length} items`;}
function getInputs(){
  const capacity=Number(document.getElementById("capacity").value);
  const rows=[...document.querySelectorAll(".item-row")];
  if(!Number.isInteger(capacity)||capacity<1||capacity>10000)throw Error("Capacity must be a whole number between 1 and 10,000.");
  if(rows.length<1)throw Error("Please add at least one item.");
  if(rows.length>20)throw Error("Please use 20 items or fewer so brute force can finish quickly.");
  const items=rows.map((row,i)=>({name:row.querySelector(".item-name").value.trim(),weight:Number(row.querySelector(".item-weight").value),value:Number(row.querySelector(".item-value").value),index:i}));
  if(items.some(x=>!x.name))throw Error("Every item needs a name.");
  if(items.some(x=>!Number.isInteger(x.weight)||x.weight<1||!Number.isInteger(x.value)||x.value<1))throw Error("Every weight and value must be a positive whole number.");
  if(items.some(x=>x.weight>10000||x.value>1000000))throw Error("Weights must be at most 10,000 and values at most 1,000,000.");
  const names=items.map(x=>x.name.toLowerCase());if(new Set(names).size!==names.length)throw Error("Item names must be unique.");
  return {capacity,items};
}
function makeResult(items,indices){const chosen=indices.map(i=>items[i]);return {chosen,value:chosen.reduce((s,x)=>s+x.value,0),weight:chosen.reduce((s,x)=>s+x.weight,0)};}
function bruteForce(items,capacity){let best=[];for(let mask=0;mask<(1<<items.length);mask++){let w=0,v=0,ids=[];for(let i=0;i<items.length;i++)if(mask&(1<<i)){w+=items[i].weight;v+=items[i].value;ids.push(i);}if(w<=capacity&&v>best.reduce((s,i)=>s+items[i].value,0))best=ids;}return makeResult(items,best);}
function greedy(items,capacity){const sorted=items.map((x,i)=>({...x,i,ratio:x.value/x.weight})).sort((a,b)=>b.ratio-a.ratio||a.i-b.i);let ids=[],w=0;for(const x of sorted)if(w+x.weight<=capacity){ids.push(x.i);w+=x.weight;}return makeResult(items,ids);}
function dynamicProgramming(items,capacity){const n=items.length,dp=Array.from({length:n+1},()=>Array(capacity+1).fill(0));for(let i=1;i<=n;i++){const it=items[i-1];for(let c=0;c<=capacity;c++){dp[i][c]=dp[i-1][c];if(it.weight<=c)dp[i][c]=Math.max(dp[i][c],it.value+dp[i-1][c-it.weight]);}}let c=capacity,ids=[];for(let i=n;i>0;i--)if(dp[i][c]!==dp[i-1][c]){ids.push(i-1);c-=items[i-1].weight;}return makeResult(items,ids.reverse());}
function backtracking(items,capacity){let best=[],bestValue=0;function search(i,w,v,ids){if(w>capacity)return;if(i===items.length){if(v>bestValue){bestValue=v;best=ids.slice();}return;}search(i+1,w+items[i].weight,v+items[i].value,[...ids,i]);search(i+1,w,v,ids);}search(0,0,0,[]);return makeResult(items,best);}
const solvers={brute:bruteForce,greedy,dP:dynamicProgramming,dp:dynamicProgramming,backtrack:backtracking};
function solveAll(){const error=document.getElementById("error-message");error.textContent="";try{const {capacity,items}=getInputs();currentResults={};for(const key of ["brute","greedy","dp","backtrack"]){const start=performance.now();const result=solvers[key](items,capacity);result.time=Math.max(0,performance.now()-start);currentResults[key]=result;}document.querySelectorAll(".tab").forEach(t=>t.disabled=false);renderResult(activeAlgorithm,capacity);renderComparison();}catch(e){error.textContent=e.message;}}
function renderResult(key,capacity){const meta=descriptions[key],r=currentResults[key];if(!r)return;document.getElementById("algorithm-name").textContent=meta.name;document.getElementById("complexity").textContent=meta.complexity;document.getElementById("algorithm-description").textContent=meta.description;document.getElementById("algorithm-explanation").textContent=meta.explanation;document.getElementById("total-value").textContent=r.value;document.getElementById("total-weight").textContent=`${r.weight} / ${capacity}`;document.getElementById("selected-count").textContent=r.chosen.length;document.getElementById("capacity-status").textContent=`${capacity-r.weight} units remaining`;document.getElementById("runtime").textContent=`${r.time.toFixed(3)} ms`;const target=document.getElementById("selected-items");target.innerHTML=r.chosen.length?r.chosen.map(x=>`<span class="item-chip">${escapeHtml(x.name)} <small>${x.weight} wt · ${x.value} val</small></span>`).join(""):'<p class="empty">No items fit within this capacity.</p>';}
function renderComparison(){const names={brute:"Brute Force",greedy:"Greedy",dp:"Dynamic Programming",backtrack:"Backtracking"};document.getElementById("comparison-body").innerHTML=Object.keys(names).map(k=>{const r=currentResults[k],optimal=k!=="greedy";return `<tr><td>${names[k]}</td><td class="good">${r.value}</td><td>${r.weight}</td><td>${descriptions[k].complexity}</td><td class="${optimal?'good':'approx'}">${optimal?'Yes':'Not guaranteed'}</td></tr>`}).join("");const max=Math.max(1,...Object.values(currentResults).map(x=>x.value));document.getElementById("value-chart").innerHTML=Object.keys(names).map(k=>`<div class="bar-row"><span>${names[k]}</span><div class="bar-track"><div class="bar-fill" style="width:${currentResults[k].value/max*100}%"></div></div><span class="bar-value">${currentResults[k].value}</span></div>`).join("");}
document.getElementById("add-item").addEventListener("click",()=>{const count=document.querySelectorAll(".item-row").length;if(count>=20){document.getElementById("error-message").textContent="Maximum 20 items allowed.";return;}const items=[...document.querySelectorAll(".item-row")].map(r=>({name:r.querySelector(".item-name").value,weight:r.querySelector(".item-weight").value,value:r.querySelector(".item-value").value}));items.push({name:"",weight:1,value:1});renderInputs(items);const names=document.querySelectorAll(".item-name");names[names.length-1].focus();});
document.getElementById("solve-btn").addEventListener("click",solveAll);
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{activeAlgorithm=tab.dataset.algo;document.querySelectorAll(".tab").forEach(t=>{const active=t===tab;t.classList.toggle("active",active);t.setAttribute("aria-selected",String(active));});if(Object.keys(currentResults).length)renderResult(activeAlgorithm,Number(document.getElementById("capacity").value));}));
renderInputs();
