"""pr_run.py cops hand ... : draws the named pictures one after the other, keeps them in art/dr and leaves a look at each in shots/s_name.jpg"""

import sys, importlib, gc, traceback

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pr_ink, pr_build as P
from pr_pack import save

for n in sys.argv[1:]:
    try:
        m = importlib.import_module('pr_s_' + n)
        L = m.make()
        save(n, L, **getattr(m, 'KEEP', {}))
        if n != 'crowd':
            P.look(L, f's_{n}.jpg', 1.0)
        P.say('DONE', n)
    except Exception:
        print('ERROR', n, traceback.format_exc()[-1500:], flush=True)
    pr_ink._M.clear()
    gc.collect()
