/* fewer triangles: a point is drawn onto its neighbour where that changes the shape least (quadric error). Points stay original points, so skin weights and normals stay theirs;
   seams of the pictures, borders between materials and open edges are only shortened along themselves.
   simp(n, P[n][3], m, T[m][3] points, C[m][3] corners, k[m] material, want, keep[n] extra cost) : T and C are rewritten, returns the new number of triangles. gcc -O3 -shared -fPIC -o simp.so simp.c -lm */
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef double Q[10];
typedef struct { double c; int u, v, su, sv; } H;
static H *h; static int hn, hc;
static void push(H x){ if(hn==hc){ hc=hc?hc*2:65536; h=realloc(h,hc*sizeof(H)); } int i=hn++; while(i){ int p=(i-1)/2; if(h[p].c<=x.c) break; h[i]=h[p]; i=p; } h[i]=x; }
static H pop(void){ H r=h[0],x=h[--hn]; int i=0; for(;;){ int c=2*i+1; if(c>=hn) break; if(c+1<hn&&h[c+1].c<h[c].c) c++; if(h[c].c>=x.c) break; h[i]=h[c]; i=c; } h[i]=x; return r; }
static void addp(double*q,const double*n,double d,double w){ q[0]+=w*n[0]*n[0]; q[1]+=w*n[0]*n[1]; q[2]+=w*n[0]*n[2]; q[3]+=w*n[0]*d; q[4]+=w*n[1]*n[1]; q[5]+=w*n[1]*n[2]; q[6]+=w*n[1]*d; q[7]+=w*n[2]*n[2]; q[8]+=w*n[2]*d; q[9]+=w*d*d; }
static double ev(const double*a,const double*b,const double*p){ double q[10]; for(int i=0;i<10;i++) q[i]=a[i]+b[i]; double x=p[0],y=p[1],z=p[2]; return q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9]; }
static void nrm(const double*P,int a,int b,int c,double*n){ double u[3],v[3]; for(int i=0;i<3;i++){ u[i]=P[b*3+i]-P[a*3+i]; v[i]=P[c*3+i]-P[a*3+i]; } n[0]=u[1]*v[2]-u[2]*v[1]; n[1]=u[2]*v[0]-u[0]*v[2]; n[2]=u[0]*v[1]-u[1]*v[0]; }
typedef struct { int n,c,*a; } V;
static void vadd(V*v,int x){ if(v->n==v->c){ v->c=v->c?v->c*2:8; v->a=realloc(v->a,v->c*sizeof(int)); } v->a[v->n++]=x; }
int simp(int n,const double*P,int m,int*T,int*C,const int*K,int want,const double*keep){
 V*L=calloc(n,sizeof(V)); Q*q=calloc(n,sizeof(Q)); char*dead=calloc(m,1),*gone=calloc(n,1); int*st=calloc(n,sizeof(int)); hn=0;
 for(int t=0;t<m;t++){ double w[3]; nrm(P,T[t*3],T[t*3+1],T[t*3+2],w); double l=sqrt(w[0]*w[0]+w[1]*w[1]+w[2]*w[2]); if(l<1e-16){ dead[t]=1; continue; } double e[3]={w[0]/l,w[1]/l,w[2]/l}; const double*p=P+T[t*3]*3; double d=-(e[0]*p[0]+e[1]*p[1]+e[2]*p[2]); for(int i=0;i<3;i++){ addp(q[T[t*3+i]],e,d,l*.5); vadd(L+T[t*3+i],t); } }
 int live=0; for(int t=0;t<m;t++) live+=!dead[t];
 /* edges that only one triangle has, or two of different material or picture: a wall stands on them */
#define EACH(u,t) for(int i_=0,t;i_<L[u].n;i_++) if(!dead[t=L[u].a[i_]])
#define IDX(t,x) (T[(t)*3]==(x)?0:T[(t)*3+1]==(x)?1:T[(t)*3+2]==(x)?2:-1)
 for(int t=0;t<m;t++) if(!dead[t]) for(int i=0;i<3;i++){ int a=T[t*3+i],b=T[t*3+(i+1)%3],o=-1; EACH(a,s) if(s!=t&&IDX(s,b)>=0) o=s; int hard=o<0||K[o]!=K[t]||C[o*3+IDX(o,a)]!=C[t*3+i]||C[o*3+IDX(o,b)]!=C[t*3+(i+1)%3]; if(!hard) continue; double w[3],e[3],c[3]; nrm(P,T[t*3],T[t*3+1],T[t*3+2],w); for(int k=0;k<3;k++) e[k]=P[b*3+k]-P[a*3+k]; c[0]=e[1]*w[2]-e[2]*w[1]; c[1]=e[2]*w[0]-e[0]*w[2]; c[2]=e[0]*w[1]-e[1]*w[0]; double l=sqrt(c[0]*c[0]+c[1]*c[1]+c[2]*c[2]),el=e[0]*e[0]+e[1]*e[1]+e[2]*e[2]; if(l<1e-20) continue; for(int k=0;k<3;k++) c[k]/=l; double d=-(c[0]*P[a*3]+c[1]*P[a*3+1]+c[2]*P[a*3+2]); addp(q[a],c,d,el*(o<0?6.:1.5)); addp(q[b],c,d,el*(o<0?6.:1.5)); }
#define COST(u,v) (ev(q[u],q[v],P+(v)*3)*(1.+keep[u])+1e-13)
 for(int t=0;t<m;t++) if(!dead[t]) for(int i=0;i<3;i++){ int a=T[t*3+i],b=T[t*3+(i+1)%3]; push((H){COST(a,b),a,b,0,0}); push((H){COST(b,a),b,a,0,0}); }
 while(live>want&&hn){ H x=pop(); int u=x.u,v=x.v; if(gone[u]||gone[v]||st[u]!=x.su||st[v]!=x.sv) continue;
  /* the triangles on both sides of the edge tell which corner becomes which */ int side[2],ns=0; EACH(u,t) if(IDX(t,v)>=0){ if(ns<2) side[ns]=t; ns++; } if(ns<1||ns>2) continue; int ok=1; int cu[2],cv[2],ck[2]; for(int i=0;i<ns;i++){ cu[i]=C[side[i]*3+IDX(side[i],u)]; cv[i]=C[side[i]*3+IDX(side[i],v)]; ck[i]=K[side[i]]; }
  /* is u on an open edge? then only along it */ int open=0; EACH(u,t){ int i=IDX(t,u); for(int k=1;k<3;k++){ int w=T[t*3+(i+k)%3],c=0; EACH(u,s) if(IDX(s,w)>=0) c++; if(c==1) open=1; if(c>2) ok=0; } } if(open&&ns!=1) ok=0; if(!open&&ns!=2) ok=0; if(!ok) continue;
  /* neighbours in common: exactly those of the two triangles */ int com=0; EACH(u,t){ int i=IDX(t,u); int w=T[t*3+(i+1)%3]; if(w!=v){ int hit=0; EACH(v,s) if(IDX(s,w)>=0){ hit=1; break; } com+=hit; } if(open){ w=T[t*3+(i+2)%3]; int c=0; EACH(u,s) if(IDX(s,w)>=0) c++; if(c==1&&w!=v){ int hit=0; EACH(v,s) if(IDX(s,w)>=0){ hit=1; break; } com+=hit; } } } if(com>ns) continue;
  EACH(u,t){ int i=IDX(t,u),j=IDX(t,v); if(j>=0) continue; int c=C[t*3+i],f=0; for(int k=0;k<ns;k++) if(cu[k]==c&&ck[k]==K[t]) f=1; if(!f){ ok=0; break; } double a[3],b[3]; int A[3]={T[t*3],T[t*3+1],T[t*3+2]}; nrm(P,A[0],A[1],A[2],a); A[i]=v; nrm(P,A[0],A[1],A[2],b); double d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2],la=sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]),lb=sqrt(b[0]*b[0]+b[1]*b[1]+b[2]*b[2]); if(d<.25*la*lb||lb<1e-14){ ok=0; break; } } if(!ok) continue;
  int nu=L[u].n; for(int i_=0;i_<nu;i_++){ int t=L[u].a[i_]; if(dead[t]) continue; if(IDX(t,v)>=0){ dead[t]=1; live--; continue; } int i=IDX(t,u),c=C[t*3+i]; for(int k=0;k<ns;k++) if(cu[k]==c&&ck[k]==K[t]){ C[t*3+i]=cv[k]; break; } T[t*3+i]=v; vadd(L+v,t); }
  gone[u]=1; for(int i=0;i<10;i++) q[v][i]+=q[u][i]; st[v]++; int k=0; for(int i=0;i<L[v].n;i++) if(!dead[L[v].a[i]]) L[v].a[k++]=L[v].a[i]; L[v].n=k; EACH(v,t) for(int i=0;i<3;i++){ int w=T[t*3+i]; if(w!=v){ push((H){COST(w,v),w,v,st[w],st[v]}); push((H){COST(v,w),v,w,st[v],st[w]}); } } }
 int o=0; for(int t=0;t<m;t++) if(!dead[t]){ if(o!=t){ memmove(T+o*3,T+t*3,12); memmove(C+o*3,C+t*3,12); } ((int*)K)[o]=K[t]; o++; }
 for(int i=0;i<n;i++) free(L[i].a); free(L); free(q); free(dead); free(gone); free(st); return o; }
