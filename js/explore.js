const modelLinks=[...document.querySelectorAll('.model-nav a')];
const sections=[...document.querySelectorAll('.model-showcase')];
function highlightModel(){let active=sections[0]; for(const section of sections){if(section.getBoundingClientRect().top<220) active=section;} modelLinks.forEach(link=>{const selected=link.hash==='#'+active.id;link.classList.toggle('active',selected);if(selected)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}
window.addEventListener('scroll',highlightModel,{passive:true});highlightModel();
