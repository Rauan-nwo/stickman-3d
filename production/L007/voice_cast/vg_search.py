# -*- coding: utf-8 -*-
"""vg_search.py — каталог Cartesia в VoiceGen: python vg_search.py official|shared|<query>  -> vg_catalog_<x>.json + печать"""
import json, os, sys, urllib.parse
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', 'L006', 'voice_vg'))
import vg_voice as V
for q in sys.argv[1:]:
    allv = []; page = 1
    while True:
        par = {'category': q, 'page': page, 'page_size': 100} if q in ('official', 'shared') else {'query': q, 'category': 'all', 'page': page, 'page_size': 100}
        r = V.http('GET', '/api/v1/client/cartesia/voices?' + urllib.parse.urlencode(par)); allv += r['voices']
        if page >= r['total_pages'] or page >= 10: break
        page += 1
    json.dump(allv, open(os.path.join(D, f'vg_catalog_{q}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('##', q, len(allv))
    for v in allv:
        if v.get('language') in (None, 'en'): print(v['voice_id'], '|', v['name'], '|', v.get('gender'), '|', (v.get('description') or '')[:110])
