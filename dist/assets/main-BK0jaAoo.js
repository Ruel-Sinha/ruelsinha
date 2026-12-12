import{c as h,S as u,r as s,i as d,u as l,j as t,P as m,B as f,a as x}from"./Page-DDLtxsQq.js";/**
 * @license lucide-react v0.523.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]],y=h("arrow-right",p);/**
 * @license lucide-react v0.523.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E=[["path",{d:"M9 18V5l12-2v13",key:"1jmyc2"}],["circle",{cx:"6",cy:"18",r:"3",key:"fqmcym"}],["circle",{cx:"18",cy:"16",r:"3",key:"1hluhg"}]],w=h("music",E),i=u.map(e=>e.id);function g(e){const[o,n]=s.useState(e);return s.useEffect(()=>{const c=new IntersectionObserver(r=>r.forEach(a=>a.isIntersecting&&n(a.target.id)),{rootMargin:"-30% 0px -70% 0px"});return i.forEach(r=>c.observe(document.getElementById(r))),()=>c.disconnect()},[]),o}function v(){const[e]=s.useState(()=>d(i));s.useEffect(()=>{e!=="about"&&document.getElementById(e).scrollIntoView({behavior:"instant"})},[e]),s.useEffect(()=>{const n=()=>{const c=d(i);window.location.hash&&document.getElementById(c).scrollIntoView()};return window.addEventListener("hashchange",n),()=>window.removeEventListener("hashchange",n)},[]);const o=g(e);return s.useEffect(()=>{window.history.replaceState(null,"",l(o))},[o]),t.jsxs(m,{active:o,children:[u.map(({Component:n,...c})=>t.jsx(n,{...c},c.id)),t.jsx("div",{className:"flex justify-center px-4 pb-4",children:t.jsxs("a",{href:"/music/",className:f,children:[t.jsx(w,{className:"h-5 w-5"}),"Music",t.jsx(y,{className:"h-5 w-5"})]})})]})}x.createRoot(document.getElementById("root")).render(t.jsx(s.StrictMode,{children:t.jsx(v,{})}));
