#!/usr/bin/env python3
"""매일 팀원별 작업 내역을 git 기록에서 뽑아 worklog/YYYY-MM-DD.md 로 남긴다.

- 기준: 한국시간(KST) 하루 (00:00 ~ 24:00), 기본값은 '어제'
- 근거: 실제 커밋(해시 링크, 변경 파일, +/- 줄 수) + 해당 날짜에 머지된 PR
- 검증 표시: 변경량이 거의 없는 커밋, 머지 커밋만 있는 경우 등을 따로 표시

사용: python scripts/daily_worklog.py [YYYY-MM-DD]
환경변수(Actions에서 자동): GITHUB_REPOSITORY, GITHUB_TOKEN, GITHUB_SERVER_URL
"""
import json
import re
import os
import subprocess
import sys
import urllib.request
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

KST = timezone(timedelta(hours=9))
OUT_DIR = Path("worklog")
TRIVIAL_LINES = 3  # 이 이하로 바뀐 커밋은 '변경 적음' 표시
IGNORE_AUTHORS = {"github-actions[bot]", "worklog-bot"}
IGNORE_PATHS = ("worklog/",)  # 일지 자체 커밋은 집계 제외


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def commit_url(sha):
    repo = os.environ.get("GITHUB_REPOSITORY")
    server = os.environ.get("GITHUB_SERVER_URL", "https://github.com")
    return f"{server}/{repo}/commit/{sha}" if repo else None


def collect_commits(start, end):
    sep, rec = "\x1f", "\x1e"
    fmt = rec + sep.join(["%H", "%an", "%ae", "%aI", "%s", "%P"])
    # --since 는 커미터 시각 기준이라 넉넉히 가져온 뒤 '작성 시각'으로 다시 거른다
    out = git("log", "--all", "--no-color", f"--since={(start - timedelta(days=14)).isoformat()}",
              f"--pretty=format:{fmt}", "--numstat")
    commits = []
    for block in out.split(rec)[1:]:
        lines = block.strip("\n").split("\n")
        sha, name, email, date, subject, parents = lines[0].split(sep)
        if name in IGNORE_AUTHORS or not (start <= datetime.fromisoformat(date) < end):
            continue
        files, add, dele = [], 0, 0
        for ln in lines[1:]:
            parts = ln.split("\t")
            if len(parts) != 3:
                continue
            a, d, path = parts
            if path.startswith(IGNORE_PATHS):
                continue
            files.append(path)
            add += int(a) if a.isdigit() else 0
            dele += int(d) if d.isdigit() else 0
        is_merge = len(parents.split()) > 1
        if not files and not is_merge:
            continue
        commits.append(dict(sha=sha, name=name, email=email, date=date, subject=subject,
                            files=files, add=add, dele=dele, merge=is_merge))
    # --all 로 여러 브랜치에서 같은 커밋이 잡히는 것 방지
    seen, uniq = set(), []
    for c in commits:
        if c["sha"] not in seen:
            seen.add(c["sha"])
            uniq.append(c)
    return sorted(uniq, key=lambda c: c["date"])


def collect_prs(start, end):
    repo, token = os.environ.get("GITHUB_REPOSITORY"), os.environ.get("GITHUB_TOKEN")
    if not (repo and token):
        return []
    url = f"https://api.github.com/repos/{repo}/pulls?state=closed&sort=updated&direction=desc&per_page=100"
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}",
                                               "Accept": "application/vnd.github+json"})
    try:
        data = json.load(urllib.request.urlopen(req, timeout=20))
    except Exception as e:  # PR 조회 실패해도 일지는 생성
        print(f"PR 조회 실패: {e}", file=sys.stderr)
        return []
    prs = []
    for p in data:
        if not p.get("merged_at"):
            continue
        t = datetime.fromisoformat(p["merged_at"].replace("Z", "+00:00"))
        if start <= t < end:
            prs.append(dict(num=p["number"], title=p["title"], user=p["user"]["login"], url=p["html_url"]))
    return prs


def md_table(path):
    """마크다운 표를 [dict] 로 읽는다 (헤더 기준)."""
    if not path.exists():
        return []
    rows = [l.strip().strip("|").split("|") for l in path.read_text(encoding="utf-8").splitlines()
            if l.strip().startswith("|")]
    if len(rows) < 2:
        return []
    head = [h.strip() for h in rows[0]]
    return [dict(zip(head, (c.strip() for c in r))) for r in rows[2:]]


def load_members():
    """깃 이름 → 실명"""
    m = {}
    for r in md_table(OUT_DIR / "members.md"):
        for g in r.get("깃 이름", "").split(","):
            if g.strip():
                m[g.strip()] = r["이름"]
    return m


def load_tasks(day):
    """work일지/이름.md (팀원별 누적 파일)에서 그날 지시됐거나 그날 완료된 업무를 모은다."""
    from work_board import parse  # 같은 scripts/ 폴더
    tasks = []
    for f in sorted(Path("work일지").glob("*.md")):
        for t in parse(f.read_text(encoding="utf-8")):
            if t["assigned"] == day or t["completed"] == day:
                tasks.append(dict(t, owner=f.stem))
    return tasks


def render_tasks(day, by_person):
    tasks = load_tasks(day)
    if not tasks:
        return ["## 지시 업무", "", "- 이날 지시·완료된 업무 없음 (work일지/이름.md 기준)", ""]
    done = sum(t["done"] for t in tasks)
    L = ["## 지시 업무 (조장 확인)", "", f"**이날 관련 업무 {len(tasks)}건 · 완료 {done}건**", "",
         "| 완료 | 담당 | 할 일 | 지시일 | 완료일 | 평가 | 근거 | 그날 커밋(참고) |", "|:---:|---|---|---|---|---|---|---:|"]
    for t in tasks:
        n = sum(len(v) for v in by_person.values()) if t["owner"] == "전체" else len(by_person.get(t["owner"], []))
        L.append(f"| {'✅' if t['done'] else '⬜'} | {t['owner']} | {t['work']} | {t['assigned']} | "
                 f"{t['completed']} | {t['rating']} | {t['ev']} | {n} |")
    return L + [""]


def render(day, commits, prs):
    members = load_members()
    by_author = defaultdict(list)
    for c in commits:
        by_author[members.get(c["name"], c["name"])].append(c)

    L = [f"# 업무일지 · {day}", "",
         f"> 자동 생성: {datetime.now(KST):%Y-%m-%d %H:%M} KST · 기준 구간 {day} 00:00–24:00 KST · 근거는 git 커밋 기록", ""]
    L += render_tasks(day, by_author)

    L += ["## 요약", "", "| 팀원 | 커밋 | 변경 파일 | +추가 / -삭제 | 확인 필요 |", "|---|---:|---:|---:|---|"]
    if not by_author:
        L.append("| (커밋 없음) | 0 | 0 | 0 / 0 | |")
    for name, cs in sorted(by_author.items()):
        files = {f for c in cs for f in c["files"]}
        add, dele = sum(c["add"] for c in cs), sum(c["dele"] for c in cs)
        flags = []
        real = [c for c in cs if not c["merge"]]
        if not real:
            flags.append("머지 커밋만 있음")
        elif all(c["add"] + c["dele"] <= TRIVIAL_LINES for c in real):
            flags.append("변경량 매우 적음")
        L.append(f"| {name} | {len(cs)} | {len(files)} | +{add} / -{dele} | {', '.join(flags) or '✅'} |")
    L.append("")

    L += ["## 팀원별 상세", ""]
    for name, cs in sorted(by_author.items()):
        L += [f"### {name}", ""]
        for c in cs:
            t = datetime.fromisoformat(c["date"]).astimezone(KST).strftime("%H:%M")
            url = commit_url(c["sha"])
            sha = f"[`{c['sha'][:7]}`]({url})" if url else f"`{c['sha'][:7]}`"
            note = " · 머지" if c["merge"] else (" · ⚠️ 변경 적음" if c["add"] + c["dele"] <= TRIVIAL_LINES else "")
            L.append(f"- {t} {sha} **{c['subject']}** (+{c['add']} / -{c['dele']}{note})")
            for f in c["files"][:10]:
                L.append(f"  - `{f}`")
            if len(c["files"]) > 10:
                L.append(f"  - … 외 {len(c['files']) - 10}개 파일")
        L.append("")

    L += ["## 머지된 PR", ""]
    L += [f"- [#{p['num']}]({p['url']}) {p['title']} — @{p['user']}" for p in prs] or ["- 없음"]
    L += ["", "---", "", "_검증 기준: 커밋 해시를 누르면 실제 변경 내용(diff)을 GitHub에서 바로 확인할 수 있습니다. "
          f"추가+삭제 {TRIVIAL_LINES}줄 이하 커밋은 '변경 적음'으로 표시됩니다._", ""]
    return "\n".join(L)


def update_index():
    days = sorted((p.stem for p in OUT_DIR.glob("20??-??-??.md")), reverse=True)
    body = ["# 팀 업무일지", "", "매일 09:00(KST) GitHub Actions가 전날 커밋 기록으로 자동 작성합니다.", ""]
    body += [f"- [{d}]({d}.md)" for d in days]
    (OUT_DIR / "README.md").write_text("\n".join(body) + "\n", encoding="utf-8")


def main():
    day = sys.argv[1] if len(sys.argv) > 1 else (datetime.now(KST) - timedelta(days=1)).strftime("%Y-%m-%d")
    start = datetime.strptime(day, "%Y-%m-%d").replace(tzinfo=KST)
    end = start + timedelta(days=1)
    OUT_DIR.mkdir(exist_ok=True)
    md = render(day, collect_commits(start, end), collect_prs(start, end))
    (OUT_DIR / f"{day}.md").write_text(md, encoding="utf-8")
    update_index()
    print(f"worklog/{day}.md 생성")


if __name__ == "__main__":
    main()
