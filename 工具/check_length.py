#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""统计 23 章的“口播字数”（含标点，不含空白、画面提示、标题、分隔线、附录），目标每章 ≥ 3000 字（约 10 分钟）。
用法: python 工具/check_length.py"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CH = ROOT / '导出成品' / '章节'
TARGET = 3000


def spoken(text):
    n = 0
    for line in text.splitlines():
        s = line.strip()
        if not s:
            continue
        if s.startswith('【附录'):
            break
        if re.match(r'^[═─]+$', s):
            continue
        if s.startswith(('【画面', '【本章爆点', '【预计时长', '【片头钩子', '【章末钩子', '【正文', '（本章完', '（全稿完')):
            continue
        if s.startswith('《波兰战役') or re.match(r'^第\d+章｜', s):
            continue
        if s.startswith('【') and s.endswith('】'):
            continue
        n += len(re.sub(r'\s', '', s))
    return n


def main():
    total = 0
    low = 0
    for p in sorted(CH.glob('*.txt')):
        c = spoken(p.read_text(encoding='utf-8-sig'))
        total += c
        flag = '' if c >= TARGET else '  <-- 不足'
        low += c < TARGET
        print(f'{c:5d}  {p.name[:30]}{flag}')
    print(f'TOTAL {total}  不足{TARGET}字的章数 {low}')


if __name__ == '__main__':
    main()
