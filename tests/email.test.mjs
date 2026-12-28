import test from 'node:test'
import assert from 'node:assert/strict'
import {resolveRoute} from '../src/case.ts'
test('Los nueve caminos del correo terminan con análisis distintos',()=>{
 const endings=new Set()
 function walk(path){const {current,entries}=resolveRoute(path,'correo');assert.equal(entries.length,path.length);if(typeof current==='string'){assert.ok(path.length<3);for(let i=0;i<3;i++)walk([...path,i])}else{for(const k of ['title','considered','review','lesson']) assert.ok(current[k]);endings.add(current.title)}}
 walk([]);assert.equal(endings.size,9)
})
