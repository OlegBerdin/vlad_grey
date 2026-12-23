const $=id=>document.getElementById(id)
function add(parent,tag,text){
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
}
function show(list,tracks){
  list.replaceChildren()
  tracks.forEach((s,i)=>{
    const row=add(list,'li',''),[artist,title]=s.split(' — ')
    add(row,'span',String(i+1).padStart(2,'0'))
    add(row,'b',title)
    add(row,'i',artist)
  })
  if(!tracks.length)list.textContent='Совпадений нет. Попробуйте другое название.'
}
async function start(){
  const data=location.protocol==='file:'?JSON.parse($('local').textContent):await (await fetch('data.json',{cache:'no-store'})).json()
  const {songs,bounds}=data
  document.body.style.setProperty('--logo','url('+data.logo+')')
  $('cover').src=data.hero
  $('fireworks').src=data.fireworks
  $('rutube').href=data.video
  $('clip').src=data.video.replace('/video/','/play/embed/').replace(/\/$/,'')
  window.addEventListener('blur',()=>{
    if(document.activeElement===$('clip')) $('audio').pause()
  })
  for(const [name,url] of Object.entries(data.contacts)){
    const link=add($('links'),'a',name+' ↗')
    link.href=url
    link.target='_blank'
    link.rel='noopener noreferrer'
  }
  const group=i=>i<0||i>3?songs:songs.slice(bounds[i],bounds[i+1])
  data.parties.forEach((p,i)=>{
    const button=add($('cards'),'button',''),image=add(button,'img','')
    image.alt=p.name
    image.loading=i<4?'eager':'lazy'
    image.src=p.image+'?v=2'
    button.onclick=()=>{
      $('title').textContent=p.name
      $('description').textContent=p.desc
      show($('set'),p.tracks||group(p.category))
      $('modal').showModal()
      $('modal').scrollTop=0
    }
  })
  $('close').onclick=()=>$('modal').close()
  let category=-1,limit=10
  const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'')
  function render(){
    const tracks=group(category).filter(s=>norm(s).includes(norm($('search').value)))
    show($('results'),tracks.slice(0,limit))
    document.querySelector('em').textContent=tracks.length
    $('more').style.display=tracks.length>limit?'inline-block':'none'
    Array.from($('tabs').children).forEach((el,i)=>el.setAttribute('aria-pressed',category===i-1))
  }
  ;['Все','Зажигательные','Ритмичные','Баллады и медляки','Пикантные'].forEach((name,i)=>{
    add($('tabs'),'button',name).onclick=()=>{category=i-1;limit=10;render()}
  })
  $('search').oninput=()=>{limit=10;render()}
  $('more').onclick=()=>{limit+=30;render()}
  render()
  $('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
  $('nav').onclick=()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}
  const audio=$('audio')
  audio.src=data.audio
  $('play').onclick=async()=>{
    if(!audio.paused)return audio.pause()
    try{await audio.play()}catch{location.href=data.audio}
  }
  audio.onplay=audio.onpause=()=>{
    $('play').textContent=audio.paused?'▶':'Ⅱ'
    $('play').ariaLabel=audio.paused?'Слушать запись':'Пауза'
  }
  $('seek').oninput=()=>{if(audio.duration)audio.currentTime=audio.duration*$('seek').value/100}
  audio.ontimeupdate=()=>{
    $('seek').value=audio.currentTime/audio.duration*100||0
    $('clock').textContent=Math.floor(audio.currentTime/60)+':'+String(Math.floor(audio.currentTime%60)).padStart(2,'0')
  }
}
start()
