/* the slow loops of the ink painter: gcc -O3 -march=native -ffast-math -shared -fPIC -o pr_c.so pr_c.c -lm */
#include <math.h>
#include <stdlib.h>
#include <string.h>
#define CL(v,a,b) ((v)<(a)?(a):(v)>(b)?(b):(v))
#define MIN(a,b) ((a)<(b)?(a):(b))
#define MAX(a,b) ((a)>(b)?(a):(b))
typedef unsigned char u8;
/* ---- triangles -> distance, number of the triangle and where in it. P = corners in the camera's frame (x right, y up, z ahead) ---- */
typedef struct { float x,y,z,b[3]; } Vx;
static void one(const Vx*A,const Vx*B,const Vx*C,int id,float f,float cx,float cy,int persp,int W,int H,float*Z,int*T,float*U,float*V,const float*uv,int lay,const u8*tex,int ts,int cut){
  float ax,ay,bx,by,dx,dy,ia,ib,ic; if(persp){ ia=1/A->z; ib=1/B->z; ic=1/C->z; ax=cx+f*A->x*ia; ay=cy-f*A->y*ia; bx=cx+f*B->x*ib; by=cy-f*B->y*ib; dx=cx+f*C->x*ic; dy=cy-f*C->y*ic; } else { ia=ib=ic=1; ax=cx+f*A->x; ay=cy-f*A->y; bx=cx+f*B->x; by=cy-f*B->y; dx=cx+f*C->x; dy=cy-f*C->y; }
  float D=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy); if(fabsf(D)<1e-12f)return; float r=1/D; int x0=(int)floorf(MAX(0.f,MIN(ax,MIN(bx,dx))-.5f)),x1=(int)ceilf(MIN((float)W-1,MAX(ax,MAX(bx,dx))+.5f)),y0=(int)floorf(MAX(0.f,MIN(ay,MIN(by,dy))-.5f)),y1=(int)ceilf(MIN((float)H-1,MAX(ay,MAX(by,dy))+.5f)); if(x0>x1||y0>y1)return;
  float px=(by-dy)*r,py=(dx-bx)*r,qx=(dy-ay)*r,qy=(ax-dx)*r;
  for(int y=y0;y<=y1;y++){ float Y=y+.5f-dy; float p=px*(x0+.5f-dx)+py*Y,q=qx*(x0+.5f-dx)+qy*Y; float*z_=Z+(size_t)y*W; for(int x=x0;x<=x1;x++,p+=px,q+=qx){ if(p<-1e-6f||q<-1e-6f||p+q>1.000001f)continue; float s=1-p-q,z; if(persp)z=1/(p*ia+q*ib+s*ic); else z=p*A->z+q*B->z+s*C->z; if(!(z<z_[x]))continue;
      float u,v; if(persp){ float a=p*ia*z,b=q*ib*z,c=s*ic*z; u=a*A->b[0]+b*B->b[0]+c*C->b[0]; v=a*A->b[1]+b*B->b[1]+c*C->b[1]; } else { u=p*A->b[0]+q*B->b[0]+s*C->b[0]; v=p*A->b[1]+q*B->b[1]+s*C->b[1]; }
      if(lay>=0){ float w=1-u-v,tu=uv[0]*u+uv[2]*v+uv[4]*w,tv=uv[1]*u+uv[3]*v+uv[5]*w; int i=((int)floorf(tu*ts)%ts+ts)%ts,j=((int)floorf(tv*ts)%ts+ts)%ts; if(tex[((size_t)lay*ts+j)*ts+i]<cut)continue; }
      size_t k=(size_t)y*W+x; Z[k]=z; if(T){ T[k]=id; U[k]=u; V[k]=v; } } }
}
void raster(const float*P,int n,int id0,float f,float cx,float cy,int persp,float near,int W,int H,float*Z,int*T,float*U,float*V,const float*uv,const int*lay,const u8*tex,int ts,int cut){
  for(int i=0;i<n;i++){ const float*p=P+(size_t)i*9; Vx v[3],o[5]; for(int k=0;k<3;k++){ v[k].x=p[k*3]; v[k].y=p[k*3+1]; v[k].z=p[k*3+2]; v[k].b[0]=k==0; v[k].b[1]=k==1; v[k].b[2]=k==2; } int m=0; if(!persp){ o[0]=v[0];o[1]=v[1];o[2]=v[2];m=3; } else { int in=(v[0].z>near)+(v[1].z>near)+(v[2].z>near); if(!in)continue; if(in==3){ o[0]=v[0];o[1]=v[1];o[2]=v[2];m=3; } else for(int k=0;k<3;k++){ Vx*a=v+k,*b=v+(k+1)%3; if(a->z>near)o[m++]=*a; if((a->z>near)!=(b->z>near)){ float t=(near-a->z)/(b->z-a->z); Vx c; c.x=a->x+(b->x-a->x)*t; c.y=a->y+(b->y-a->y)*t; c.z=near; for(int e=0;e<3;e++)c.b[e]=a->b[e]+(b->b[e]-a->b[e])*t; o[m++]=c; } } }
    int l=lay?lay[i]:-1; for(int k=2;k<m;k++)one(o,o+k-1,o+k,id0+i,f,cx,cy,persp,W,H,Z,T,U,V,uv?uv+(size_t)i*6:0,l,tex,ts,cut); }
}
/* how much of a lamp's light arrives: w = points of the world, M = 3 x 4 into the lamp's picture, 5 taps; adds weight * share to acc, only where on[i] */
void lit(const float*w,const float*wt,int n,const float*M,const float*Z,int W,int H,float bias,float soft,float*acc){
  static const float O[5][2]={{0,0},{.7f,.3f},{-.3f,.7f},{-.7f,-.3f},{.3f,-.7f}}; for(int i=0;i<n;i++){ if(!(wt[i]>0))continue; const float*p=w+(size_t)i*3; float x=M[0]*p[0]+M[1]*p[1]+M[2]*p[2]+M[3],y=M[4]*p[0]+M[5]*p[1]+M[6]*p[2]+M[7],z=M[8]*p[0]+M[9]*p[1]+M[10]*p[2]+M[11]-bias; float s=0; for(int k=0;k<5;k++){ int a=(int)floorf(x+O[k][0]*soft),b=(int)floorf(y+O[k][1]*soft); if(a<0||b<0||a>=W||b>=H||Z[(size_t)b*W+a]>=z)s+=.2f; } acc[i]+=wt[i]*s; } }
/* ---- evenly spaced lines along a direction, closer where it is darker ---- */
static unsigned rs; static float rnd(void){ rs=rs*1664525u+1013904223u; return (rs>>8)*(1.f/16777216.f); }
typedef struct { int*head; int*next; float*x,*y; int*sid; int n,cap,gw,gh; float c; } Grid;
static int near_(const Grid*g,float x,float y,float d,int self){ int a=(int)((x-d)/g->c),b=(int)((x+d)/g->c),c=(int)((y-d)/g->c),e=(int)((y+d)/g->c); a=MAX(a,0);c=MAX(c,0);b=MIN(b,g->gw-1);e=MIN(e,g->gh-1); float d2=d*d; for(int j=c;j<=e;j++)for(int i=a;i<=b;i++)for(int k=g->head[j*g->gw+i];k>=0;k=g->next[k]){ if(g->sid[k]==self)continue; float X=g->x[k]-x,Y=g->y[k]-y; if(X*X+Y*Y<d2)return 1; } return 0; }
static void add_(Grid*g,float x,float y,int s){ if(g->n>=g->cap)return; int k=g->n++; g->x[k]=x;g->y[k]=y;g->sid[k]=s; int i=CL((int)(x/g->c),0,g->gw-1),j=CL((int)(y/g->c),0,g->gh-1); g->next[k]=g->head[j*g->gw+i]; g->head[j*g->gw+i]=k; }
/* T tone 0..1, (tx,ty) direction, R region (lines stay inside), S = wished distance between lines at every place. Returns the number of lines; st[k] = first point of line k, out = x,y,tone */
int hatch(const float*T,const float*tx,const float*ty,const int*R,const float*S,int W,int H,float t0,float step,float minL,float maxL,float dt,unsigned seed,float bend,int*st,int capS,float*out,int capP){
  rs=seed*7919u+17u; float smin=1e9f,smax=0; size_t N=(size_t)W*H; for(size_t i=0;i<N;i++)if(T[i]>t0){ smin=MIN(smin,S[i]); smax=MAX(smax,S[i]); } if(smax<=0){ st[0]=0; return 0; } Grid g; g.c=MAX(2.f,smin); g.gw=(int)(W/g.c)+1; g.gh=(int)(H/g.c)+1; g.cap=capP; g.n=0; g.head=malloc(sizeof(int)*g.gw*g.gh); for(int i=0;i<g.gw*g.gh;i++)g.head[i]=-1; g.next=malloc(sizeof(int)*g.cap); g.x=malloc(4*g.cap); g.y=malloc(4*g.cap); g.sid=malloc(4*g.cap);
  int gs=(int)MAX(2.f,smin*.9f),sw=W/gs+1,sh=H/gs+1,ns=sw*sh; int*ord=malloc(4*ns); for(int i=0;i<ns;i++)ord[i]=i; for(int i=ns-1;i>0;i--){ int j=(int)(rnd()*(i+1)); int t=ord[i]; ord[i]=ord[j]; ord[j]=t; } int qc=1<<18,qh=0,qt=0; float*Q=malloc(8*qc); int nl=0,np=0,si=0; float*B=malloc(8*20000),*F=malloc(8*20000);
  while(nl<capS-1&&np<capP-4096){ float x,y; if(qh!=qt){ x=Q[qh*2]; y=Q[qh*2+1]; qh=(qh+1)%qc; } else { if(si>=ns)break; int o=ord[si++]; x=(o%sw+rnd())*gs; y=(o/sw+rnd())*gs; }
    if(x<1||y<1||x>=W-1||y>=H-1)continue; size_t p=(size_t)((int)y)*W+(int)x; if(!(T[p]>t0))continue; float s0=S[p]; if(near_(&g,x,y,s0*.92f,-1))continue; int reg=R?R[p]:0; float mL=maxL*(.55f+.9f*rnd()),L=0; int nb[2]={0,0}; float cv=bend*(rnd()-.5f);
    for(int d=0;d<2;d++){ float X=x,Y=y,vx=0,vy=0,l=0; float*O=d?F:B; int n=0; while(n<9000&&l<mL*.5f){ int i=(int)X,j=(int)Y; size_t q=(size_t)j*W+i; float a=tx[q],b=ty[q]; if(n==0){ if(d){ a=-a; b=-b; } } else if(a*vx+b*vy<0){ a=-a; b=-b; } float ln=hypotf(a,b); if(ln<1e-4f)break; a/=ln; b/=ln; if(n&&a*vx+b*vy<.70f)break; { float c=cv*l*(d?-1:1),a2=a-b*c; b=b+a*c; a=a2; } vx=a; vy=b; float X2=X+a*step,Y2=Y+b*step; if(X2<1||Y2<1||X2>=W-1||Y2>=H-1)break; size_t q2=(size_t)((int)Y2)*W+(int)X2; if(!(T[q2]>t0*.86f)||(R&&R[q2]!=reg))break; if(near_(&g,X2,Y2,S[q2]*dt,-1))break; X=X2; Y=Y2; l+=step; O[n*2]=X; O[n*2+1]=Y; n++; } nb[d]=n; L+=l; }
    if(L<minL)continue; int s=np; for(int i=nb[0]-1;i>=0;i--){ out[np*3]=B[i*2]; out[np*3+1]=B[i*2+1]; np++; } out[np*3]=x; out[np*3+1]=y; np++; for(int i=0;i<nb[1];i++){ out[np*3]=F[i*2]; out[np*3+1]=F[i*2+1]; np++; } st[nl]=s;
    for(int i=s;i<np;i++){ float X=out[i*3],Y=out[i*3+1]; size_t q=(size_t)((int)Y)*W+(int)X; out[i*3+2]=T[q]; add_(&g,X,Y,nl); if((i-s)%4==0){ float a=tx[q],b=ty[q],ln=hypotf(a,b)+1e-9f,sp=S[q]*1.0f; a/=ln; b/=ln; for(int d=-1;d<2;d+=2){ int qn=(qt+1)%qc; if(qn!=qh){ Q[qt*2]=X-b*sp*d; Q[qt*2+1]=Y+a*sp*d; qt=qn; } } } } nl++; }
  st[nl]=np; free(g.head);free(g.next);free(g.x);free(g.y);free(g.sid);free(ord);free(Q);free(B);free(F); return nl; }
/* ---- a drawing one pixel thin -> chains of points, cut where lines meet. kind: 0 open, 1 closed ---- */
int chains(u8*S,int W,int H,int*st,int capS,int*out,int capP){ static const int DX[8]={1,0,-1,0,1,-1,-1,1},DY[8]={0,1,0,-1,1,1,-1,-1}; int nl=0,np=0; 
#define ON(x,y) ((x)>=0&&(y)>=0&&(x)<W&&(y)<H&&S[(size_t)(y)*W+(x)])
#define CNT(x,y,c) { c=0; for(int k_=0;k_<8;k_++)c+=ON((x)+DX[k_],(y)+DY[k_])!=0; }
  u8*C=calloc((size_t)W*H,1); for(int y=0;y<H;y++)for(int x=0;x<W;x++)if(ON(x,y)){ int c; CNT(x,y,c); C[(size_t)y*W+x]=c; }
  for(int pass=0;pass<2;pass++)for(int y=0;y<H;y++)for(int x=0;x<W;x++){ size_t p=(size_t)y*W+x; if(S[p]!=1)continue; int c=C[p]; if(pass==0&&c==2)continue; if(pass==0&&c==0){ S[p]=2; continue; }
    /* from an end or a meeting point along every free arm */ for(int k=0;k<8;k++){ int X=x+DX[k],Y=y+DY[k]; if(!ON(X,Y))continue; size_t q=(size_t)Y*W+X; if(S[q]!=1&&!(pass==0&&C[q]>2))continue; if(pass==0&&C[q]!=2){ if(q<p||c<=2&&C[q]<=2&&S[q]!=1)continue; if(nl>=capS-1||np>capP-8)break; st[nl++]=np; out[np*2]=x;out[np*2+1]=y;np++; out[np*2]=X;out[np*2+1]=Y;np++; if(C[q]==1)S[q]=2; continue; }
      if(S[q]!=1)continue; if(nl>=capS-1||np>capP-8)break; st[nl++]=np; out[np*2]=x; out[np*2+1]=y; np++; int px=x,py=y,cx=X,cy=Y; for(;;){ size_t r=(size_t)cy*W+cx; out[np*2]=cx; out[np*2+1]=cy; np++; if(np>capP-8)break; if(C[r]!=2){ if(C[r]==1)S[r]=2; break; } S[r]=2; int f=0,bx=0,by=0; for(int e=0;e<8;e++){ int ax=cx+DX[e],ay=cy+DY[e]; if((ax==px&&ay==py)||!ON(ax,ay))continue; size_t a=(size_t)ay*W+ax; if(ax==x&&ay==y&&np-st[nl-1]>3){ bx=ax;by=ay;f=2;break; } if(S[a]==1||C[a]!=2){ if(abs(ax-px)<=1&&abs(ay-py)<=1&&C[a]!=2&&S[a]!=1)continue; bx=ax;by=ay;f=1;break; } } if(!f)break; if(f==2){ out[np*2]=bx; out[np*2+1]=by; np++; break; } px=cx;py=cy;cx=bx;cy=by; }
      if(pass==1)break; }
    S[p]=2; }
  st[nl]=np; free(C); return nl; }
/* ---- brush lines on paper, for looking at them without a browser: x,y,half width; darkness multiplies ---- */
void ribbons(float*C,int W,int H,const float*pt,const int*st,const float*ink,int n){ float*m=calloc((size_t)W*H,4);
  for(int s=0;s<n;s++){ int a=st[s],b=st[s+1]; if(b-a<2)continue; int X0=W,X1=-1,Y0=H,Y1=-1; for(int i=a;i<b-1;i++){ const float*p=pt+i*3,*q=p+3; float r=MAX(p[2],q[2])+1; int x0=MAX(0,(int)floorf(MIN(p[0],q[0])-r)),x1=MIN(W-1,(int)ceilf(MAX(p[0],q[0])+r)),y0=MAX(0,(int)floorf(MIN(p[1],q[1])-r)),y1=MIN(H-1,(int)ceilf(MAX(p[1],q[1])+r)); if(x0>x1||y0>y1)continue; X0=MIN(X0,x0);X1=MAX(X1,x1);Y0=MIN(Y0,y0);Y1=MAX(Y1,y1); float dx=q[0]-p[0],dy=q[1]-p[1],l=dx*dx+dy*dy+1e-9f;
      for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){ float ex=x+.5f-p[0],ey=y+.5f-p[1],t=CL((ex*dx+ey*dy)/l,0.f,1.f),d=hypotf(ex-dx*t,ey-dy*t),w=p[2]+(q[2]-p[2])*t,c=w<.5f?CL(1-d,0.f,1.f)*w*2:CL(w+.5f-d,0.f,1.f); size_t k=(size_t)y*W+x; if(c>m[k])m[k]=c; } }
    for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){ size_t k=(size_t)y*W+x; if(m[k]>0){ C[k]*=1-m[k]*ink[s]; m[k]=0; } } } free(m); }
/* ---- from the poster painter: lines that follow the flow of a picture ---- */
static inline float bil1(const float*im,int h,int w,float x,float y){ x=CL(x,0.f,w-1.001f); y=CL(y,0.f,h-1.001f); int i=(int)x,j=(int)y; float u=x-i,v=y-j; const float*a=im+j*w+i,*b=a+w; return (a[0]*(1-u)+a[1]*u)*(1-v)+(b[0]*(1-u)+b[1]*u)*v; }
/* blur along the flow, with a Gaussian of sm pixels */
void along(const float*a,const float*tx,const float*ty,int h,int w,float sm,float step,float*out){ int n=(int)ceilf(sm*2/step); float*g=malloc((n+1)*4); float tot=0; for(int i=0;i<=n;i++){ g[i]=expf(-(i*step)*(i*step)/(2*sm*sm)); tot+=i?2*g[i]:g[i]; }
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){ int p=y*w+x; float s=a[p]; for(int d=-1;d<2;d+=2){ float X=x,Y=y,vx=tx[p]*d,vy=ty[p]*d; for(int i=1;i<=n;i++){ X+=vx*step; Y+=vy*step; s+=g[i]*bil1(a,h,w,X,Y); int xi=CL((int)(X+.5f),0,w-1),yi=CL((int)(Y+.5f),0,h-1),q=yi*w+xi; float ux=tx[q],uy=ty[q]; if(ux*vx+uy*vy<0){ux=-ux;uy=-uy;} vx=ux; vy=uy; } } out[p]=s/tot; } free(g); }
/* difference of two Gaussians across the flow */
void across(const float*a,const float*tx,const float*ty,int h,int w,float sc,float ss,float tau,float*out){ int n=(int)ceilf(ss*2.2f); float*ga=malloc((n+1)*4),*gb=malloc((n+1)*4),wa=1,wb=1; for(int i=1;i<=n;i++){ ga[i]=expf(-(float)i*i/(2*sc*sc)); gb[i]=expf(-(float)i*i/(2*ss*ss)); wa+=2*ga[i]; wb+=2*gb[i]; }
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){ int p=y*w+x; float nx=-ty[p],ny=tx[p],A=a[p],B=a[p]; for(int i=1;i<=n;i++){ float v=bil1(a,h,w,x+nx*i,y+ny*i)+bil1(a,h,w,x-nx*i,y-ny*i); A+=ga[i]*v; B+=gb[i]*v; } out[p]=A/wa-tau*B/wb; } free(ga); free(gb); }
