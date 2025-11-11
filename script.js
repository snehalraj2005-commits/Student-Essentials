// Smooth scroll for in-page links
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', e=>{
    const href = a.getAttribute('href');
    if(href.length>1){
      e.preventDefault();
      const el = document.querySelector(href);
      if(!el) return;
      window.scrollTo({top:el.getBoundingClientRect().top + window.pageYOffset - 70, behavior:'smooth'});
    }
  });
});

// Micro animation: pulse on Shop button when in view
const shopBtn = document.getElementById('shopBtn');
const pulse = () => {
  if(!shopBtn) return;
  shopBtn.animate([
    { transform:'translateY(0)' },
    { transform:'translateY(-3px)' },
    { transform:'translateY(0)' }
  ], { duration: 600, iterations: 1, easing:'ease-in-out'});
}
setInterval(pulse, 4200);

// Add to cart mini-toast (mock)
function toast(msg){
  const t=document.createElement('div');
  t.textContent=msg;
  t.style.cssText=`position:fixed;left:50%;top:20px;transform:translateX(-50%);background:#111827;color:#fff;padding:10px 14px;border-radius:12px;box-shadow:0 10px 30px rgba(31,41,55,.08);z-index:1000;opacity:0;`;
  document.body.appendChild(t);
  t.animate([{opacity:0, transform:'translate(-50%, -6px)'},{opacity:1, transform:'translate(-50%, 0)'}],{duration:220,fill:'forwards'});
  setTimeout(()=>t.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=()=>t.remove(), 1600);
}
document.querySelectorAll('.add').forEach(btn=>{
  btn.addEventListener('click',()=> toast(`${btn.dataset.name} added to cart ✨`));
});

// Newsletter mock submit
const newsForm=document.getElementById('newsletter');
const newsMsg=document.getElementById('newsMsg');
if(newsForm){
  newsForm.addEventListener('submit', e=>{
    e.preventDefault();
    const email = e.target.querySelector('input').value.trim();
    newsMsg.textContent = `Thanks! Welcome to the Student Circle, ${email}.`;
    e.target.reset();
  });
}

// Dynamic year
const yearEl = document.getElementById('year');
if(yearEl){ yearEl.textContent = new Date().getFullYear(); }
