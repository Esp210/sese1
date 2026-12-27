(() => {
  const initial = Array.isArray(window.GENSPICY_INITIAL) ? window.GENSPICY_INITIAL : [];
  const filterExtras = Array.isArray(window.GENSPICY_FILTER_EXTRA) ? window.GENSPICY_FILTER_EXTRA : [];
  const filterSets = window.GENSPICY_FILTER_SETS || {};
  const staticItems = [...initial,...filterExtras];
  const staticById = new Map(staticItems.map(item=>[String(item.id),item]));
  const total = Number(window.GENSPICY_TOTAL) || 9714;
  const pageSize = 30, totalPages = Math.ceil(total / pageSize);
  const state = {page:1, view:'explore', filter:'Trending', query:'', category:'All', draftCategory:'All', categoryOpen:false, categoryExpanded:false, favoriteOnly:false, items:initial, serverFiltered:false};
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const columns=$('#waterfall-columns'), dialog=$('#media-dialog'), categoryDropdown=$('#category-dropdown'), signupDialog=$('#signup-dialog');
  const mainCategories=['All','Couple','Bedroom','Non Pov','Heterosexual','Tits','Pussy','Naked','Penetration','Pov','Blowjob','Solo','Big Cock','Doggy','Ass','Face Cam','Cumshot','Public','Missionary','Lingerie','Handjob','Bukkake','Cowgirl','Asshole','Bikini','Dress','Deepthroat','Undress','Anal','Interracial','Legs Up','Nipple','Bbc','Ffm','Masturbation','Reverse Cowgirl','Uniform','Mmf','Close Up','Lesbian','Tongue','Orgy','Standing','Sex Toy','Shower','Spooning','Cunnilingus','Titjob','Big Booty','Butterfly','Car','Bondage','Creampie','Grind'];
  const normalizeText=value=>String(value||'').trim().toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ');
  function normalize(x) { return x.title ? x : ({id:x.id,title:x.template_name,type:x.output_type,duration:x.duration,tags:x.card_tags||[],categories:x.tags||[],cover:x.cover_url,coverVideo:(x.cover_medias||{}).cover_video||'',media:x.output_media,premium:!!x.vip_only,new:!!x.new,width:(x.content_info||{}).width,height:(x.content_info||{}).height,creator:x.user_name||'',inputMedias:x.input_medias||[],created:x.create_time,updated:x.update_time,sortWeight:x.sort_weight,favorited:!!x.is_favorited}); }
  function esc(v) { return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function tagKey(tag) {
    const value=String(tag||'').trim().toLowerCase().replace(/[_-]+/g,' ');
    return ({'free trial':'free-trial','dirty talk':'dirty-talk','custom prompt':'custom-prompt','premium':'premium','drama · 30s':'drama-30s','drama pro · 60s':'drama-60s','video+audio':'video-audio'})[value]||(/^\d+s$/.test(value)?'duration':value.replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
  }
  function tagLabel(tag,key) { return ({'free-trial':'Free Trial','dirty-talk':'Dirty Talk','custom-prompt':'Custom Prompt','premium':'Premium','taboo':'TABOO','drama-30s':'Drama','drama-60s':'Drama Pro'})[key]||tag; }
  function renderTags(tags) {
    const icons={'premium':'assets/tag-premium.webp','dirty-talk':'assets/tag-dirty-talk.webp','custom-prompt':'assets/tag-custom-prompt.webp','drama-30s':'assets/tag-drama-30s.webp','drama-60s':'assets/tag-drama-60s.webp'};
    return tags.filter(tag=>String(tag).trim()&&String(tag).trim().toLowerCase()!=='new').map(tag=>{
      const key=tagKey(tag), label=tagLabel(tag,key), icon=icons[key];
      if(key==='premium'||key==='dirty-talk'||key==='custom-prompt') return `<span class="new-home-template-tags__tag new-home-template-tags__tag--${key}"><span class="new-home-template-tags__icon-pill-placeholder" aria-hidden="true"></span>${icon?`<img class="new-home-template-tags__icon new-home-template-tags__icon--${key}" src="${icon}" alt="">`:''}<span class="new-home-template-tags__icon-pill"><span class="new-home-template-tags__label">${esc(label)}</span></span></span>`;
      if(key==='drama-30s'||key==='drama-60s') return `<span class="new-home-template-tags__tag new-home-template-tags__tag--${key}"><span class="new-home-template-tags__drama-icon-placeholder" aria-hidden="true"></span><img class="new-home-template-tags__icon new-home-template-tags__icon--${key}" src="${icon}" alt=""><span class="new-home-template-tags__drama-pill"><span class="new-home-template-tags__label">${esc(label)}</span></span></span>`;
      return `<span class="new-home-template-tags__tag new-home-template-tags__tag--${key}"><span class="new-home-template-tags__label">${esc(label)}</span></span>`;
    }).join('');
  }
  function isDrama(item) { return (item.tags||[]).some(tag=>/^drama(?:\s|·)/i.test(String(tag).trim())); }
  function syncUrl() { const u=new URL(location.href);u.searchParams.set('page',state.page);state.query?u.searchParams.set('q',state.query):u.searchParams.delete('q');state.category!=='All'?u.searchParams.set('tag',state.category):u.searchParams.delete('tag');state.filter!=='Trending'?u.searchParams.set('filter',state.filter):u.searchParams.delete('filter');state.view==='explore'?u.searchParams.delete('view'):u.searchParams.set('view',state.view);history.replaceState({},'',u); }
  function readUrl() { const u=new URL(location.href);state.page=Math.max(1,Math.min(totalPages,Number(u.searchParams.get('page'))||1));state.query=u.searchParams.get('q')||'';state.view=u.searchParams.get('view')||'explore';state.category=u.searchParams.get('tag')||'All';state.draftCategory=state.category;state.filter=u.searchParams.get('filter')||'Trending';$('#search-input').value=state.query;renderCategoryOptions(); }
  function categoryExtras() {
    const existing=new Set(mainCategories.map(normalizeText));
    return [...new Set(staticItems.flatMap(item=>item.categories||[]).map(value=>String(value).trim()).filter(Boolean))].filter(value=>!existing.has(normalizeText(value)));
  }
  const extraCategories=categoryExtras();
  function renderCategoryOptions() {
    const options=state.categoryExpanded?[...mainCategories,...extraCategories]:mainCategories;
    const groups=[];for(let i=0;i<options.length;i+=21)groups.push(options.slice(i,i+21));
    $('#category-list').innerHTML=groups.map(group=>`<div class="category-dropdown__row">${group.map(name=>`<button type="button" class="category-dropdown__option ${normalizeText(name)===normalizeText(state.draftCategory)?'is-active':''}" data-category="${esc(name)}" aria-pressed="${normalizeText(name)===normalizeText(state.draftCategory)}">${esc(name)}</button>`).join('')}</div>`).join('');
  }
  function setCategoryDropdown(open) {
    state.categoryOpen=open;categoryDropdown.hidden=!open;$('#category-filter').classList.toggle('is-open',open);$('.menu-page__filter-chevron',$('#category-filter')).classList.toggle('is-open',open);$('#category-filter').setAttribute('aria-expanded',String(open));
  }
  const thumbMap=window.GENSPICY_THUMBS||{};
  const thumb=url=>thumbMap[url]||url;
  function card(item,index,initialCount) {
    const w=Number(item.width)||480,h=Number(item.height)||720,drama=isDrama(item),video=!drama?(item.coverVideo||(item.type==='video'?item.media:'')):'';
    const ratio=drama?'2/3':String(Math.max(w/h,9/16));
    const inputs=(item.inputMedias||[]).filter(media=>media&&media.url&&(!media.type||media.type==='image'));
    const tags=renderTags(item.tags||[]);
    return `<article class="waterfall__card${drama?' waterfall__card--drama':''}" data-card-id="${esc(item.id)}" style="--waterfall-card-aspect-ratio:${ratio}" tabindex="0" role="button" aria-label="${esc(item.title)}">
      <div class="${video?'waterfall__video-frame':'waterfall__media-frame'}"><img class="waterfall__media waterfall__poster" src="${esc(thumb(item.cover))}" alt="${esc(item.title)}" loading="${index<initialCount?'eager':'lazy'}" fetchpriority="${index<initialCount?'high':'low'}" decoding="async">${video?`<video class="waterfall__media waterfall__video" data-video-src="${esc(video)}" poster="${esc(thumb(item.cover))}" muted playsinline loop preload="none"></video>`:''}</div>
      ${inputs.length?`<div class="waterfall__creator-box" aria-hidden="true">${inputs.map((media,i)=>`<div class="waterfall__creator-mark"><span class="waterfall__cover-frame"><img class="cover-img" src="${esc(thumb(media.url))}" alt="" loading="lazy" fetchpriority="low" decoding="async"></span>${inputs.length>1?`<div class="cover-num">${i+1}</div>`:''}</div>`).join('')}</div>`:''}
      <div class="waterfall__details">${drama?'':`<p class="waterfall__title">${esc(item.title)}</p><p class="waterfall__creator">@${esc(item.creator||'')}</p>`}${tags?`<div class="new-home-template-tags">${tags}</div>`:''}</div>
      ${item.new?'<span class="waterfall__new-tag"><span class="waterfall__new-tag-label">New</span></span>':''}
      </article>`;
  }
  function visibleItems() {
    let items=state.items.slice();
    if(state.query)items=items.filter(x=>`${x.title} ${(x.tags||[]).join(' ')}`.toLowerCase().includes(state.query.toLowerCase()));
    if(state.category!=='All'){
      const needle=normalizeText(state.category);
      items=items.filter(x=>[...(x.categories||[]),...(x.tags||[])].some(tag=>normalizeText(tag)===needle)||normalizeText(x.title).includes(needle));
    }
    if(state.favoriteOnly||state.view==='collection')items=items.filter(x=>x.favorited);
    if(state.view==='drama')items=items.filter(x=>(x.tags||[]).some(t=>/drama/i.test(t)));
    const categoryText=x=>[...(x.categories||[]),...(x.tags||[])].map(normalizeText).join(' ');
    if(state.filter==='Picture')items=items.filter(x=>x.type==='image'||categoryText(x).includes('picture'));
    else if(['Talk','Blend','Premium'].includes(state.filter))items=items.filter(x=>categoryText(x).includes(normalizeText(state.filter)));
    else if(state.filter==='New')items.sort((a,b)=>Date.parse(b.created||b.updated||0)-Date.parse(a.created||a.updated||0));
    else if(state.filter==='Top rated')items.sort((a,b)=>Number(b.sortWeight||0)-Number(a.sortWeight||0));
    else if(state.filter==='Most favorated')items.sort((a,b)=>Date.parse(a.created||0)-Date.parse(b.created||0));
    return items;
  }
  function renderPages() {
    const nums=[...new Set([1,state.page-1,state.page,state.page+1,state.page+2,state.page+3,totalPages].filter(n=>n>=1&&n<=totalPages))].sort((a,b)=>a-b);
    $('#page-numbers').innerHTML=nums.map(n=>`<a class="home-pagination__page ${n===state.page?'home-pagination__page--active':''}" href="?page=${n}" data-page="${n}">${n}</a>`).join('');
    const prev=$('#prev-page'),next=$('#next-page');prev.disabled=state.page===1;prev.classList.toggle('home-pagination__arrow--disabled',prev.disabled);next.disabled=state.page===totalPages;next.classList.toggle('home-pagination__arrow--disabled',next.disabled);$('#page-input').value=state.page;
  }
  function render() {
    const items=visibleItems(),count=innerWidth>=1280?5:innerWidth>=1024?4:innerWidth>=768?3:2,cols=Array.from({length:count},()=>[]);
    items.forEach((item,i)=>cols[i%count].push({item,index:i}));columns.innerHTML=cols.map(col=>`<div class="waterfall__column">${col.map(({item,index})=>card(item,index,count)).join('')}</div>`).join('');
    observePreviewVideos();
    renderPages();syncUrl();$$('.menu-page__tab').forEach(a=>a.classList.toggle('is-active',a.dataset.view===state.view));$$('.menu-page__filter-sort').forEach(b=>b.classList.toggle('is-active',b.dataset.filter===state.filter));$('#category-filter span').textContent=state.category;$('#favorite-filter').setAttribute('aria-pressed',String(state.favoriteOnly));
  }
  async function loadPage() {
    state.serverFiltered=false;
    state.items=staticItems.slice();
    const matching=visibleItems();
    state.page=Math.max(1,Math.min(state.page,Math.max(1,Math.ceil(matching.length/pageSize))));
    state.items=matching.slice((state.page-1)*pageSize,state.page*pageSize);
    render();
  }
  function showCard(item) {
    if(!item)return;$('#dialog-title').textContent=item.title||'';$('#dialog-tags').textContent=[...(item.tags||[]),item.duration?`${item.duration}s`:'' ].filter(Boolean).join(' · ');
    const video=item.coverVideo||(item.type==='video'?item.media:'');
    $('#dialog-media').innerHTML=video?`<video controls autoplay muted playsinline preload="metadata" poster="${esc(thumb(item.cover))}" src="${esc(video)}"></video>`:`<img src="${esc(item.cover)}" alt="${esc(item.title)}">`;
    const link=$('#media-link');link.href=video||item.cover||'#';link.textContent=video?'Open saved video ↗':'Open saved image ↗';
    $$('.waterfall__video',columns).forEach(v=>v.pause());dialog.showModal();
  }
  document.addEventListener('click',e=>{
    if(state.categoryOpen&&!e.target.closest('#category-dropdown')&&!e.target.closest('#category-filter'))setCategoryDropdown(false);
    if(e.target.closest('#category-filter')){state.draftCategory=state.category;state.categoryExpanded=false;renderCategoryOptions();setCategoryDropdown(!state.categoryOpen);return;}
    const category=e.target.closest('[data-category]');if(category){state.draftCategory=category.dataset.category;renderCategoryOptions();return;}
    if(e.target.closest('#category-more')){state.categoryExpanded=!state.categoryExpanded;$('#category-more').setAttribute('aria-expanded',String(state.categoryExpanded));$('#category-more').innerHTML=`${state.categoryExpanded?'See less':'See more'} <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;renderCategoryOptions();return;}
    if(e.target.closest('#category-show')){state.category=state.draftCategory;state.page=1;setCategoryDropdown(false);loadPage();return;}
    if(e.target.closest('#join-free-trigger')){if(!signupDialog.open)signupDialog.showModal();return;}
    if(e.target.closest('#signup-close')||e.target===signupDialog){signupDialog.close();return;}
    const f=e.target.closest('[data-filter]');if(f){state.filter=f.dataset.filter;state.page=1;loadPage();return;}
    const pg=e.target.closest('[data-page]');if(pg){e.preventDefault();state.page=Number(pg.dataset.page);loadPage();scrollTo({top:0,behavior:'smooth'});return;}
    if(e.target.closest('#prev-page')){state.page=Math.max(1,state.page-1);loadPage();return;}if(e.target.closest('#next-page')){state.page=Math.min(totalPages,state.page+1);loadPage();return;}
    const c=e.target.closest('[data-card-id]');if(c){showCard(state.items.find(x=>x.id===c.dataset.cardId));return;}
    if(e.target.closest('#dialog-close')){dialog.close();$('#dialog-media').replaceChildren();return;}
    if(e.target.closest('#favorite-filter')){state.favoriteOnly=!state.favoriteOnly;render();return;}
  });
  $('#search-input').addEventListener('input',e=>{clearTimeout(searchTimer);state.query=e.target.value;state.page=1;searchTimer=setTimeout(loadPage,250)});
  $('#jump-form').addEventListener('submit',e=>{e.preventDefault();state.page=Math.max(1,Math.min(totalPages,Number($('#page-input').value)||1));loadPage()});
  $('#signup-email').addEventListener('input',e=>$('#signup-continue').disabled=!e.target.validity.valid);
  $('#signup-form').addEventListener('submit',e=>{e.preventDefault();alert('Registration is unavailable in this static archive.');});
  $('.signup-modal__google').addEventListener('click',()=>{alert('Registration is unavailable in this static archive.');});
  function playPreview(video){
    if(dialog.open||document.hidden)return;
    video.muted=true;
    if(!video.getAttribute('src')){video.src=video.dataset.videoSrc;video.load();}
    video.play().catch(()=>{});
  }
  const previewObserver='IntersectionObserver'in window?new IntersectionObserver(entries=>entries.forEach(entry=>{
    const video=$('.waterfall__video',entry.target);if(!video)return;
    if(entry.isIntersecting&&entry.intersectionRatio>=0.1)playPreview(video);
    else video.pause();
  }),{rootMargin:'0px',threshold:0.1}):null;
  function observePreviewVideos(){
    const videos=$$('.waterfall__video',columns);
    if(previewObserver)previewObserver.disconnect();
    videos.forEach(video=>{
      const card=video.closest('.waterfall__card');
      if(!video.dataset.previewEvents){
        video.dataset.previewEvents='1';
        video.addEventListener('playing',()=>card.classList.add('is-playing'));
        for(const event of ['pause','error','ended'])video.addEventListener(event,()=>card.classList.remove('is-playing'));
      }
      if(previewObserver)previewObserver.observe(card);
      else if(card.getBoundingClientRect().top<innerHeight&&card.getBoundingClientRect().bottom>0)playPreview(video);
    });
  }
  dialog.addEventListener('close',()=>{$('#dialog-media').replaceChildren();observePreviewVideos();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)$$('.waterfall__video',columns).forEach(v=>v.pause());else observePreviewVideos();});
  renderCategoryOptions();
  columns.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-card-id]')){e.preventDefault();showCard(state.items.find(x=>x.id===e.target.dataset.cardId));}});
  dialog.addEventListener('click',e=>{if(e.target===dialog){dialog.close();$('#dialog-media').replaceChildren();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.categoryOpen)setCategoryDropdown(false);if(e.key==='Escape'&&dialog.open)$('#dialog-media').replaceChildren();if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search-input').focus();}});
  readUrl();loadPage();
})();
