(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = window.PORTFOLIO_ARTICLES, cases = window.PORTFOLIO_CASE_STUDIES;
  const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const name = d => d.brand === 'Seva.id' ? 'SEVA' : 'CATCHPLAY+';
  $('year').textContent = new Date().getFullYear();
  $('total').textContent = all.length;
  $('ns').textContent = all.filter(a=>a.brand==='Seva.id').length;
  $('nc').textContent = all.filter(a=>a.brand==='CatchPlay').length;
  $('nw').textContent = cases.length;
  const menu = document.querySelector('.menu');
  function setMenu(on) {
    menu.setAttribute('aria-expanded',String(on));
    menu.setAttribute('aria-label',on?'Tutup menu':'Buka menu');
    $('nav').classList.toggle('open',on);
  }
  menu.onclick = ()=>setMenu(!$('nav').classList.contains('open'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});

  const featured=[0,8,6], others=cases.map((c,i)=>i).filter(i=>!featured.includes(i));
  $('cases').innerHTML=featured.map(i=>'<button data-id="'+i+'">'+esc(cases[i].tab)+'</button>').join('');
  $('archiveTitle').textContent='Lihat '+others.length+' studi kasus lainnya';
  $('other').innerHTML=others.map(i=>`<button class="archiveButton" data-id="${i}"><span><small>${name(cases[i])}</small>${esc(cases[i].heading)}</span><b><span class="arrow" aria-hidden="true">→</span></b></button>`).join('');
  let focusBack;
  function showCase(i,fromArchive) {
    const c=cases[i];
    $('cases').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.id===i)));
    $('panel').innerHTML=`<article class="study">
      <div><div class="index">${name(c)} &nbsp;/&nbsp; ${esc(c.keyword)}</div>
      <h3 tabindex="-1">${esc(c.heading)}</h3><p>${esc(c.need)}</p>
      <p><strong>Keputusan penulisan</strong>${esc(c.approach)}</p>
      <p><strong>Manfaat bagi pembaca</strong>${esc(c.benefit)}</p>
      <a class="under" target="_blank" rel="noopener" href="${esc(c.articleUrl)}">Baca artikel di ${name(c)} <span class="arrow" aria-hidden="true">→</span></a></div>
      <div class="figure"><button id="enlarge" aria-label="Perbesar bukti pencarian ${esc(c.keyword)}"><img src="${esc(c.proofImage)}" alt="Hasil pencarian untuk ${esc(c.keyword)}"><span>Perbesar +</span></button>
      <div class="line"><span>Dokumentasi Google</span><span>${c.rank?'Posisi saat dicatat #'+esc(c.rank):'Arsip pencarian'}</span></div></div></article>`;
    $('enlarge').onclick=()=>{
      focusBack=$('enlarge');$('proof').src=c.proofImage;$('proof').alt=c.title;$('full').href=c.proofImage;
      $('zoom').hidden=false;document.body.style.overflow='hidden';$('close').focus();
    };
    if(fromArchive){$('archive').open=false;$('panel').querySelector('h3').focus({preventScroll:true});$('cases').scrollIntoView({block:'start'})}
  }
  for(const id of ['cases','other'])$(id).onclick=e=>{const b=e.target.closest('[data-id]');if(b)showCase(+b.dataset.id,id==='other')};
  showCase(0);
  function closeZoom(){$('zoom').hidden=true;document.body.style.overflow='';if(focusBack)focusBack.focus({preventScroll:true})}
  $('close').onclick=closeZoom;
  $('zoom').onclick=e=>{if(e.target===$('zoom'))closeZoom()};
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){if(!$('zoom').hidden)closeZoom();else if($('nav').classList.contains('open')){setMenu(false);menu.focus()}}
    if(e.key==='Tab'&&!$('zoom').hidden){e.preventDefault();(document.activeElement===$('close')?$('full'):$('close')).focus()}
  });

  // Interleave both publications on the first page, keeping the order within each.
  const seq=[],cp=all.filter(a=>a.brand==='CatchPlay'),seva=all.filter(a=>a.brand==='Seva.id');
  for(let i=0;i<Math.max(seva.length,cp.length);i++){if(seva[i])seq.push(seva[i]);if(cp[i])seq.push(cp[i])}
  const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  let brand='All',page=0;
  const size=6;
  function render(){
    let words=norm($('search').value).split(' ');
    let found=seq.filter(a=>(brand==='All'||a.brand===brand)&&words.every(w=>norm([a.title,a.keyword,a.category,name(a)].join(' ')).includes(w)));
    const pages=Math.ceil(found.length/size), start=page*size;
    $('filters').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.brand===brand)));
    $('count').textContent=found.length?'Menampilkan '+(start+1)+'–'+Math.min(start+size,found.length)+' dari '+found.length+' artikel':'Tidak ada hasil. Coba kata kunci lain.';
    $('articles').innerHTML=found.slice(start,start+size).map(a=>{
      let icon=a.thumbnail?`<img loading="lazy" class="thumb" alt="" src="${esc(a.thumbnail)}">`:`<span class="thumb ${a.brand==='CatchPlay'?'cp':''}" aria-hidden="true">${a.brand==='CatchPlay'?'C+':'S'}</span>`;
      return `<a class="item" href="${esc(a.publicUrl)}" target="_blank" rel="noopener">${icon}<span><small class="tag">${name(a)} · ${esc(a.category)}</small><b>${esc(a.title)}</b></span><i><span class="arrow" aria-hidden="true">→</span></i></a>`;
    }).join('');
    $('page').textContent=pages?'Halaman '+(page+1)+' dari '+pages:'';
    $('prev').disabled=!page;$('next').disabled=page+1>=pages;
    document.querySelector('.pagination').style.display=pages>1?'flex':'none';
  }
  function filter(b,clear){brand=b;page=0;if(clear)$('search').value='';render()}
  $('search').oninput=()=>filter(brand,false);
  $('reset').onclick=()=>{filter('All',true);$('search').focus()};
  document.querySelectorAll('[data-brand]').forEach(b=>b.onclick=()=>filter(b.dataset.brand,false));
  document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter,true));
  for(const id of ['prev','next'])$(id).onclick=()=>{page+=id==='next'?1:-1;render();document.querySelector('.tools').scrollIntoView({block:'start'})};
  render();
  // Direct links to focused samples for proposals.
  function routeSamples(){
    const hash=location.hash.slice(1);
    if(hash==='seva'||hash==='catchplay'){
      filter(hash==='seva'?'Seva.id':'CatchPlay',true);
      $('library').scrollIntoView();
    } else if(hash==='transformers'||hash==='gadai-mobil'){
      showCase(hash==='transformers'?8:0);$('work').scrollIntoView();
    } else if(hash==='science'){
      $('science').querySelector('details').open=true;
      $('science').scrollIntoView();
    }
  }
  window.addEventListener('hashchange',routeSamples);
  window.addEventListener('load',routeSamples);
  function compose(){
    const service=$('pack').value,text=$('prompt').value.trim();
    const message='Halo Ilham, saya ingin mendiskusikan layanan '+service+'.'+(text?'\n\n'+text:'')+'\n\nBoleh minta estimasi biaya dan jadwal pengerjaannya?';
    $('wa').href='https://wa.me/6285822498909?text='+encodeURIComponent(message);
    $('mail').href='mailto:ramadani.ilham.chemist@gmail.com?subject='+encodeURIComponent('Permintaan penawaran — '+service)+'&body='+encodeURIComponent(message);
  }
  $('pack').onchange=compose;$('prompt').oninput=compose;
  document.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>{$('pack').value=b.dataset.pack;compose()});
  compose();
})();
