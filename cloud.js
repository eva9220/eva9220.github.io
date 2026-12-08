// 初晴之森共用雲端層：Google 登入 + 成員名單權限 + Firestore 資料
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, collection, doc, getDoc, getDocs, addDoc, setDoc, deleteDoc, onSnapshot, query, where
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyCar-w8B5h769FfIczVbQeQTosws9kyR8A",
  authDomain: "sunny-forest.firebaseapp.com",
  projectId: "sunny-forest",
  storageBucket: "sunny-forest.firebasestorage.app",
  messagingSenderId: "981586744223",
  appId: "1:981586744223:web:97e0ddd869f1e36e1123aa"
});
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

let started = false;

function panel() {
  let el = document.getElementById("sf-gate");
  if (!el) {
    el = document.createElement("div");
    el.id = "sf-gate";
    el.style.cssText = "position:fixed;inset:0;z-index:99999;background:#fbf6ef;color:#4d4a47;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font:16px/1.7 'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif";
    document.body.appendChild(el);
  }
  el.replaceChildren();
  el.style.display = "flex";
  return el;
}
function hidePanel() {
  const el = document.getElementById("sf-gate");
  if (el) el.style.display = "none";
}
function line(text, strong) {
  const p = document.createElement("p");
  p.style.margin = "6px 0";
  if (strong) { p.style.fontSize = "20px"; p.style.fontWeight = "700"; }
  p.textContent = text;
  return p;
}
function button(text, fn) {
  const b = document.createElement("button");
  b.textContent = text;
  b.style.cssText = "margin-top:18px;border:0;border-radius:999px;padding:12px 26px;font:inherit;font-size:16px;background:#86ab98;color:#fff;cursor:pointer";
  b.onclick = fn;
  return b;
}
async function login() {
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    if (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request") return;
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") {
      return signInWithRedirect(auth, provider);
    }
    alert("登入失敗：" + (e.message || e.code));
  }
}
function showLogin() {
  const el = panel();
  el.append(
    line((document.title.split("｜")[0] || "初晴之森"), true),
    line("請使用 Google 帳號登入。"),
    line("只有管理者加入名單的成員能使用。"),
    button("使用 Google 登入", login)
  );
}
function showDenied(email) {
  const el = panel();
  el.append(
    line("尚未開通使用權限", true),
    line("帳號 " + (email || "（無）") + " 不在成員名單內。"),
    line("請聯絡管理者加入名單，或換一個帳號登入。"),
    button("換一個帳號", () => signOut(auth))
  );
}

// 只有名單內（members 集合裡有該信箱）的人才會進入頁面
function gate(onAllowed) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) return showLogin();
    const email = (user.email || "").toLowerCase();
    let role = null;
    try {
      const m = await getDoc(doc(db, "members", email));
      if (m.exists()) role = m.data().role || "staff";
    } catch (e) {
      role = null;
    }
    if (!role) return showDenied(email);
    hidePanel();
    if (!started) {
      started = true;
      onAllowed({ email, role, admin: role === "admin" });
    }
  });
}

const safe = (p) => p.catch((e) => {
  console.error(e);
  alert("儲存失敗，請確認網路連線，或聯絡管理者確認您的權限");
});
const onErr = (e) => console.error(e);

export const SF = {
  gate,
  watch(name, cb) {
    return onSnapshot(collection(db, name),
      (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })), snap.metadata.hasPendingWrites),
      onErr);
  },
  watchDoc(name, id, cb) {
    return onSnapshot(doc(db, name, id),
      (snap) => cb(snap.exists() ? snap.data() : null, snap.metadata.hasPendingWrites),
      onErr);
  },
  // 依欄位值篩選（例如只看自己的假單）；Firestore 規則也會限制可讀範圍
  watchWhere(name, field, value, cb) {
    return onSnapshot(query(collection(db, name), where(field, "==", value)),
      (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })), snap.metadata.hasPendingWrites),
      onErr);
  },
  add: (name, data) => safe(addDoc(collection(db, name), data)),
  addStrict: (name, data) => addDoc(collection(db, name), data),
  set: (name, id, data) => safe(setDoc(doc(db, name, id), data)),
  remove: (name, id) => safe(deleteDoc(doc(db, name, id))),
  logout: () => signOut(auth)
};

// ===== 主網站用：與 localStorage 相同的介面，資料實際存在雲端 =====
const CHUNK = 250000;   // 每段字數上限，確保單一文件不超過 Firestore 的 1MB
const cache = {};       // key -> 字串（同步讀取用）
const nChunks = {};     // key -> 目前存成幾段
let queue = Promise.resolve();
const enqueue = (fn) => { queue = queue.then(fn).catch((e) => console.error(e)); return queue; };

function splitChunks(s) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    let end = Math.min(i + CHUNK, s.length);
    const code = s.charCodeAt(end - 1);
    if (end < s.length && code >= 0xD800 && code <= 0xDBFF) end -= 1; // 不切斷中間的字元
    out.push(s.slice(i, end));
    i = end;
  }
  return out.length ? out : [""];
}

async function persist(key) {
  const enc = encodeURIComponent(key);
  const old = nChunks[key] || 0;
  if (!Object.prototype.hasOwnProperty.call(cache, key)) {
    for (let i = 0; i < old; i++) await deleteDoc(doc(db, "kv", enc + "#" + i));
    await deleteDoc(doc(db, "kv", enc));
    delete nChunks[key];
    return;
  }
  const parts = splitChunks(cache[key]);
  for (let i = 0; i < parts.length; i++) await setDoc(doc(db, "kv", enc + "#" + i), { d: parts[i] });
  await setDoc(doc(db, "kv", enc), { n: parts.length });
  for (let i = parts.length; i < old; i++) await deleteDoc(doc(db, "kv", enc + "#" + i));
  nChunks[key] = parts.length;
}

// 即時同步：第一次讀完全部資料後，繼續聽雲端的變化（別台裝置改了，這台馬上更新）
function kvSave(k) {
  pendingKV[k] = (pendingKV[k] || 0) + 1;
  enqueue(() => persist(k).catch(kvErr).finally(() => { if (!--pendingKV[k]) delete pendingKV[k]; }));
}
const kvMeta = {}, kvParts = {}, pendingKV = {};
const KVW = new Set();   // 要通知的頁面（window）
function kvNotify(keys) {
  KVW.forEach((w) => {
    try {
      if (w.closed) { KVW.delete(w); return; }
      w.dispatchEvent(new w.CustomEvent("kvchange", { detail: keys }));
      // 頁面自己不會即時更新、而且用到被改的資料：提示重新整理
      if (!w.__kvLive && w.__kvRead && keys.some((k) => w.__kvRead.has(k))) kvBanner(w);
    }
    catch (e) { KVW.delete(w); }
  });
}
function kvBanner(w) {
  const d = w.document;
  if (!d || !d.body || d.getElementById("kvsync")) return;
  const b = d.createElement("div");
  b.id = "kvsync";
  b.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;background:#4d4a47;color:#fff;border-radius:99px;padding:10px 16px;font:15px/1.4 sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25);display:flex;gap:10px;align-items:center;max-width:92vw";
  b.innerHTML = '<span>🔄 其他帳號／裝置更新了資料</span><button type="button" style="border:0;border-radius:99px;padding:6px 14px;font:inherit;font-weight:700;background:#f3d27a;color:#4d4a47;cursor:pointer">重新整理</button>';
  b.querySelector("button").onclick = () => w.location.reload();
  d.body.appendChild(b);
}
// 每個頁面拿到自己的 KV，記下讀過哪些資料
function kvFor(w) {
  const read = (w.__kvRead = w.__kvRead || new Set());
  return {
    getItem(k) { read.add(k); return KV.getItem(k); },
    setItem(k, v) { read.add(k); KV.setItem(k, v); },
    removeItem(k) { KV.removeItem(k); }
  };
}
let kvErrShown = 0;
function kvErr(e) {
  console.error(e);
  if (Date.now() - kvErrShown < 60000) return;
  kvErrShown = Date.now();
  alert("⚠️ 資料沒有存到雲端（" + ((e && e.code) || "網路問題") + "）。\n請確認網路，或請管理者確認這個帳號的權限，然後再存一次。");
}
function kvAssemble(enc) {
  if (kvMeta[enc] == null) return null;
  let s = "";
  for (let i = 0; i < kvMeta[enc]; i++) s += (kvParts[enc] || [])[i] || "";
  return s;
}
function preload() {
  return new Promise((resolve, reject) => {
    let first = true;
    onSnapshot(collection(db, "kv"), (snap) => {
      const changed = new Set();
      snap.docChanges().forEach((ch) => {
        const id = ch.doc.id, h = id.lastIndexOf("#"), enc = h < 0 ? id : id.slice(0, h);
        changed.add(enc);
        if (ch.type === "removed") { if (h < 0) delete kvMeta[enc]; else (kvParts[enc] = kvParts[enc] || [])[+id.slice(h + 1)] = ""; return; }
        const data = ch.doc.data();
        if (h < 0) kvMeta[enc] = data.n || 0;
        else (kvParts[enc] = kvParts[enc] || [])[+id.slice(h + 1)] = data.d || "";
      });
      const keys = [];
      changed.forEach((enc) => {
        const key = decodeURIComponent(enc);
        if (!first && pendingKV[key]) return;   // 這台正在存的，不要被舊的蓋掉
        const s = kvAssemble(enc);
        if (s === null) { if (Object.prototype.hasOwnProperty.call(cache, key)) { delete cache[key]; delete nChunks[key]; keys.push(key); } }
        else if (cache[key] !== s) { cache[key] = s; nChunks[key] = kvMeta[enc]; keys.push(key); }
      });
      if (first) { first = false; resolve(); }
      else if (keys.length) kvNotify(keys);
    }, (e) => { if (first) { first = false; reject(e); } else console.error(e); });
  });
}

export const KV = {
  getItem(k) { return Object.prototype.hasOwnProperty.call(cache, k) ? cache[k] : null; },
  setItem(k, v) { cache[k] = String(v); kvSave(k); },
  removeItem(k) { delete cache[k]; kvSave(k); }
};

// 找出這台裝置上的舊資料：
// pending＝雲端沒有、只存在這台裝置；conflicts＝雲端與這台裝置內容不同（需要你決定）
function offerMigration() {
  const pending = [], conflicts = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || k.startsWith("adm:") || k.startsWith("bak:")) continue;
      const local = localStorage.getItem(k) || "";
      if (!Object.prototype.hasOwnProperty.call(cache, k)) pending.push(k);
      else if (cache[k] !== local) conflicts.push(k);
    }
  } catch (e) { return; }
  if (!pending.length && !conflicts.length) return;

  const stamp = () => new Date().toISOString().replace(/[:.]/g, "-");
  const btnStyle = "margin-left:8px;border:0;border-radius:999px;padding:4px 14px;font:inherit;background:#86ab98;color:#fff;cursor:pointer";
  const bar = document.createElement("div");
  bar.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:99998;background:#fff3c4;color:#4d4a47;padding:8px 12px;text-align:center;font:14px/1.6 'Noto Sans TC','PingFang TC',sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.15)";
  const mk = (label, fn) => {
    const b = document.createElement("button");
    b.textContent = label; b.style.cssText = btnStyle;
    b.onclick = () => fn(b);
    return b;
  };

  const parts = [];
  if (pending.length) parts.push("這台裝置有尚未上傳的舊資料");
  if (conflicts.length) parts.push("有 " + conflicts.length + " 項與雲端內容不同");
  const txt = document.createElement("span");
  txt.textContent = parts.join("；") + "。";
  const nodes = [txt];

  if (pending.length) {
    nodes.push(mk("上傳到雲端", async (b) => {
      b.disabled = true; b.textContent = "上傳中…";
      try {
        for (const k of pending) {
          cache[k] = localStorage.getItem(k) || "";
          await persist(k);
          try { localStorage.removeItem(k); } catch (e) {}
        }
        bar.remove();
        alert("舊資料已上傳到雲端");
      } catch (e) {
        console.error(e);
        alert("上傳失敗，請確認網路後再試一次");
        b.disabled = false; b.textContent = "上傳到雲端";
      }
    }));
  }

  if (conflicts.length) {
    nodes.push(mk("處理差異", async (b) => {
      b.disabled = true; b.textContent = "處理中…";
      try {
        for (const k of conflicts) {
          const local = localStorage.getItem(k) || "";
          const cloudVal = cache[k];
          const useLocal = confirm(
            "「" + k + "」雲端與這台裝置的內容不同。\n\n" +
            "確定：改用這台裝置的版本（雲端原版本會備份到雲端）\n" +
            "取消：保留雲端版本（這台裝置的版本會備份到雲端）"
          );
          // 兩邊都先備份到雲端，確保不會因為選擇而遺失內容
          KV.setItem("bak:" + k + ":" + stamp(), useLocal ? cloudVal : local);
          if (useLocal) KV.setItem(k, local);
          // 處理完就把這台的舊副本拿掉（兩邊都已備份），下次不會再跳出
          try { localStorage.removeItem(k); } catch (e) {}
        }
        await queue;
        bar.remove();
        alert("差異已處理完成");
      } catch (e) {
        console.error(e);
        alert("處理失敗，請確認網路後再試一次");
        b.disabled = false; b.textContent = "處理差異";
      }
    }));
  }

  nodes.push(mk("稍後", () => bar.remove()));
  bar.append(...nodes);
  document.body.appendChild(bar);
}

// 主網站各頁入口：先登入與權限檢查 → 載入雲端資料 → 才執行頁面程式
export function startApp() {
  gate(async () => {
    try {
      await preload();
    } catch (e) {
      console.error(e);
      alert("資料載入失敗，請重新整理或確認網路");
      return;
    }
    window.KV = kvFor(window);
    KVW.add(window);
    offerMigration();
    document.querySelectorAll('script[type="text/plain"][data-app]').forEach((s) => {
      const el = document.createElement("script");
      el.textContent = s.textContent;
      s.replaceWith(el);
    });
  });
}
