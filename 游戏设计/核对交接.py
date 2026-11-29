"""只读检查交接文档、源码证据和本地链接；不改动上游库。"""
from pathlib import Path
import hashlib
import json
import re

DESIGN = Path(__file__).resolve().parent
ROOT = DESIGN.parent
SOURCE = ROOT / 'shapeshift-labs-ink-studio'
REFS = DESIGN / '参考源码'
index = json.loads((REFS / '源码索引.json').read_text(encoding='utf-8'))
assert index['commit'] == '8e4b878322fce7d377a208d7ca31574eac72cea9'
for record in index['records']:
    lines = (SOURCE / record['path']).read_text(encoding='utf-8').splitlines()
    normalized = '\n'.join(lines) + '\n'
    assert hashlib.sha256(normalized.encode()).hexdigest() == record['normalized_sha256'], record['path']
    for span in record['ranges']:
        snippet = '\n'.join(lines[span['start'] - 1:span['end']])
        assert hashlib.sha256(snippet.encode()).hexdigest() == span['snippet_sha256'], (record['path'], span)

docs = [ROOT / 'AGENTS.md', ROOT / 'agent.md', *DESIGN.rglob('*.md')]
links = 0
for file in docs:
    text = file.read_text(encoding='utf-8')
    assert text.count('```') % 2 == 0, f'围栏未闭合：{file.name}'
    assert 'D:/定位对标知识库' not in text and 'D:\\定位对标知识库' not in text, f'旧路径残留：{file}'
    for link in re.findall(r'\]\(([^)]+)\)', text):
        link = link.strip('<>')
        if link.startswith(('http://', 'https://')):
            continue
        target, _, anchor = link.partition('#')
        target = re.sub(r':\d+$', '', target)
        path = Path(target)
        if not path.is_absolute():
            path = file.parent / path
        assert path.is_file(), f'{file.name} -> {link}'
        if anchor:
            headings = re.findall(r'^#+\s+(.+)$', path.read_text(encoding='utf-8'), re.M)
            anchors = {re.sub(r'\s+', '-', h.lower()) for h in headings}
            assert anchor in anchors, f'锚点不存在：{file.name} -> {link}'
        links += 1

rules = (ROOT / 'agent.md').read_text(encoding='utf-8')
for number in range(1, 9):
    assert re.search(rf'^{number}\. ', rules, re.M), f'缺少规则 {number}'
assert '别留fallback' in rules and '先翻项目里已有的依赖能做什么' in rules
print(f'PASS: {len(docs)} 份 Markdown，{links} 个本机链接，13 组源码，八条规则；无旧工作区路径。')
