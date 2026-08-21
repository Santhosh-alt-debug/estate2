/* ============================================================
   STACKLY ESTATES — shared script
   NOTE: Any NEW page must be registered in REAL_PAGES below,
   otherwise the link sweep will route it to 404.html.
   ============================================================ */
const REAL_PAGES = [
  'index.html','about.html','properties.html','property-detail.html',
  'buy.html','sell.html','rent.html','agents.html','areas.html',
  'contact.html','signin.html','signup.html','404.html',
  'dashboard-client.html','dashboard-agent.html'
];

/* ---------------- link sweep ---------------- */
function sweepLinks(){
  document.querySelectorAll('a[href]').forEach(a=>{
    if(a.dataset.noSweep!==undefined) return;
    const raw=a.getAttribute('href')||'';
    if(raw.startsWith('#')||raw.startsWith('mailto:')||raw.startsWith('tel:')) return;
    const file=raw.split('#')[0].split('?')[0].split('/').pop();
    if(!REAL_PAGES.includes(file)) a.setAttribute('href','404.html');
  });
  document.querySelectorAll('button[data-go]').forEach(b=>{
    const t=b.dataset.go;
    b.addEventListener('click',()=>{location.href=REAL_PAGES.includes(t)?t:'404.html';});
  });
}

/* ---------------- splash ---------------- */
function splashTo(target){
  const s=document.getElementById('splash');
  if(!s){location.href=target;return;}
  s.classList.add('on');
  setTimeout(()=>{location.href=target;},1300);
}
function initSplash(){
  document.querySelectorAll('[data-splash]').forEach(el=>{
    el.addEventListener('click',e=>{e.preventDefault();splashTo('index.html');});
  });
}

/* ---------------- mobile nav ---------------- */
function initBurger(){
  const b=document.getElementById('burger'),m=document.getElementById('mobnav');
  if(b&&m) b.addEventListener('click',()=>m.classList.toggle('open'));
}

/* ---------------- popup ---------------- */
function popup(title,msg){
  let p=document.getElementById('popup');
  if(!p){
    p=document.createElement('div');p.id='popup';p.className='popup';
    p.innerHTML='<div class="popup-box"><h4></h4><p></p><button class="btn btn-primary" type="button">Close</button></div>';
    document.body.appendChild(p);
    p.querySelector('button').addEventListener('click',()=>p.classList.remove('open'));
    p.addEventListener('click',e=>{if(e.target===p)p.classList.remove('open');});
  }
  p.querySelector('h4').textContent=title;
  p.querySelector('p').textContent=msg;
  p.classList.add('open');
}

/* ---------------- validation ---------------- */
const CAPS={name:16,email:64,password:32,phone:10,text:120,textarea:600};
const COMMON=['password','12345678','qwerty123','password1','abc12345','11111111',
  'iloveyou','admin123','letmein1','welcome1','passw0rd','password123','qwertyui'];

function capFor(input){
  const t=input.dataset.v||'text';
  return CAPS[t]!==undefined?CAPS[t]:CAPS.text;
}
function emailOK(v){
  if(/\s/.test(v)) return 'Email cannot contain spaces.';
  if((v.match(/@/g)||[]).length!==1) return 'Use a format like name@example.com.';
  const [lp,dp]=v.split('@');
  if(!lp||!dp) return 'Use a format like name@example.com.';
  if(/\.\./.test(v)) return 'Email cannot contain consecutive dots.';
  if(/^[.\-]|[.\-]$/.test(lp)) return 'Email cannot start or end with a dot or hyphen.';
  if(!/^[A-Za-z0-9._%+\-]+$/.test(lp)) return 'Use a format like name@example.com.';
  if(/^[.\-]|[.\-]$/.test(dp)) return 'Domain cannot start or end with a dot or hyphen.';
  if(!dp.includes('.')) return 'Use a format like name@example.com.';
  const parts=dp.split('.');
  const tld=parts[parts.length-1];
  const host=parts.slice(0,-1).join('.');
  if(!/^[A-Za-z]{2,}$/.test(tld)) return 'The domain ending must be letters, like .com or .in.';
  if(/^\d+$/.test(host.replace(/\./g,''))) return 'Numeric-only domains are not valid.';
  if(host.replace(/\./g,'').length<2) return 'Domain name is too short.';
  if(!/^[A-Za-z0-9.\-]+$/.test(host)) return 'Use a format like name@example.com.';
  return '';
}
function passOK(v){
  if(v.length<8) return 'Password must be at least 8 characters.';
  if(!/[A-Z]/.test(v)) return 'Add at least one uppercase letter.';
  if(!/[a-z]/.test(v)) return 'Add at least one lowercase letter.';
  if(!/[0-9]/.test(v)) return 'Add at least one number.';
  if(!/[^A-Za-z0-9]/.test(v)) return 'Add at least one symbol, like ! or @.';
  if(COMMON.includes(v.toLowerCase())) return 'That password is too common. Choose another.';
  return '';
}
function checkField(input){
  const v=(input.value||'').trim();
  const t=input.dataset.v||'text';
  const label=input.dataset.label||'This field';
  if(input.tagName==='SELECT'){
    return v===''?'Please choose an option.':'';
  }
  if(v===''){
    return t==='textarea'?'Please tell us a little more.':label+' is required.';
  }
  if(v.length>capFor(input)) return 'Maximum '+capFor(input)+' characters.';
  switch(t){
    case 'name':
      if(!/^[A-Za-z ]+$/.test(v)) return 'Only alphabets are allowed.';
      if(v.length<2) return 'Please enter at least 2 characters.';
      return '';
    case 'phone':
      if(!/^[0-9]+$/.test(v)) return 'Only numbers are allowed.';
      if(v.length!==10) return 'Enter exactly 10 digits.';
      return '';
    case 'email': return emailOK(v);
    case 'password': return passOK(v);
    case 'confirm':{
      const src=document.getElementById(input.dataset.match);
      if(!src) return '';
      return v!==src.value?'Passwords do not match.':'';
    }
    case 'number':
      if(!/^[0-9,]+$/.test(v)) return 'Only numbers are allowed.';
      return '';
    default: return '';
  }
}
function showErr(input,msg){
  const f=input.closest('.field')||input.closest('.check');
  if(!f) return;
  let b=f.querySelector('.bubble');
  if(!b){b=document.createElement('span');b.className='bubble';f.appendChild(b);}
  if(msg){f.classList.add('err');b.textContent=msg;}
  else{f.classList.remove('err');b.textContent='';}
}
function initForms(){
  document.querySelectorAll('.form input,.form select,.form textarea').forEach(el=>{
    if(el.type==='checkbox'||el.type==='radio'||el.type==='range') return;
    const cap=capFor(el);
    el.setAttribute('maxlength',cap);
    el.addEventListener('input',()=>{
      if(el.value.length>cap) el.value=el.value.slice(0,cap);
      showErr(el,'');
    });
    el.addEventListener('blur',()=>showErr(el,checkField(el)));
  });
  document.querySelectorAll('.reveal').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const i=btn.parentElement.querySelector('input');
      const on=i.type==='password';
      i.type=on?'text':'password';
      btn.innerHTML=on
        ?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8"/><path d="M9.4 5.3A9.6 9.6 0 0112 5c5 0 9 4.5 9 7 0 .9-.7 2.2-1.9 3.4M6.2 6.5C3.9 8 2 10.3 2 12c0 2.5 4 7 10 7 1.4 0 2.7-.3 3.8-.7"/></svg>'
        :'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="2.8"/></svg>';
    });
  });
  document.querySelectorAll('.form').forEach(form=>{
    form.setAttribute('novalidate','');
    form.addEventListener('submit',e=>{
      e.preventDefault();
      let ok=true,first=null;
      form.querySelectorAll('input,select,textarea').forEach(el=>{
        if(el.type==='checkbox'||el.type==='radio'||el.type==='range') return;
        const m=checkField(el);
        showErr(el,m);
        if(m){ok=false;first=first||el;}
      });
      form.querySelectorAll('input[type=checkbox][data-required]').forEach(cb=>{
        if(!cb.checked){
          ok=false;
          showErr(cb,cb.dataset.msg||'This is required.');
          popup('One more thing',cb.dataset.msg||'Please tick the required box to continue.');
          first=first||cb;
        } else showErr(cb,'');
      });
      if(!ok){if(first&&first.focus)first.focus();return;}
      handleSubmit(form);
    });
  });
}

/* ---------------- auth ---------------- */
function initRoles(){
  document.querySelectorAll('.role input').forEach(r=>{
    r.addEventListener('change',()=>{
      document.querySelectorAll('.role').forEach(x=>x.classList.remove('sel'));
      if(r.checked) r.closest('.role').classList.add('sel');
    });
    if(r.checked) r.closest('.role').classList.add('sel');
  });
}
function handleSubmit(form){
  const kind=form.dataset.form;
  if(kind==='signup'){
    popup('Account created','Welcome to Stackly Estates. Please sign in to continue.');
    setTimeout(()=>{location.href='signin.html';},1400);
    return;
  }
  if(kind==='signin'){
    const role=(form.querySelector('input[name=role]:checked')||{}).value||'client';
    const email=form.querySelector('[data-v=email]').value.trim();
    const name=(form.querySelector('[data-v=name]')||{}).value
      || email.split('@')[0].replace(/[._\-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
    sessionStorage.setItem('se_name',name);
    sessionStorage.setItem('se_role',role);
    location.href = role==='agent' ? 'dashboard-agent.html' : 'dashboard-client.html';
    return;
  }
  if(kind==='newsletter'){popup('Subscribed','You will receive new Stackly listings as they go live.');form.reset();return;}
  popup('Thank you','Your message has reached the Stackly Estates team. We reply within one working day.');
  form.reset();
}
function initDash(){
  const g=document.querySelector('[data-greet]');
  if(!g) return;
  const n=sessionStorage.getItem('se_name');
  g.textContent = n ? ('Welcome back, '+n+'.') : 'Welcome back.';
  const rp=document.querySelector('[data-rolepill]');
  if(rp){const r=sessionStorage.getItem('se_role');rp.textContent=(r||'client').toUpperCase();}
  const pn=document.querySelector('[data-profilename]');
  if(pn&&n) pn.value=n;
  document.querySelectorAll('[data-logout]').forEach(b=>b.addEventListener('click',()=>{
    sessionStorage.clear();location.href='signin.html';
  }));
}

/* ---------------- reveal ---------------- */
function initReveal(){
  const els=document.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){
    els.forEach(e=>e.classList.add('in'));return;
  }
  const io=new IntersectionObserver(en=>{
    en.forEach(e=>{
      if(e.isIntersecting){
        const d=e.target.dataset.delay||0;
        setTimeout(()=>e.target.classList.add('in'),d);
        io.unobserve(e.target);
      }
    });
  },{threshold:.14,rootMargin:'0px 0px -8% 0px'});
  els.forEach(e=>io.observe(e));
}

/* ---------------- favourites ---------------- */
function initFavs(){
  document.querySelectorAll('.fav').forEach(b=>{
    b.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      b.classList.toggle('is-on');
      b.setAttribute('aria-pressed',b.classList.contains('is-on'));
    });
  });
}

/* ---------------- gallery ---------------- */
function initGallery(){
  const main=document.getElementById('galMain');
  if(!main) return;
  document.querySelectorAll('.thumb').forEach(t=>{
    t.addEventListener('click',()=>{
      document.querySelectorAll('.thumb').forEach(x=>x.classList.remove('on'));
      t.classList.add('on');
      main.src=t.dataset.full;
      main.alt=t.dataset.alt||'';
    });
  });
}

/* ---------------- carousel ---------------- */
function initCarousel(){
  const c=document.querySelector('.carousel');
  if(!c) return;
  const s=[...c.querySelectorAll('.slide')];let i=0;
  const go=n=>{s.forEach(x=>x.classList.remove('on'));i=(n+s.length)%s.length;s[i].classList.add('on');};
  c.querySelector('[data-prev]').addEventListener('click',()=>go(i-1));
  c.querySelector('[data-next]').addEventListener('click',()=>go(i+1));
  go(0);
}

/* ---------------- accordion ---------------- */
function initAcc(){
  document.querySelectorAll('.acc-q').forEach(q=>{
    q.addEventListener('click',()=>{
      const it=q.closest('.acc-item'),a=it.querySelector('.acc-a');
      const open=it.classList.contains('open');
      it.parentElement.querySelectorAll('.acc-item').forEach(x=>{
        x.classList.remove('open');x.querySelector('.acc-a').style.maxHeight=null;});
      if(!open){it.classList.add('open');a.style.maxHeight=a.scrollHeight+'px';}
    });
  });
}

/* ---------------- EMI calculator ---------------- */
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
function initCalc(){
  const box=document.getElementById('calc');
  if(!box) return;
  const P=document.getElementById('cPrice'),D=document.getElementById('cDown'),
        R=document.getElementById('cRate'),T=document.getElementById('cTerm');
  const run=()=>{
    const price=+P.value, down=+D.value, rate=+R.value, yrs=+T.value;
    const loan=Math.max(price-down,0), r=rate/12/100, n=yrs*12;
    const emi = r>0 ? loan*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1) : loan/n;
    const total=emi*n, interest=total-loan;
    document.getElementById('oPrice').textContent=inr(price);
    document.getElementById('oDown').textContent=inr(down);
    document.getElementById('oRate').textContent=rate.toFixed(2)+'%';
    document.getElementById('oTerm').textContent=yrs+' years';
    document.getElementById('oLoan').textContent=inr(loan);
    document.getElementById('oEmi').textContent=inr(emi||0);
    document.getElementById('oInt').textContent=inr(interest||0);
    if(+D.max!==price){D.max=price;if(+D.value>price)D.value=price;}
  };
  [P,D,R,T].forEach(x=>x.addEventListener('input',run));
  run();
}

/* ---------------- chart ---------------- */
function initChart(){
  const c=document.getElementById('chart');
  if(!c) return;
  const fill=()=>c.querySelectorAll('.bar i').forEach((b,k)=>{
    setTimeout(()=>{b.style.height=b.dataset.h+'%';},k*110);});
  if(!('IntersectionObserver' in window)){fill();return;}
  const io=new IntersectionObserver(en=>{
    en.forEach(e=>{if(e.isIntersecting){fill();io.disconnect();}});},{threshold:.3});
  io.observe(c);
}

/* ---------------- boot ---------------- */
document.addEventListener('DOMContentLoaded',()=>{
  sweepLinks();initSplash();initBurger();initForms();initRoles();
  initDash();initReveal();initFavs();initGallery();initCarousel();
  initAcc();initCalc();initChart();
});
