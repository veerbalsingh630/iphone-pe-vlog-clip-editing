"""Remove imported names that tsc reports as unused (TS6133) from the given files' import lists."""
import re, subprocess, sys
out = subprocess.run(['npx', 'tsc', '--noEmit'], capture_output=True, text=True).stdout
for f in sys.argv[1:]:
    names = set(re.findall(re.escape(f) + r"\(\d+,\d+\): error TS6133: '(\w+)'", out))
    if not names: continue
    s = open(f).read()
    head, sep, body = s.partition('\nconst ') if '\nconst ' in s else s.partition('\nexport ')
    for n in names:
        head = re.sub(r'(?<=[{,\s])' + n + r'\s*,\s*', '', head, count=1) if re.search(r'(?<=[{,\s])' + n + r'\s*,', head) else re.sub(r',\s*' + n + r'(?=\s*})', '', head, count=1)
        head = re.sub(r"import \{\s*\} from '[^']+';\n", '', head)
        head = re.sub(r"import \{" + n + r"\} from '[^']+';\n", '', head)
    open(f, 'w').write(head + sep + body)
    print(f, sorted(names))
