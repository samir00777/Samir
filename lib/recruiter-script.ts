export const VIEW_KEY = "view";

/**
 * Runs before the first paint, so the right view shows at once. `?view=recruiter` wins over the
 * remembered choice. CSS shows the matching half of the home page.
 */
export const recruiterViewScript = `(function(){try{var d=document.documentElement,k="${VIEW_KEY}",q=new URLSearchParams(location.search).get(k);if(q)localStorage.setItem(k,q);if((q||localStorage.getItem(k))==="recruiter")d.dataset.view="recruiter"}catch(e){}})()`;
