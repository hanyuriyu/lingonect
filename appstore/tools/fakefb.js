if (!window.firebase) (function(){
  const FIX = () => window.__FIX || {};
  const ts = d => ({ toDate:()=>d, toMillis:()=>d.getTime(), seconds: Math.floor(d.getTime()/1000) });
  const user = { uid:"demo", email:"alex@example.com", emailVerified:true, isAnonymous:false, displayName:"Alex",
    metadata:{ creationTime:"Mon, 01 Sep 2025 10:00:00 GMT" }, providerData:[{providerId:"apple.com"}],
    getIdToken:()=>Promise.resolve("t"), getIdTokenResult:()=>Promise.resolve({claims:{}}), reload:()=>Promise.resolve() };
  const auth = { currentUser:user,
    onAuthStateChanged(cb){ setTimeout(()=>cb(user),0); return ()=>{}; },
    onIdTokenChanged(cb){ setTimeout(()=>cb(user),0); return ()=>{}; },
    signOut:()=>Promise.resolve(), setPersistence:()=>Promise.resolve(), signInAnonymously:()=>Promise.resolve({user}),
    useDeviceLanguage(){}, getRedirectResult:()=>Promise.resolve({}) };
  function snapDoc(path, data){ const id = path.split("/").pop(); return { id, exists: data!==undefined, data:()=>data, get:k=>data&&data[k], ref:mkRef(path) }; }
  function mkRef(path){
    const r = {
      path, id: path.split("/").pop(),
      collection:n=>mkRef(path?path+"/"+n:n), doc:n=>mkRef(path+"/"+(n||("auto"+Math.random().toString(36).slice(2)))),
      where:()=>r, orderBy:()=>r, limit:()=>r, limitToLast:()=>r, startAfter:()=>r, endBefore:()=>r, startAt:()=>r,
      async get(){ return r._snap(); },
      _snap(){
        const f = FIX(); const segs = path.split("/").length;
        if (segs % 2 === 0) return snapDoc(path, f[path]);
        const docs = Object.keys(f).filter(k => k.startsWith(path+"/") && k.split("/").length === segs+1).map(k=>snapDoc(k,f[k]));
        return { docs, size:docs.length, empty:!docs.length, forEach:fn=>docs.forEach(fn), docChanges:()=>docs.map(d=>({type:"added",doc:d})) };
      },
      onSnapshot(a,b){ const cb = typeof a==="function"?a:b; setTimeout(()=>cb(r._snap()),0); return ()=>{}; },
      set:()=>Promise.resolve(), update:()=>Promise.resolve(), delete:()=>Promise.resolve(),
      add:()=>Promise.resolve(mkRef(path+"/new")),
      // rtdb-ish
      on(ev,cb){ setTimeout(()=>cb({val:()=>FIX()["rtdb:"+path]||null, forEach:()=>{} , exists:()=>false}),0); }, off(){}, once:()=>Promise.resolve({val:()=>null,exists:()=>false}),
      child:n=>mkRef(path+"/"+n), push:()=>mkRef(path+"/p"), onDisconnect:()=>({set:()=>Promise.resolve(),remove:()=>Promise.resolve(),update:()=>Promise.resolve()}),
      remove:()=>Promise.resolve(), orderByChild:()=>r, equalTo:()=>r, limitToFirst:()=>r
    };
    return r;
  }
  const db = Object.assign(mkRef(""), { batch:()=>({set(){},update(){},delete(){},commit:()=>Promise.resolve()}), runTransaction:async fn=>fn({get:x=>x.get(),set(){},update(){}}), enablePersistence:()=>Promise.resolve(), settings(){} , ref:p=>mkRef(p||"") });
  const firestore = Object.assign(()=>db, { FieldValue:{ serverTimestamp:()=>ts(new Date()), increment:n=>n, arrayUnion:(...a)=>a, arrayRemove:()=>[], delete:()=>null },
    Timestamp:{ now:()=>ts(new Date()), fromDate:ts, fromMillis:m=>ts(new Date(m)) } });
  const authFn = Object.assign(()=>auth, { GoogleAuthProvider:function(){this.addScope=()=>{};this.setCustomParameters=()=>{}}, OAuthProvider:function(){this.addScope=()=>{};this.setCustomParameters=()=>{}}, EmailAuthProvider:{credential:()=>({})}, Auth:{Persistence:{LOCAL:"local",SESSION:"session"}} });
  window.firebase = { apps:[], initializeApp(){ this.apps.push({}); return {}; }, app:()=>({}), auth:authFn, firestore, database:Object.assign(()=>db,{ServerValue:{TIMESTAMP:Date.now()}}) };
})();
