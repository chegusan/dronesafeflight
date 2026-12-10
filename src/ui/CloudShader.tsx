import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main(){v_uv=a_pos*.5+.5;gl_Position=vec4(a_pos,0.,1.);}`;

const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform float u_count;
uniform vec3 u_cloud;
uniform vec3 u_skyTop;
uniform vec3 u_skyBottom;
const mat2 R=mat2(.80,.60,-.60,.80);
float hash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.17)))*26737.367);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=hash(i),b=hash(i+vec2(1,0)),c=hash(i+vec2(0,1)),d=hash(i+1.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=R*p*2.03+19.19;a*=.5;}return s;}
float billow(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*(1.-abs(2.*noise(p)-1.));p=R*p*2.11+13.37;a*=.5;}return s;}
float density(vec2 p,vec2 c,vec2 r,float seed,float t){vec2 q=p-c;float ry=q.y>0.?r.y:r.y*.42;float env=1.-length(vec2(q.x/r.x,q.y/ry));if(env<-.35)return 0.;vec2 dp=q*(2.4/r.x)+seed;dp+=.6*vec2(fbm(dp*1.4+t*.04),fbm(dp*1.4+7.7-t*.03));return env+(billow(dp*1.6)-.62)*.62;}
vec3 shade(vec3 color,vec3 sky,vec2 p,vec2 c,vec2 r,float seed,float t,float dist){float d=density(p,c,r,seed,t);if(d<.02)return color;float up=density(p+vec2(0,r.y*.55),c,r,seed,t);float oc=clamp((up-d)*1.1+d*.55,0.,1.);vec3 lit=u_cloud*1.04,shadow=mix(u_cloud*.60,sky,.38),cc=mix(lit,shadow,oc*.85);float alpha=smoothstep(.02,.38,d);float rim=smoothstep(.02,.14,d)*(1.-smoothstep(.14,.40,d));cc+=rim*.10;cc=mix(cc,sky,dist*.35);alpha*=mix(1.,.8,dist);return mix(color,cc,alpha);}
vec3 pass(vec3 color,vec3 sky,vec2 p,float aspect,float t,float spd,float phase,float y,vec2 r,float seed,float dist){float x=mix(-r.x-.25,aspect+r.x+.25,fract(t*spd+phase));float cy=y+sin(t*.05+phase*6.2831)*.012;return shade(color,sky,p,vec2(x,cy),r,seed,t,dist);}
void main(){float aspect=u_res.x/u_res.y;vec2 p=vec2(v_uv.x*aspect,v_uv.y);float t=u_time;vec3 sky=mix(u_skyBottom,u_skyTop,v_uv.y);vec3 color=sky;color=mix(color,u_skyBottom*1.06,smoothstep(.35,0.,v_uv.y)*.5);vec2 sun=vec2(aspect*.78,.92);float sd=length(p-sun);color+=vec3(1.,.95,.82)*exp(-sd*sd*5.)*.18;float band=smoothstep(.55,.8,v_uv.y)*(1.-smoothstep(.9,1.,v_uv.y));if(band>.01){float streak=fbm(vec2(p.x*1.6-t*.006,p.y*12.));color=mix(color,u_cloud*.98,smoothstep(.52,.78,streak)*band*.25);}if(u_count>4.5)color=pass(color,sky,p,aspect,t,.008,.62,.73,vec2(.24,.12),71.3,.85);if(u_count>3.5)color=pass(color,sky,p,aspect,t,.011,.33,.60,vec2(.34,.16),17.3,.55);if(u_count>2.5)color=pass(color,sky,p,aspect,t,.013,.80,.47,vec2(.30,.15),29.9,.45);if(u_count>1.5)color=pass(color,sky,p,aspect,t,.016,.05,.35,vec2(.46,.20),91.1,.15);color=pass(color,sky,p,aspect,t,.020,.48,.20,vec2(.56,.24),57.2,0.);gl_FragColor=vec4(color,1.);}`;

function rgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [0, 2, 4].map(
    (at) => Number.parseInt(value.slice(at, at + 2), 16) / 255,
  ) as [number, number, number];
}

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const value = gl.createShader(type);
  if (!value) return null;
  gl.shaderSource(value, source);
  gl.compileShader(value);
  if (!gl.getShaderParameter(value, gl.COMPILE_STATUS)) {
    gl.deleteShader(value);
    return null;
  }
  return value;
}

export default function CloudShader({
  className = "",
  speed = 0.6,
  count = 5,
  cloudColor = "#7f93b3",
  skyTopColor = "#050f24",
  skyBottomColor = "#0b3c8c",
}: {
  className?: string;
  speed?: number;
  count?: number;
  cloudColor?: string;
  skyTopColor?: string;
  skyBottomColor?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const gl = element?.getContext("webgl", { alpha: false, antialias: false });
    if (!element || !gl) return;
    const vert = shader(gl, gl.VERTEX_SHADER, VERT);
    const frag = shader(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vert || !frag) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.bindAttribLocation(program, 0, "a_pos");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uniforms = {
      res: gl.getUniformLocation(program, "u_res"),
      time: gl.getUniformLocation(program, "u_time"),
      count: gl.getUniformLocation(program, "u_count"),
      cloud: gl.getUniformLocation(program, "u_cloud"),
      top: gl.getUniformLocation(program, "u_skyTop"),
      bottom: gl.getUniformLocation(program, "u_skyBottom"),
    };
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const start = performance.now();
    let frame = 0;
    let alive = true;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      element.width = Math.max(1, Math.floor(element.clientWidth * dpr));
      element.height = Math.max(1, Math.floor(element.clientHeight * dpr));
      gl.viewport(0, 0, element.width, element.height);
      gl.uniform2f(uniforms.res, element.width, element.height);
    };
    const draw = (now: number) => {
      if (!alive) return;
      resize();
      const cloud = rgb(cloudColor);
      const top = rgb(skyTopColor);
      const bottom = rgb(skyBottomColor);
      gl.uniform1f(uniforms.time, reduced ? 0 : ((now - start) / 1000) * speed);
      gl.uniform1f(uniforms.count, Math.min(6, Math.max(1, count)));
      gl.uniform3f(uniforms.cloud, ...cloud);
      gl.uniform3f(uniforms.top, ...top);
      gl.uniform3f(uniforms.bottom, ...bottom);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced) frame = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(
      () => reduced && draw(performance.now()),
    );
    observer.observe(element);
    frame = requestAnimationFrame(draw);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, [speed, count, cloudColor, skyTopColor, skyBottomColor]);

  return (
    <canvas
      ref={canvas}
      className={`cloud-shader ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
