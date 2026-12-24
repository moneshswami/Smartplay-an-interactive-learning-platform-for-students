import React, {useSyncExternalStore} from "react";
import "./bootstrap-navigation.css";
import "./navigation.css";

export const routes = {"Learning Hub":"dashboard","Study Material":"study","Practice Tests":"practice",Progress:"results",Exams:"exams",Lessons:"lessons","Game Zone":"games","Study Rooms":"rooms",Plans:"plans"};
const path = slug => "/app/" + slug;
const changed = () => window.dispatchEvent(new Event("smartplay-route"));
const subscribe = fn => {
  window.addEventListener("popstate", fn);
  window.addEventListener("smartplay-route", fn);
  return () => { window.removeEventListener("popstate",fn); window.removeEventListener("smartplay-route",fn); };
};
export function useLocation() {
  return useSyncExternalStore(subscribe, () => location.pathname + location.search);
}
export function enter(url, replace=false) {
  const current=history.state?.sp;
  if (url===location.pathname+location.search && current?.series) return;
  if (!replace && current) remember({scroll:window.scrollY});
  const index=(current?.index ?? 0)+(replace?0:1);
  const series=current?.series || crypto.randomUUID();
  const entry={index,series,scroll:0,fromStudy:location.pathname==="/app/study" && !replace};
  if(replace) history.replaceState({sp:entry},"",url);
  else history.pushState({sp:entry},"",url);
  if (!replace || !current) sessionStorage.setItem("sp-nav:"+series,String(index));
  changed();
}
export function remember(values) {
  history.replaceState({...history.state,sp:{...history.state?.sp,...values}},"");
}
export function locationFor(page) {return path(routes[page]||"dashboard");}
export function Navigation({label,chapter}) {
  const entry=history.state?.sp;
  const last=Number(sessionStorage.getItem("sp-nav:"+entry?.series)||0);
  return <nav className="sp-navigation" aria-label="Page navigation">
    <button className="btn btn-outline-secondary" disabled={!entry?.index} onClick={()=>history.back()}>Back</button>
    <button className="btn btn-outline-secondary" disabled={!Number.isInteger(entry?.index) || entry.index>=last} onClick={()=>history.forward()}>Forward</button>
    <ol className="breadcrumb"><li className="breadcrumb-item">SmartPlay</li><li className="breadcrumb-item" aria-current={chapter?undefined:"page"}>{label}</li>{chapter && <li className="breadcrumb-item" aria-current="page">Chapter</li>}</ol>
  </nav>;
}
