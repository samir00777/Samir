export const VIEW_KEY = "view";

/**
 * Runs before the first paint. It shows the Recruiter view when the address or the remembered
 * choice asks for it, and marks the first page of a session, which is the only one that plays
 * the opening motion.
 */
export const earlyScript = `(function(){var d=document.documentElement;try{var k="${VIEW_KEY}",q=new URLSearchParams(location.search).get(k);if(q)localStorage.setItem(k,q);if((q||localStorage.getItem(k))==="recruiter")d.dataset.view="recruiter"}catch(e){}try{if(!sessionStorage.getItem("seen")){sessionStorage.setItem("seen","1");d.dataset.intro=""}}catch(e){}})()`;
