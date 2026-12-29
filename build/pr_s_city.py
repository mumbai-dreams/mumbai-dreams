"""The bay at night from the hill: one lamp after the other goes on along the sea. Nobody in the picture"""

from pr_build import *
import pr_s_night


def make(K=1.5):
    L = pr_s_night.make(K, man=False)
    for l in L:  # a few houses on the near slope stick out above the edge of the hill: away with them
        if l.name == 'city':
            l.ink.L = [
                s
                for s in l.ink.L
                if not (
                    (s[1] in (0, 1, 2, 3) and s[0][:, 1].mean() > 792 and s[0][:, 0].mean() > 560 and (s[1] < 2 or np.ptp(s[0][:, 0]) < 9))
                    or (s[1] == 5 and s[0][:, 1].mean() > 800 and s[0][:, 0].mean() > 560 and np.ptp(s[0][:, 0]) < 3)
                )
            ]
    for l in L:  # night: the wash is nearly pure ink here, so that the lamps shine
        l.k['tint'] = DEEP
        l.wash = (
            np.clip(l.wash * 1.25, 0, 0.95)
            if l.name == 'sky'
            else np.clip(l.wash * 1.18 + 0.05 * (l.wash > 0.02), 0, 0.95) if l.name == 'city' else l.wash
        )
    return L
