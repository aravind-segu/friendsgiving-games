import json, sys, urllib.parse, urllib.request, os, re
out = sys.argv[1]
queries = json.loads(sys.argv[2])  # {slug: query}
UA = {"User-Agent": "party-game-image-fetcher/0.1"}
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20).read()
manifest = json.load(open(os.path.join(out,"manifest.json"))) if os.path.exists(os.path.join(out,"manifest.json")) else []
import time
for slug, q in queries.items():
    time.sleep(4)
    api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
        "gsrsearch": q + " filetype:bitmap", "gsrlimit": 3, "prop": "imageinfo",
        "iiprop": "url", "iiurlwidth": 900})
    try:
        pages = json.loads(get(api)).get("query", {}).get("pages", {})
    except Exception as e:
        print("ERR", slug, e); continue
    for i, p in enumerate(sorted(pages.values(), key=lambda p: p.get("index", 0))):
        ii = p["imageinfo"][0]
        url = ii.get("thumburl") or ii["url"]
        ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or ".jpg"
        fn = f"{slug}_{i+1}{ext}"
        try:
            time.sleep(2); open(os.path.join(out, fn), "wb").write(get(url))
            manifest.append({"file": fn, "title": p["title"], "page": ii["descriptionurl"]})
            print("OK", fn, p["title"])
        except Exception as e:
            print("ERR", fn, e)
json.dump(manifest, open(os.path.join(out, "manifest.json"), "w"), indent=1)
