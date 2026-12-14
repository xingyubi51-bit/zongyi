#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""统计德国战役 23 章正文里的编号式写法，供人工判断；只做对比，不要求清零。用法: python 工具/check_numbering.py"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CH = ROOT / '导出成品' / '章节'

BAD = [
    r'第[一二三四五六七八九十0-9]+[,，、点个步类种笔页条]',
    r'其[一二三四五六七八九十]',
    r'首先',
    r'其次',
    r'(?<=[。\n])最后[,，]',
    r'[两二三四五六七八九十]+个(原因|条件|阶段|问题|层面|方面|理由|变量|配方|要素)',
    r'[两二三四五六七八九十]+(种|样|件)(事|东西|办法|原因|回答)(?=[:，,：])',
    r'只有[一二三四五六七八九十]+个字',
    r'一共[一二三四五六七八九十]+个字',
]
# 固定历史名词和法条引用不算编号式写法
WHITE = [
    r'第[一二三四五六七八九十0-9]+条',
    r'第[一二三四五六七八九十0-9]+款',
    r'第一次世界大战',
    r'第二次世界大战',
    r'第一夫人',
    r'第一次',
]

def bad_hits(text):
    out = []
    for pat in BAD:
        for m in re.finditer(pat, text):
            s = m.group(0)
            if any(re.fullmatch(w, s) or re.search(w, s) for w in WHITE):
                continue
            a = max(0, m.start() - 12)
            b = min(len(text), m.end() + 18)
            out.append((s, text[a:b].replace('\n', ' ')))
    return out

def main():
    total = 0
    files = 0
    for p in sorted(CH.glob('*.txt')):
        hits = bad_hits(p.read_text(encoding='utf-8-sig'))
        if hits:
            files += 1
            total += len(hits)
            print(f'{p.name}  {len(hits)} 处')
            for s, ctx in hits[:10]:
                print(f'  [{s}] …{ctx}…')
    print(f'TOTAL {total}  FILES {files}')

if __name__ == '__main__':
    main()
