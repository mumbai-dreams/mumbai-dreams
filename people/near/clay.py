"""plain clay pictures of meshes: clay([(P,T,colour,normals or None),...], out, views=[(turn, height angle, distance, (x,y,z), fov)], size)"""

import numpy as np
from gl import *
from mesh import normals

VS = 'uniform mat4 V,P; in vec3 position,normal,color; out vec3 N,Q,c; void main(){ N=mat3(V)*normal; vec4 e=V*vec4(position,1.); Q=e.xyz; c=color; gl_Position=P*e; }'
FS = 'in vec3 N,Q,c; out vec4 o; void main(){ vec3 n=normalize(N); if(!gl_FrontFacing) n=-n; vec3 v=normalize(-Q),l=normalize(vec3(-.6,.65,.45)); float a=max(dot(n,l),0.)*.8+.14+.18*max(dot(n,normalize(vec3(.85,.1,.25))),0.); float s=pow(max(dot(n,normalize(v+l)),0.),40.)*.18; o=vec4(pow(c*a+s,vec3(1./2.2)),1.); }'


def clay(L, out, views, size=(520, 640), cols=None, msaa=4):
    W, H = size
    n = len(views)
    cols = cols or n
    rows = -(-n // cols)
    g = GL(W * cols, H * rows, msaa)
    pr = g.prog(VS, FS)
    g.target(clear=(0.33, 0.36, 0.40, 1))
    ms = []
    for P, T, c, N in L:
        N = normals(dict(P=P, T=T)) if N is None else N
        c = np.broadcast_to(np.asarray(c, float), (len(P), 3))
        ms.append(g.mesh(T, position=P, normal=N, color=c))
    for i, (az, el, d, at, fov) in enumerate(views):
        a, e = np.radians(az), np.radians(el)
        V, Pm = look([at[0] + np.sin(a) * np.cos(e) * d, at[1] + np.sin(e) * d, at[2] + np.cos(a) * np.cos(e) * d], at, fov, W / H)
        G.glViewport((i % cols) * W, (rows - 1 - i // cols) * H, W, H)
        for m in ms:
            g.draw(pr, m, V=V, P=Pm)
    g.resolve()
    save(g.read(), out)
