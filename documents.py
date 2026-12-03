"""Extract bounded, local PDF/XLSX/text inputs. No network requests."""
import json, sys, subprocess, zipfile, xml.etree.ElementTree as ET
from pathlib import Path

path, kind = Path(sys.argv[1]), sys.argv[2]
lines, pages = [], []
if kind == '.pdf':
    data = subprocess.run(['pdftotext', '-bbox-layout', str(path), '-'], check=True, capture_output=True, timeout=35).stdout
    root = ET.fromstring(data)
    ns = {'h': 'http://www.w3.org/1999/xhtml'}
    for number, page in enumerate(root.findall('.//h:page', ns), 1):
        pages.append({'number': number, 'width': float(page.attrib['width']), 'height': float(page.attrib['height'])})
        for line in page.findall('.//h:line', ns):
            text = ' '.join(w.text or '' for w in line.findall('h:word', ns))
            if text.strip():
                lines.append({'id': f'p{number}-l{len(lines)+1}', 'text': text, 'page': number,
                              'box': [float(line.attrib[k]) for k in ('xMin','yMin','xMax','yMax')]})
    if not lines:
        raise ValueError('This PDF has no extractable text. OCR it first, then upload the searchable PDF.')
elif kind == '.xlsx':
    ns={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    with zipfile.ZipFile(path) as z:
        if sum(i.file_size for i in z.infolist()) > 30000000:
            raise ValueError('Expanded workbook exceeds 30 MB.')
        strings=[]
        if 'xl/sharedStrings.xml' in z.namelist():
            strings=[''.join(x.itertext()) for x in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('s:si',ns)]
        rels={r.attrib['Id']:r.attrib['Target'] for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
        for sheet in ET.fromstring(z.read('xl/workbook.xml')).findall('s:sheets/s:sheet',ns):
            rid=sheet.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']
            target=rels[rid].lstrip('/'); target=target if target.startswith('xl/') else 'xl/'+target
            for row in ET.fromstring(z.read(target)).findall('.//s:row',ns):
                values=[]
                for cell in row.findall('s:c',ns):
                    v=cell.find('s:v',ns); inline=cell.find('s:is',ns)
                    value=v.text or '' if v is not None else ''.join(inline.itertext()) if inline is not None else ''
                    if cell.attrib.get('t')=='s' and value: value=strings[int(value)]
                    if value: values.append(cell.attrib['r']+'='+value)
                if values: lines.append({'id':sheet.attrib['name']+'!row'+row.attrib['r'],'text':' | '.join(values)})
else:
    text=path.read_text(encoding='utf-8-sig')
    lines=[{'id':f'line-{n}','text':v} for n,v in enumerate(text.splitlines(),1) if v.strip()]
if len(lines)>10000 or sum(len(x['text']) for x in lines)>400000:
    raise ValueError('Document text is too large. Upload a focused artwork/specification.')
print(json.dumps({'lines':lines,'pages':pages}))
