/* loads the home script on /en/ and /ar/, the nav and footer builder on under-construction, the shared nav and footer script on other /en pages */
(function(){var p=location.pathname.replace(/\/+$/,'/'),home=/^\/(en|ar)\/$/.test(p),s=document.createElement('script');
s.src=home?'/identity/home.js':(p==='/en/under-construction/'?'/identity/uc.js':(p.indexOf('/en/')===0?'/identity/site.js':''));if(!s.src)return;s.async=false;document.head.appendChild(s)})();
