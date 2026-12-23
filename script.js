const menu=document.getElementById('menu'),nav=document.getElementById('nav');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
const links=document.querySelectorAll('#nav a');
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));}),{rootMargin:'-35% 0px -55% 0px'});
document.querySelectorAll('main section[id]').forEach(section=>observer.observe(section));
document.getElementById('year').textContent=new Date().getFullYear();
const photo=document.getElementById('photo'),placeholder=document.getElementById('placeholder');
photo.addEventListener('load',()=>{photo.style.display='block';placeholder.style.display='none';});
photo.addEventListener('error',()=>{photo.style.display='none';placeholder.style.display='flex';});
if(photo.complete&&photo.naturalWidth>0){photo.style.display='block';placeholder.style.display='none';}
const githubEvents=document.getElementById('github-events');
if(githubEvents){
  const profileUrl='https://github.com/jeathel';
  fetch('https://api.github.com/users/jeathel/events/public?per_page=5',{headers:{Accept:'application/vnd.github+json'}})
    .then(response=>{if(!response.ok)throw new Error('GitHub returned HTTP '+response.status);return response.json();})
    .then(events=>{
      if(!Array.isArray(events))throw new TypeError('GitHub returned an invalid activity list');
      if(events.length===0){
        githubEvents.innerHTML='<li class="github-activity-message">No recent public activity found.</li>';
        return;
      }
      githubEvents.replaceChildren();
      events.slice(0,5).forEach(event=>{
        const repoName=event.repo&&event.repo.name;
        if(typeof repoName!=='string'||! /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(repoName))throw new TypeError('GitHub returned an invalid repository name');
        const createdAt=new Date(event.created_at);
        if(Number.isNaN(createdAt.getTime()))throw new TypeError('GitHub returned an invalid event date');
        const item=document.createElement('li');
        const marker=document.createElement('span');
        marker.className='github-event-marker';
        marker.setAttribute('aria-hidden','true');
        marker.textContent='↗';
        const summary=document.createElement('p');
        summary.className='github-event-summary';
        let description='Activity in';
        if(event.type==='PushEvent')description='Pushed updates to';
        if(event.type==='CreateEvent'&&event.payload&&event.payload.ref_type==='branch')description='Created branch '+(event.payload.ref||'branch')+' in';
        summary.append(document.createTextNode(description+' '));
        const repositoryLink=document.createElement('a');
        repositoryLink.href='https://github.com/'+repoName;
        repositoryLink.target='_blank';
        repositoryLink.rel='noopener noreferrer';
        repositoryLink.textContent=repoName;
        summary.append(repositoryLink);
        const time=document.createElement('time');
        time.dateTime=createdAt.toISOString();
        time.textContent=createdAt.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
        item.append(marker,summary,time);
        githubEvents.append(item);
      });
    })
    .catch(error=>{
      console.error('Unable to load public GitHub activity:',error);
      const message=document.createElement('li');
      message.className='github-activity-message';
      message.append(document.createTextNode('Could not load live activity. '));
      const profileLink=document.createElement('a');
      profileLink.href=profileUrl;
      profileLink.target='_blank';
      profileLink.rel='noopener noreferrer';
      profileLink.textContent='Open your GitHub profile';
      message.append(profileLink);
      githubEvents.replaceChildren(message);
    });
}
