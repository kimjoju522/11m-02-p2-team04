#!/usr/bin/env python3
"""조장용 업무 작성 웹 (내 컴퓨터에서만 동작).

실행:  python3 scripts/work_board.py   →  http://127.0.0.1:8790
- 팀원 한 명당 파일 하나: work일지/이름.md  (업무가 계속 쌓임)
- 업무 줄 형식:  - [x] 할 일 → 근거 (지시 2026-12-08 · 완료 2026-12-09)
- '깃에 올리기'를 누르면 work일지/ 만 commit + push (깃 저장소일 때)
"""
import json
import os
import re
import subprocess
import urllib.parse
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "work일지"
KST = timezone(timedelta(hours=9))
TEAM = "전체"  # 다 같이 한 일 → work일지/전체.md
MEMBERS = [TEAM, "오민주","김승희", "원현희", "신민지", "양유현", "이예진"]
NAME_RE = re.compile(r"^[^/\\.\s][^/\\]{0,30}$")
LINE_RE = re.compile(r"\s*[-*]\s*\[([ xX])\]\s*(.+?)\s*\((지시 \d{4}-\d{2}-\d{2}[^()]*)\)\s*$")
RATINGS = ("잘함", "피드백 작업 필요")


def today():
    return datetime.now(KST).strftime("%Y-%m-%d")


def parse(text):
    """- [x] 할 일 → 근거 (지시 날짜 · 완료 날짜 · 진행 중 · 평가 잘함)"""
    tasks = []
    for line in text.splitlines():
        m = LINE_RE.match(line)
        if not m:
            continue
        work, _, ev = m.group(2).partition("→")
        t = {"done": m.group(1) != " ", "work": work.strip(), "ev": ev.strip(),
             "assigned": "", "completed": "", "doing": False, "rating": ""}
        for part in m.group(3).split(" · "):
            k, _, v = part.strip().partition(" ")
            if k == "지시":
                t["assigned"] = v
            elif k == "완료":
                t["completed"] = v
            elif k == "평가" and v == "다시해야함":  # 예전 표기
                t["rating"] = "피드백 작업 필요"
            elif k == "평가" and v in RATINGS:
                t["rating"] = v
            elif part.strip() == "진행 중":
                t["doing"] = not t["done"]
        tasks.append(t)
    return tasks


def to_md(name, tasks):
    tasks = [t for t in tasks if t.get("work", "").strip()]
    done = sum(1 for t in tasks if t.get("done"))
    title = "팀 전체 · 함께 한 일" if name == TEAM else f"{name} · 업무 기록"
    L = [f"# {title}", "", f"완료 {done} / {len(tasks)}건", ""]
    for day in sorted({t["assigned"] for t in tasks}, reverse=True):
        L += [f"## {day}", ""]
        for t in (t for t in tasks if t["assigned"] == day):
            ev = f" → {t['ev'].strip()}" if t.get("ev", "").strip() else ""
            comp = f" · 완료 {t['completed']}" if t.get("done") and t.get("completed") else ""
            if not t.get("done") and t.get("doing"):
                comp = " · 진행 중"
            if t.get("rating") in RATINGS:
                comp += f" · 평가 {t['rating']}"
            L.append(f"- [{'x' if t.get('done') else ' '}] {t['work'].strip()}{ev} (지시 {t['assigned']}{comp})")
        L.append("")
    return "\n".join(L)


AUTHORS = {"김승희": "김승희", "kimjoju522": "김승희", "cherry3782": "원현희", "Hyun": "원현희",
           "Mjsh24": "신민지", "양유현": "양유현", "예진": "이예진", "skyapple11-ui": "오민주"}
START = "2026-12-07"


def git_counts():
    """날짜 → 사람 → 커밋 수 (모든 브랜치, 머지 제외)"""
    r = subprocess.run(["git", "log", "--all", "--exclude=refs/stash", "--no-merges",
                        f"--since={START} 00:00", "--date=short", "--pretty=%ad|%an"],
                       cwd=ROOT, capture_output=True, text=True)
    out = {}
    for line in r.stdout.splitlines():
        day, _, a = line.partition("|")
        if day >= START:
            who = out.setdefault(day, {})
            n = AUTHORS.get(a, a)
            who[n] = who.get(n, 0) + 1
    return out


def read(path):
    return path.read_text("utf-8") if path.exists() else ""


def days_data():
    counts = git_counts()
    d, end, out = datetime.strptime(START, "%Y-%m-%d"), today(), []
    while d.strftime("%Y-%m-%d") <= end:
        k = d.strftime("%Y-%m-%d")
        out.append({"day": k, "summary": read(DIR / "_요약" / f"{k}.md"),
                    "comment": read(DIR / "_코멘트" / f"{k}.md").strip(), "commits": counts.get(k, {})})
        d += timedelta(days=1)
    return out[::-1]


def write_report():
    """담당자가 읽을 한 파일: 날짜별 요약 + 커밋 수 + PM 코멘트"""
    L = ["# 공명 · 일자별 업무 정리", "", "커밋 수는 모든 브랜치 기준(머지 제외)입니다.", ""]
    for x in days_data()[::-1]:
        c = " · ".join(f"{n} {v}" for n, v in x["commits"].items()) or "없음"
        L += [f"## {x['day']}", "", x["summary"].strip(), "", f"커밋: {c}", "",
              "**PM 코멘트**", "", x["comment"] or "(작성 전)", ""]
    (DIR / "_요약" / "일자별_업무정리.md").write_text("\n".join(L), encoding="utf-8")


def git_push():
    def run(*a):
        return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True)
    if run("rev-parse", "--is-inside-work-tree").returncode != 0:
        return False, "아직 깃 저장소가 아니에요. 파일에는 저장됐어요."
    run("add", str(DIR))
    c = run("commit", "-m", f"docs(work일지): {today()} 업무 갱신", "--", str(DIR))
    if c.returncode != 0 and "nothing" not in (c.stdout + c.stderr):
        return False, c.stderr.strip() or c.stdout.strip()
    p = run("push")
    return (p.returncode == 0), ("깃에 올렸어요." if p.returncode == 0 else "push 실패: " + p.stderr.strip())


class H(BaseHTTPRequestHandler):
    def _send(self, code, body, ctype="application/json; charset=utf-8"):
        data = body.encode() if isinstance(body, str) else body
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _name(self, q):
        name = urllib.parse.parse_qs(q).get("name", [""])[0].strip()
        if not NAME_RE.match(name):
            raise ValueError("이름 오류")
        return name

    def do_GET(self):
        path, _, q = self.path.partition("?")
        if path == "/":
            return self._send(200, PAGE.replace("__MEMBERS__", json.dumps(MEMBERS, ensure_ascii=False)),
                              "text/html; charset=utf-8")
        if path == "/api/summary":
            out = {}
            for n in MEMBERS + [p.stem for p in DIR.glob("*.md") if p.stem not in MEMBERS]:
                f = DIR / f"{n}.md"
                ts = parse(f.read_text("utf-8")) if f.exists() else []
                out[n] = [sum(t["done"] for t in ts), len(ts)]
            return self._send(200, json.dumps(out, ensure_ascii=False))
        if path == "/api/days":
            return self._send(200, json.dumps(days_data(), ensure_ascii=False))
        if path == "/api/all":
            names = MEMBERS + [p.stem for p in DIR.glob("*.md") if p.stem not in MEMBERS]
            out = {n: parse((DIR / f"{n}.md").read_text("utf-8")) if (DIR / f"{n}.md").exists() else []
                   for n in names}
            return self._send(200, json.dumps({"people": out, "today": today()}, ensure_ascii=False))
        if path == "/api/person":
            f = DIR / f"{self._name(q)}.md"
            return self._send(200, json.dumps({"tasks": parse(f.read_text("utf-8")) if f.exists() else [],
                                               "today": today()}, ensure_ascii=False))
        self._send(404, "{}")

    def do_POST(self):
        path, _, q = self.path.partition("?")
        body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
        if path == "/api/person":
            name = self._name(q)
            DIR.mkdir(exist_ok=True)
            (DIR / f"{name}.md").write_text(to_md(name, body.get("tasks", [])), encoding="utf-8")
            return self._send(200, json.dumps({"ok": True}))
        if path == "/api/comment":
            day = str(body.get("day", ""))
            if not re.match(r"^\d{4}-\d{2}-\d{2}$", day):
                return self._send(400, "{}")
            (DIR / "_코멘트").mkdir(parents=True, exist_ok=True)
            (DIR / "_코멘트" / f"{day}.md").write_text(str(body.get("text", "")).strip() + "\n", encoding="utf-8")
            write_report()
            return self._send(200, json.dumps({"ok": True}))
        if path == "/api/push":
            ok, msg = git_push()
            return self._send(200, json.dumps({"ok": ok, "msg": msg}, ensure_ascii=False))
        self._send(404, "{}")

    def log_message(self, *a):
        pass


PAGE = r"""<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>공명 업무 보드</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<style>
:root{--bg:#f6f4f0;--card:#fff;--ink:#1f1b17;--muted:#8a8178;--line:#ebe5dc;--soft:#f1ece4;
--ok:#2f9e6b;--ok-s:#e4f5ec;--blue:#3b6fd8;--blue-s:#e8effc;--amber:#c98a12;--amber-s:#fbf1dc;--shadow:0 1px 2px rgba(31,27,23,.04),0 4px 14px rgba(31,27,23,.05)}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:Pretendard,-apple-system,"Apple SD Gothic Neo",sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:900px;margin:0 auto;padding:28px 16px 90px;transition:max-width .2s}
main.wide{max-width:1240px}
header{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:18px}
.brand{display:flex;align-items:center;gap:12px}
.logo{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#2f9e6b,#1f6f4c);color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px;box-shadow:var(--shadow)}
h1{font-size:22px;margin:0;letter-spacing:-.02em}
.sub{color:var(--muted);font-size:12.5px;margin-top:2px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;box-shadow:var(--shadow)}
.kpi .l{font-size:12px;color:var(--muted);font-weight:600}
.kpi .v{font-size:24px;font-weight:800;letter-spacing:-.02em;margin-top:2px}
.kpi .v small{font-size:13px;color:var(--muted);font-weight:600;margin-left:2px}
.kpi.ok .v{color:var(--ok)}.kpi.blue .v{color:var(--blue)}.kpi.amber .v{color:var(--amber)}
.views{display:inline-flex;background:var(--soft);border-radius:12px;padding:4px;gap:2px}
.views button{border:none;border-radius:9px;padding:8px 16px;background:transparent;font-weight:700;color:var(--muted)}
.views button.on{background:#fff;color:var(--ink);box-shadow:var(--shadow)}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
.tab{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 13px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:.15s}
.tab:hover{border-color:#cfc6b9}
.tab.team{border-color:var(--ok);color:var(--ok);margin-right:8px}
.tab.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.tab small{opacity:.6;margin-left:5px;font-weight:600}
.new{display:flex;gap:8px;margin-bottom:14px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:6px;box-shadow:var(--shadow)}
.new input{flex:1;border:none;font-size:15px;padding:10px}
.new input:focus{outline:none}
input,button{font:inherit;font-size:14px;border:1px solid var(--line);border-radius:10px;padding:9px 11px;background:#fff;color:var(--ink)}
button{cursor:pointer;font-weight:700}
.primary{background:var(--ink);color:#fff;border-color:var(--ink);padding:9px 18px}
.stat{font-weight:700;font-size:14px;margin:4px 2px 4px}.stat b{color:var(--ok)}
h2{font-size:12.5px;color:var(--muted);margin:22px 2px 8px;font-weight:700;letter-spacing:.02em}
.row{display:grid;grid-template-columns:26px 1fr 180px 28px;gap:8px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin-bottom:6px;transition:.15s}
.row:hover{box-shadow:var(--shadow)}
.row.done{background:#fbfaf7}.row.done .work{text-decoration:line-through;color:var(--muted)}
.row input{width:100%;border-color:transparent;background:transparent}.row input:focus{border-color:var(--line);background:#fff;outline:none}
.row .ev{font-size:13px;color:var(--muted)}
.row input[type=checkbox]{width:20px;height:20px;accent-color:var(--ok);cursor:pointer}
.meta{grid-column:2/4;font-size:12px;color:var(--ok);margin-top:-4px;padding-left:11px;font-weight:600}
.del{border:none;background:none;color:#c4bbb0;font-size:18px;padding:0}.del:hover{color:#c0392b}
#msg{color:var(--muted);font-size:13px}
.foot{display:flex;gap:10px;align-items:center;margin-top:20px}
.kbar{display:flex;gap:8px;align-items:center;margin-bottom:14px;flex-wrap:wrap}
.kbar select{font:inherit;font-size:14px;font-weight:600;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:#fff}
.prog{height:8px;background:var(--soft);border-radius:99px;overflow:hidden;flex:1;min-width:120px;max-width:280px}.prog i{display:block;height:100%;background:linear-gradient(90deg,#45b883,#2f9e6b);transition:width .3s}
.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.col{background:var(--soft);border-radius:16px;padding:12px;min-height:320px;transition:.15s}
.col.over{outline:2px dashed var(--ok);background:var(--ok-s)}
.col h3{margin:2px 4px 12px;font-size:13.5px;display:flex;align-items:center;gap:8px}
.col h3::before{content:"";width:9px;height:9px;border-radius:50%}
.col h3 span{margin-left:auto;font-size:12px;padding:2px 9px;border-radius:99px;background:#fff;color:var(--muted)}
.col[data-s=todo] h3::before{background:var(--amber)}.col[data-s=doing] h3::before{background:var(--blue)}.col[data-s=done] h3::before{background:var(--ok)}
.card{background:#fff;border:1px solid var(--line);border-left:3px solid var(--amber);border-radius:12px;padding:10px 12px;margin-bottom:8px;cursor:grab;box-shadow:var(--shadow);transition:transform .12s}
.col[data-s=doing] .card{border-left-color:var(--blue)}.col[data-s=done] .card{border-left-color:var(--ok)}
.card:hover{transform:translateY(-1px)}.card:active{cursor:grabbing}.card.dragging{opacity:.4}
.card .t{font-size:14px;line-height:1.45;margin-bottom:8px;font-weight:500}
.card .m{display:flex;gap:6px;align-items:center;font-size:12px;color:var(--muted)}
.chip{background:var(--soft);color:var(--ink);border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:700}
.chip.team{background:var(--ok-s);color:var(--ok)}
.rate{display:inline-flex;gap:4px;margin-left:8px;vertical-align:middle}
.rate button{border:1px solid var(--line);background:#fff;border-radius:99px;padding:2px 10px;font-size:12px;font-weight:700;color:var(--muted)}
.rate button:hover{border-color:#cfc6b9}
.rate button.good.on{background:var(--ok);border-color:var(--ok);color:#fff}
.rate button.redo.on{background:#d9483b;border-color:#d9483b;color:#fff}
.badge{border-radius:99px;padding:2px 8px;font-size:11px;font-weight:800}
.badge.good{background:var(--ok-s);color:var(--ok)}.badge.redo{background:#fde7e4;color:#c0392b}
.row.redo{border-color:#f1c4be;background:#fff8f7}.card.redo{border-left-color:#d9483b!important}
.card .mv{margin-left:auto;display:flex;gap:2px}.card .mv button{border:none;background:none;padding:0 5px;color:#b9b0a4;font-size:13px}.card .mv button:hover{color:var(--ink)}
.col[data-s=done] .card .t{text-decoration:line-through;color:var(--muted)}
.day{background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin-bottom:14px;box-shadow:var(--shadow)}
.day h2{margin:0 0 4px;font-size:17px;color:var(--ink)}.day .head{font-weight:700;color:var(--ok);margin:0 0 8px}
.day h4{margin:10px 0 3px;font-size:13.5px}.day ul{margin:0;padding-left:18px;font-size:14px;line-height:1.6}
.day h4 small{color:var(--muted);font-weight:600;margin-left:6px}
.day textarea{width:100%;margin-top:6px;min-height:80px;font:inherit;font-size:14px;line-height:1.6;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:#fffdf7;resize:vertical}
.day .cl{display:block;margin-top:14px;font-weight:800;font-size:13.5px}.day .saved{font-size:12px;color:var(--ok);font-weight:600;margin-left:8px}
.empty{text-align:center;color:#b9b0a4;font-size:13px;padding:24px 0}
@media (max-width:760px){.cols{grid-template-columns:1fr}.col{min-height:0}.kpis{grid-template-columns:repeat(2,1fr)}}
@media (max-width:640px){.row{grid-template-columns:26px 1fr 28px}.row .ev{grid-column:2/3}.meta{grid-column:2/3}}
</style></head><body><main>
<header><div class="brand"><div class="logo">공</div><div><h1>공명 업무 보드</h1>
<div class="sub">팀원별 work일지/이름.md 에 자동 저장 · 내 컴퓨터에서만 열림</div></div></div>
<div class="views"><button id="vList" class="on">📝 목록</button><button id="vKan">🗂 칸반</button><button id="vDay">📅 일자별</button></div></header>
<div class="kpis"><div class="kpi ok"><div class="l">전체 완료율</div><div class="v" id="kpRate">–</div></div>
<div class="kpi blue"><div class="l">진행 중</div><div class="v" id="kpDoing">–</div></div>
<div class="kpi amber"><div class="l">남은 할 일</div><div class="v" id="kpTodo">–</div></div>
<div class="kpi"><div class="l">오늘 추가</div><div class="v" id="kpToday">–</div></div></div>
<div id="dayView" hidden></div>
<div id="listView">
<div class="tabs" id="tabs"></div>
<div class="new"><input id="w" placeholder="새 업무 입력 후 Enter"><button class="primary" id="add">추가</button></div>
<div class="stat" id="stat"></div>
<div id="list"></div>
</div>
<div id="kanView" hidden>
<div class="kbar"><select id="kWho"></select><select id="kDay"><option value="">전체 기간</option></select>
  <div class="prog"><i id="kBar"></i></div><b id="kPct"></b></div>
<div class="cols">
  <div class="col" data-s="todo"><h3>할 일 <span></span></h3><div class="cards"></div></div>
  <div class="col" data-s="doing"><h3>진행 중 <span></span></h3><div class="cards"></div></div>
  <div class="col" data-s="done"><h3>완료 <span></span></h3><div class="cards"></div></div>
</div></div>
<div class="foot"><button id="push">깃에 올리기</button><span id="msg"></span></div>
</main><script>
const MEMBERS=__MEMBERS__;let who=MEMBERS[0],tasks=[],TODAY='',timer;
const $=s=>document.querySelector(s);
const esc=s=>(s||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
async function tabs(){const s=await (await fetch('/api/summary')).json();
  $('#tabs').innerHTML=Object.keys(s).map(n=>`<button class="tab ${n===who?'on':''} ${n===MEMBERS[0]?'team':''}" data-n="${esc(n)}">${n===MEMBERS[0]?'👥 전체(함께)':esc(n)}<small>${s[n][0]}/${s[n][1]}</small></button>`).join('')
   +'<button class="tab" data-n="+">+ 사람</button>';
  document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{let n=b.dataset.n;
    if(n==='+'){n=(prompt('이름')||'').trim();if(!n)return}who=n;load()})}
async function load(){const r=await (await fetch('/api/person?name='+encodeURIComponent(who))).json();
  tasks=r.tasks;TODAY=r.today;render();tabs()}
function render(){const L=$('#list');L.innerHTML='';
  const days=[...new Set(tasks.map(t=>t.assigned))].sort().reverse();
  days.forEach(d=>{const h=document.createElement('h2');h.textContent=d+(d===TODAY?' (오늘)':'');L.appendChild(h);
    tasks.forEach(t=>{if(t.assigned!==d)return;const el=document.createElement('div');el.className='row'+(t.done?' done':'');
      el.innerHTML=`<input type=checkbox ${t.done?'checked':''}><input class=work value="${esc(t.work)}">
      <input class=ev placeholder="근거(커밋·링크)" value="${esc(t.ev)}"><button class=del title="삭제">×</button>
      ${t.done||t.rating?`<div class=meta>${t.done&&t.completed?'완료 '+t.completed:''}
        <span class=rate><button class="good ${t.rating==='잘함'?'on':''}">👍 잘함</button><button class="redo ${t.rating==='피드백 작업 필요'?'on':''}">🔁 피드백 작업 필요</button></span></div>`:''}`;
      if(t.rating==='피드백 작업 필요')el.classList.add('redo');
      el.querySelectorAll('.rate button').forEach(b=>b.onclick=()=>{rate(t,b.classList.contains('good')?'잘함':'피드백 작업 필요');render();save()});
      el.querySelector('[type=checkbox]').onchange=e=>{t.done=e.target.checked;t.doing=false;t.completed=t.done?TODAY:'';render();save()};
      el.querySelector('.work').oninput=e=>{t.work=e.target.value;save()};
      el.querySelector('.ev').oninput=e=>{t.ev=e.target.value;save()};
      el.querySelector('.del').onclick=()=>{if(confirm('삭제할까요?')){tasks.splice(tasks.indexOf(t),1);render();save()}};
      L.appendChild(el)})});
  const d=tasks.filter(t=>t.done).length;$('#stat').innerHTML=tasks.length?`${esc(who)} · 완료 <b>${d}</b> / ${tasks.length}`:`${esc(who)} · 아직 업무 없음`}
function save(){clearTimeout(timer);$('#msg').textContent='저장 중…';timer=setTimeout(async()=>{
  await fetch('/api/person?name='+encodeURIComponent(who),{method:'POST',body:JSON.stringify({tasks})});
  $('#msg').textContent=`저장됨 · work일지/${who}.md`;tabs();kpis()},400)}
function add(){const v=$('#w').value.trim();if(!v)return;tasks.push({done:false,work:v,ev:'',assigned:TODAY,completed:''});
  $('#w').value='';render();save()}
$('#add').onclick=add;$('#w').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)add()};
$('#push').onclick=async()=>{$('#msg').textContent='올리는 중…';const r=await (await fetch('/api/push',{method:'POST',body:'{}'})).json();$('#msg').textContent=r.msg};
async function kpis(){const r=await (await fetch('/api/all')).json();const a=Object.values(r.people).flat();
  const d=a.filter(t=>t.done).length,g=a.filter(t=>!t.done&&t.doing).length;
  $('#kpRate').innerHTML=a.length?`${Math.round(d/a.length*100)}%<small>${d}/${a.length}</small>`:'–';
  $('#kpDoing').innerHTML=`${g}<small>건</small>`;$('#kpTodo').innerHTML=`${a.length-d-g}<small>건</small>`;
  $('#kpToday').innerHTML=`${a.filter(t=>t.assigned===r.today).length}<small>건</small>`}
function rate(t,r){t.rating=t.rating===r?'':r}  // 평가만 기록, 상태는 그대로
load();kpis();

/* ---------- 칸반 ---------- */
let people={},drag=null;const ORDER=['todo','doing','done'];
const st=t=>t.done?'done':(t.doing?'doing':'todo');
function setView(k){$('#dayView').hidden=true;$('#vDay').classList.remove('on');$('#listView').hidden=k;$('#kanView').hidden=!k;$('#vList').classList.toggle('on',!k);
  $('#vKan').classList.toggle('on',k);document.querySelector('main').classList.toggle('wide',k);k?kload():load()}
async function dview(){const ds=await (await fetch('/api/days')).json(),V=$('#dayView');
  $('#listView').hidden=true;$('#kanView').hidden=true;V.hidden=false;document.querySelector('main').classList.remove('wide');
  $('#vList').classList.remove('on');$('#vKan').classList.remove('on');$('#vDay').classList.add('on');V.innerHTML='';
  const WD='일월화수목금토';
  ds.forEach(x=>{const el=document.createElement('section');el.className='day';let h=`<h2>${x.day} (${WD[new Date(x.day).getUTCDay()]})</h2>`,open=false;
    const seen=new Set();
    x.summary.split('\n').forEach(l=>{if(l.startsWith('- ')){if(!open){h+='<ul>';open=true}h+=`<li>${esc(l.slice(2))}</li>`;return}
      if(open){h+='</ul>';open=false}
      if(l.startsWith('### ')){const n=l.slice(4);seen.add(n);h+=`<h4>${esc(n)}${x.commits[n]?`<small>커밋 ${x.commits[n]}</small>`:''}</h4>`}
      else if(l.startsWith('**'))h+=`<p class=head>${esc(l.replace(/\*\*/g,''))}</p>`});
    if(open)h+='</ul>';
    const rest=Object.entries(x.commits).filter(([n])=>!seen.has(n));
    if(rest.length)h+=`<p class=sub>요약에 없는 커밋: ${rest.map(([n,v])=>esc(n)+' '+v).join(' · ')}</p>`;
    h+=`<label class=cl>📝 PM 코멘트<span class=saved></span></label><textarea placeholder="이날 업무에 대한 코멘트">${esc(x.comment)}</textarea>`;
    el.innerHTML=h;const ta=el.querySelector('textarea'),sv=el.querySelector('.saved');let tm;
    const send=async()=>{clearTimeout(tm);tm=null;await fetch('/api/comment',{method:'POST',body:JSON.stringify({day:x.day,text:ta.value})});sv.textContent='저장됨'};
    ta.oninput=()=>{sv.textContent='저장 중…';clearTimeout(tm);tm=setTimeout(send,600)};ta.onblur=()=>{if(tm)send()};
    V.appendChild(el)})}
$('#vDay').onclick=dview;
$('#vList').onclick=()=>setView(false);$('#vKan').onclick=()=>setView(true);
async function kload(){const r=await (await fetch('/api/all')).json();people=r.people;TODAY=r.today;
  const cur=$('#kWho').value;$('#kWho').innerHTML='<option value="">👥 모든 사람</option>'+Object.keys(people).map(n=>`<option value="${esc(n)}">${n===MEMBERS[0]?'전체(함께)':esc(n)}</option>`).join('');$('#kWho').value=cur;
  const days=[...new Set(Object.values(people).flat().map(t=>t.assigned))].sort().reverse(),cd=$('#kDay').value;
  $('#kDay').innerHTML='<option value="">전체 기간</option>'+days.map(d=>`<option>${d}</option>`).join('');$('#kDay').value=cd;krender()}
function krender(){const who=$('#kWho').value,day=$('#kDay').value;const cnt={todo:0,doing:0,done:0};
  document.querySelectorAll('.col .cards').forEach(c=>c.innerHTML='');
  Object.entries(people).forEach(([n,ts])=>{if(who&&n!==who)return;ts.forEach(t=>{if(day&&t.assigned!==day)return;
    const s=st(t);cnt[s]++;const c=document.createElement('div');c.className='card';c.draggable=true;
    c.innerHTML=`<div class=t>${esc(t.work)}</div><div class=m><span class="chip ${n===MEMBERS[0]?'team':''}">${n===MEMBERS[0]?'함께':esc(n)}</span>
      <span>${t.assigned.slice(5)}${t.completed?' → '+t.completed.slice(5):''}</span>
      ${t.rating?`<span class="badge ${t.rating==='잘함'?'good':'redo'}">${t.rating==='잘함'?'👍 잘함':'🔁 피드백 필요'}</span>`:''}
      <span class=mv>${s!=='todo'?'<button data-d=-1 title="왼쪽으로">◀</button>':''}${s!=='done'?'<button data-d=1 title="오른쪽으로">▶</button>':''}</span></div>`;
    if(s==='done')c.querySelector('.m').insertAdjacentHTML('afterend',`<div class=rate style="margin:8px 0 0"><button class="good ${t.rating==='잘함'?'on':''}">👍 잘함</button><button class="redo ${t.rating==='피드백 작업 필요'?'on':''}">🔁 피드백 작업 필요</button></div>`);
    c.querySelectorAll('.rate button').forEach(b=>b.onclick=()=>{rate(t,b.classList.contains('good')?'잘함':'피드백 작업 필요');kmove(n,t,st(t))});
    if(t.rating==='피드백 작업 필요')c.classList.add('redo');
    c.ondragstart=()=>{drag={n,t};c.classList.add('dragging')};c.ondragend=()=>c.classList.remove('dragging');
    c.querySelectorAll('.mv button').forEach(b=>b.onclick=()=>kmove(n,t,ORDER[ORDER.indexOf(s)+ +b.dataset.d]));
    document.querySelector(`.col[data-s=${s}] .cards`).appendChild(c)})});
  document.querySelectorAll('.col').forEach(c=>{c.querySelector('h3 span').textContent=cnt[c.dataset.s];
    if(!cnt[c.dataset.s])c.querySelector('.cards').innerHTML='<div class=empty>여기로 끌어다 놓기</div>'});
  const tot=cnt.todo+cnt.doing+cnt.done,p=tot?Math.round(cnt.done/tot*100):0;$('#kBar').style.width=p+'%';$('#kPct').textContent=`완료 ${cnt.done}/${tot} · ${p}%`}
async function kmove(n,t,s){t.done=s==='done';t.doing=s==='doing';t.completed=t.done?(t.completed||TODAY):'';krender();
  await fetch('/api/person?name='+encodeURIComponent(n),{method:'POST',body:JSON.stringify({tasks:people[n]})});
  $('#msg').textContent=`저장됨 · work일지/${n}.md`;kpis()}
document.querySelectorAll('.col').forEach(col=>{col.ondragover=e=>{e.preventDefault();col.classList.add('over')};
  col.ondragleave=()=>col.classList.remove('over');
  col.ondrop=e=>{e.preventDefault();col.classList.remove('over');if(drag&&st(drag.t)!==col.dataset.s)kmove(drag.n,drag.t,col.dataset.s);drag=null}});
$('#kWho').onchange=krender;$('#kDay').onchange=krender;
</script></body></html>"""

if __name__ == "__main__":
    DIR.mkdir(exist_ok=True)
    port = int(os.environ.get("PORT", 8790))
    print(f"업무 보드: http://127.0.0.1:{port}  (종료: Ctrl+C)")
    ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
