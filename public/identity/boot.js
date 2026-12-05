/* loads the home bundle on /en/ and the shared bundle on the other English pages */
(function(){var p=location.pathname.replace(/\/+$/,'/'),s=document.createElement('script');
s.src=/^\/en\/$/.test(p)?'/identity/home.js':(p.indexOf('/en/')===0?'/identity/site.js':'');if(!s.src)return;s.async=false;document.head.appendChild(s)})();
