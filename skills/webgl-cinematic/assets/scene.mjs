import { poseAt } from './timeline.mjs'

// Meridian • [orbit angle in radians, camera height, distance, aim height]
const shots = [
  [0, [-.46, .61, 11, 1.53], [-.08, .52, 8.3, 1.59]],
  [3, [.64, .64, 6.4, 1.64], [.41, .25, 7.3, 1.73]],
  [5, [.13, .62, 8.7, 1.45], [-.11, .68, 13, 1.51]]
]

const fragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform vec4 pose;
uniform float time;
out vec4 color;
const vec3 gold=vec3(1.,.42,.13);
float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p) {
  float a=.52, v=0.;
  for(int i=0;i<5;++i) {
    v+=a*noise(p);
    p=mat2(1.6,-1.3,1.3,1.6)*p+1.3;
    a*=.5;
  }
  return v;
}
float line(float d, float width) {
  return 1.-smoothstep(width,width+max(.002,3./size.y),abs(d));
}
vec3 sky(vec3 ro,vec3 rd) {
  float h=max(0.,rd.y);
  vec3 p=ro+rd*max(0.,ro.z)/max(.001,-rd.z);
  vec2 q=p.xy-vec2(0,1.94);
  float r=length(q);
  float a=atan(q.y,q.x);
  vec3 c=mix(vec3(.45,.39,.38),vec3(.006,.022,.06),smoothstep(.0,.32,h));
  vec2 st=rd.xy*320.;
  c+=step(.995,hash(floor(st)))*smoothstep(.28,.0+0.5,1.-length(fract(st)-.5)*2.)*.38;
  c+=vec3(.06,.19,.28)*pow(fbm(rd.xy*5.+vec2(.01*time,0)),3.);
  c+=gold*.72*exp(-.48*r);
  for(int i=0;i<5;i++) {
    float f=float(i);
    float peak=fbm(vec2(3.*rd.x+f*7.,f*23.))-.31;
    float mask=smoothstep(-.001,.001,peak*.42+.03-.018*f-h);
    c=mix(c,mix(vec3(.29,.22,.23),vec3(.008,.025,.038),f*.25)
           +gold*exp(-r*.8)*(.66-.14*f),mask);
  }
  // Segmented brass orbital rings on a vertical plane through the origin.
  float b=a+.16*time;
  float groove=fract(60.*b/6.283185);
  float rim=abs(r-1.72);
  if(rim<.062 && groove>.046) {
    c=vec3(.015,.019,.022)+gold*(.24*pow(max(0.,sin(3.*a)),6.)+
      .10*hash(vec2(floor(60.*b/6.283185),0.))+.13*groove);
  }
  c+=gold*(line(rim-.060,.002)*.7+line(r-1.56,.002)*1.4);
  c+=gold*line(r-1.84,.003)*step(.1,fract(12.*a/6.283185-.09*time));
  c+=gold*line(r-1.65,.022)*step(.85,fract(144.*b/6.283185))*.63;
  for(int i=0;i<9;i++){
    float theta=6.283185*float(i)/9.-time*.22;
    float d=length(q-vec2(cos(theta),sin(theta))*1.84);
    c+=gold*(exp(-20.*d)+line(d,.013)*2.);
  }
  float corona=fbm(vec2(cos(a),sin(a))*6.+r*3.+time*.28);
  c+=gold*exp(-2.*abs(r-1.06))*(.4+corona*1.64);
  c=mix(vec3(.004,.009,.018)+vec3(.007,.027,.05)*r*r,c,smoothstep(1.038,1.051,r));
  c+=gold*(.7+corona)*(.026/(.003+abs(r-1.05)))*smoothstep(.93,1.05,r);
  c+=vec3(1.,.76,.38)*line(r-1.05,.006)*1.9;
  return c;
}
void main() {
  vec2 uv=(gl_FragCoord.xy-.5*size)/size.y;
  vec3 eye=vec3(sin(pose.x)*pose.z,pose.y,cos(pose.x)*pose.z);
  vec3 f=normalize(vec3(0,pose.w,0)-eye);
  vec3 side=normalize(cross(f,vec3(0,1,0)));
  vec3 d=normalize(f*min(1.24,1.24*size.x/size.y)+side*uv.x+cross(side,f)*uv.y);
  vec3 c;
  if(d.y<0.) {
    vec3 hit=eye-d*eye.y/d.y;
    vec2 s=hit.xz*vec2(1.,5.);
    float amp=.035*smoothstep(0.,.06,-d.y);
    float wave=fbm(s+vec2(time*.31,time*1.4))-.5;
    vec3 n=normalize(vec3(noise(s*1.7-time)-.5,1./max(amp,.00001),6.*wave));
    vec3 reflected=reflect(d,n);
    c=sky(eye*vec3(1,-1,1),reflected)*vec3(.31,.42,.54)+vec3(.001,.017,.024);
    c+=vec3(.02,.045,.055)*wave;
    c*=.24+.76*exp(d.y*2.6);
  } else c=sky(eye,d);
  c*=1.-.23*dot(uv,uv);
  c=pow(1.-exp(-max(vec3(0.),c)*1.45),vec3(.4545));
  color=vec4(c+(hash(gl_FragCoord.xy)-.5)/220.,1);
}`

export function createScene(canvas) {
  const gl=canvas.getContext('webgl2', { antialias:false, preserveDrawingBuffer:true })
  if(!gl) throw Error('WebGL 2 is required')
  const program=gl.createProgram()
  function attach(type,source) {
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
    void main(){
      vec2 p=vec2(gl_VertexID==1 ? 3.:-1.,gl_VertexID==2 ? 3.:-1.);
      gl_Position=vec4(p,0.,1.);
    }`)
  attach(gl.FRAGMENT_SHADER,fragment)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const uniform = name => gl.getUniformLocation(program,name)
  const clock=uniform('time'), camera=uniform('pose')
  gl.uniform2f(uniform('size'),canvas.width,canvas.height)
  return ({ time }) => {
    gl.uniform1f(clock,time)
    gl.uniform4fv(camera,poseAt(shots,8,time%8))
    gl.drawArrays(gl.TRIANGLES,0,3)
    if(gl.isContextLost()) throw Error('WebGL context lost')
  }
}
