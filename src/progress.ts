import {useState} from 'react'
export type Progress={bones:Record<string,{c:number;w:number}>;days:string[];recent:string[];started:number;finished:number}
const empty:Progress={bones:{},days:[],recent:[],started:0,finished:0},K='osteon-v1'
export const day=(d=new Date())=>d.toLocaleDateString('sv')
export function streak(days:string[]){const d=new Date();if(!days.includes(day(d)))d.setDate(d.getDate()-1);let n=0;while(days.includes(day(d))){n++;d.setDate(d.getDate()-1)}return n}
export function useProgress(){
 const [p,set]=useState<Progress>(()=>{try{return {...empty,...JSON.parse(localStorage.getItem(K)||'{}')}}catch{return empty}})
 const save=(f:(p:Progress)=>Progress)=>set(o=>{const n=f(o);try{localStorage.setItem(K,JSON.stringify(n))}catch{}return n})
 const touch=(o:Progress,key:string)=>({...o,days:[...new Set([...o.days,day()])],recent:[key,...o.recent.filter(k=>k!==key)].slice(0,10)})
 return {p,study:(k:string)=>save(o=>touch(o,k)),
  answer:(k:string,ok:boolean)=>save(o=>{const s=o.bones[k]??{c:0,w:0};return touch({...o,bones:{...o.bones,[k]:{c:s.c+ +ok,w:s.w+ +!ok}}},k)}),
  start:()=>save(o=>({...o,started:o.started+1})),finish:()=>save(o=>({...o,finished:o.finished+1})),reset:()=>save(()=>empty)}
}
