#!/usr/bin/env python3
"""Build static CV HTML from data.json; run from any directory."""
import json, re, html, argparse
from pathlib import Path
ROOT = Path(__file__).resolve().parent
def esc(s): return html.escape(s, quote=True)
def format_text(s):
    s = esc(s)
    s = re.sub(r'(?<=\.)\*(?=[,; ])', '<sup class="st" title="Student or postdoctoral collaborator">*</sup>', s)
    return s
def render(section, entry):
    m = re.match(r'^(\d+)\.\s+(.*)$', entry)
    if m:
        body = section.get('publicationMarkup', {}).get(m[1], format_text(m[2]))
        return f'<div class="cv-entry"><span class="cv-number">{m[1]}.</span><p>{body}</p></div>'
    date = re.match(r'^(\d{4}–(?:\d{4})?)\s+(.*)$', entry)
    if date:
        body = esc(date[2]).replace(' * ', '<br><small>') 
        if '<small>' in body: body += '</small>'
        return f'<div class="year"><span class="yr">{date[1]}</span><p class="cv-item">{body}</p></div>'
    degree = re.match(r'^(.*) \((\d{4})\)$', entry) if section['id']=='education' else None
    if degree: return f'<div class="year"><span class="yr">{degree[2]}</span><p class="cv-item">{esc(degree[1])}</p></div>'
    if entry.startswith('•'): return f'<p class="cv-item cv-bullet">{esc(entry[1:].strip())}</p>'
    if section['id'] in {'academic-positions','undergraduate-teaching','graduate-and-executive-teaching','graduate-student-advising','undergraduate-student-advising','professional-service','institutional-service'}:
        return f'<h3>{esc(entry)}</h3>'
    return f'<p class="cv-item">{esc(entry)}</p>'
def build():
    data=json.loads((ROOT/'data.json').read_text())
    sections=data['sections']
    assert len({s['id'] for s in sections})==len(sections)
    toc='\n'.join(f'<a href="#{esc(s["id"])}">{esc(s["title"])}</a>' for s in sections)
    blocks=[]
    for s in sections:
        entries='\n'.join(render(s,e) for e in s['entries'])
        blocks.append(f'<section class="cv-section" id="{esc(s["id"])}"><h2>{esc(s["title"])}</h2>{entries}</section>')
    return (ROOT/'template.html').read_text().replace('{{TOC}}',toc).replace('{{SECTIONS}}','\n'.join(blocks))
def build_research():
    data=json.loads((ROOT/'data.json').read_text())
    result=(ROOT/'research-template.html').read_text()
    for i, record in enumerate(data['research']['records']):
        item=f'<li data-t="{esc(record["topics"])}" data-a="{esc(record["applications"])}">{record["html"]}</li>'
        result=result.replace('{{PUB_'+str(i)+'}}',item)
    if re.search(r'\{\{PUB_\d+\}\}',result): raise ValueError('Unresolved research record')
    return result
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    result=build()
    if args.check:
        if (ROOT/'index.html').read_text()!=result: raise SystemExit('CV HTML is stale; run python3 cv/build.py')
        if (ROOT.parent/'research'/'index.html').read_text()!=build_research(): raise SystemExit('Research HTML is stale')
    else:
        (ROOT/'index.html').write_text(result)
        (ROOT.parent/'research'/'index.html').write_text(build_research())
