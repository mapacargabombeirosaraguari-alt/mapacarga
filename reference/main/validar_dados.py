"""Verificador local determinístico do pacote; não comunica pela rede."""
from pathlib import Path
from collections import defaultdict
import json, hashlib, argparse, re
p=argparse.ArgumentParser()
p.add_argument('--export-json',type=Path)
a=p.parse_args()
base=Path(__file__).resolve().parent
rows=defaultdict(dict); metas={}
for n in range(4,11):
    files=list(base.glob(f'{n:02d}_DADOS_*.md'))
    assert len(files)==1, f'Parte {n} ausente ou duplicada'
    active=False; s=None
    for line in files[0].read_text(encoding='utf-8').splitlines():
        if line==chr(96)*3+'jsonl': active=True; s=None; continue
        if line==chr(96)*3: active=False; continue
        if not active:continue
        obj=json.loads(line)
        if 'sheet' in obj:
            s=obj['sheet']
            m={k:v for k,v in obj.items() if k not in ('part','part_rows')}
            if s in metas: assert metas[s]==m, f'Metadados conflitantes: {s}'
            metas[s]=m;rows[s]
        else:
            assert s is not None
            r=obj['row']
            assert r not in rows[s], f'Linha duplicada {s}:{r}'
            assert len(obj['values'])==metas[s]['excel_max_column']
            rows[s][r]=line
assert len(metas)==31
total=0; export={}
for s,m in metas.items():
    lines=[rows[s][r] for r in sorted(rows[s])]
    assert len(lines)==m['nonempty_rows'], f'Contagem: {s}'
    h=hashlib.sha256('\n'.join(lines).encode('utf-8')).hexdigest()
    assert h==m['sha256'],f'Hash: {s}'
    decoded=[json.loads(l) for l in lines]
    if decoded:assert decoded[0]['values']==m['header']
    total+=m['data_rows']
    export[s]={'metadata':m,'rows':decoded}
    print(f'{s}: {m["data_rows"]} registros OK')
assert total==1888
print(f'OK: {len(metas)} abas, {total} registros; hashes verificados.')
if a.export_json:
    if a.export_json.exists():raise RuntimeError('Destino já existe; não sobrescrever.')
    a.export_json.write_text(json.dumps(export,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print('JSON gerado em',a.export_json)
