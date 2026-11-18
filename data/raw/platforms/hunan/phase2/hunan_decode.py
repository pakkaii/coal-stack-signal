"""Decode a saved response from the Hunan disclosure platform (offline; makes no network request).

The platform's public page (js/app.ab46183a.js, module 8334) ships an RSA key to every visitor and its
own response handler decodes each element of the "data" array with it, joins the pieces and parses the
result as JSON. This script does the same to a saved raw response, reading the key from the saved copy
of that public script. Usage: python hunan_decode.py <app.js> <raw.json> [<raw.json> ...]
Writes <raw>.decoded.json next to each raw file.
"""
import base64, json, re, sys
sys.stdout.reconfigure(encoding="utf-8")

def der_items(b, pos=0, end=None):
    end = len(b) if end is None else end
    while pos < end:
        tag = b[pos]; ln = b[pos+1]; pos += 2
        if ln & 0x80:
            n = ln & 0x7f; ln = int.from_bytes(b[pos:pos+n], 'big'); pos += n
        yield tag, b[pos:pos+ln]
        pos += ln

def load_key(app_js):
    s = open(app_js, encoding='utf-8').read()
    m = re.search(r'const i="(MII[A-Za-z0-9+/=]+)";function s\(e\)\{const t=new o\["JSEncrypt"\]', s)
    der = base64.b64decode(m.group(1))
    outer = list(der_items(list(der_items(der))[0][1]))      # version, algid, octet string
    inner = list(der_items(list(der_items(outer[2][1]))[0][1]))  # RSAPrivateKey sequence
    n = int.from_bytes(inner[1][1], 'big'); d = int.from_bytes(inner[3][1], 'big')
    return n, d

def dec_chunk(c, n, d):
    k = (n.bit_length() + 7) // 8
    em = pow(int.from_bytes(c, 'big'), d, n).to_bytes(k, 'big')
    assert em[0] == 0 and em[1] == 2, 'bad padding'
    return em[em.index(b'\x00', 2) + 1:]

def decode(raw_path, n, d):
    j = json.load(open(raw_path, encoding='utf-8'))
    data = j.get('data')
    out = {'code': j.get('code'), 'msg': j.get('msg')}
    if isinstance(data, list) and data and all(isinstance(x, str) for x in data):
        k = (n.bit_length() + 7) // 8
        buf = b''
        for x in data:
            raw = base64.b64decode(x)
            for i in range(0, len(raw), k):
                buf += dec_chunk(raw[i:i+k], n, d)
        out['data'] = json.loads(buf.decode('utf-8'))
    else:
        out['data'] = data
    return out

if __name__ == '__main__':
    n, d = load_key(sys.argv[1])
    for p in sys.argv[2:]:
        o = decode(p, n, d)
        dst = re.sub(r'\.json$', '', p) + '.decoded.json'
        json.dump(o, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(dst, 'code', o['code'], o['msg'], type(o['data']).__name__, (len(o['data']) if hasattr(o['data'], '__len__') else ''))
