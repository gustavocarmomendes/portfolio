import * as T from 'three'

/** Studio highlights in view space. The matte cap, smoked glass and
 * machined edges share one lighting rig, without downloading an HDR map. */
export const studio = {
  lightShift: { value: new T.Vector2() },
  ignition: { value: 0 },
}
const vertexShader = `
  varying vec3 n, v, p;
  varying vec2 st;
  void main(){
    st = uv;
    p = position;
    vec4 point = vec4(position,1.);
    vec3 localNormal = normal;
    #ifdef USE_INSTANCING
      point = instanceMatrix * point;
      localNormal = mat3(instanceMatrix) * normal;
    #endif
    n = normalize(normalMatrix * localNormal);
    vec4 mv = modelViewMatrix * point;
    v = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }`
const fragmentShader = `
  varying vec3 n, v, p;
  varying vec2 st;
  uniform vec2 lightShift;
  uniform float ignition, kind, alpha;
  uniform vec3 tint;
  #ifdef LETTERS
    uniform sampler2D label;
  #endif

  float noise(vec2 uv){
    vec3 p3 = fract(vec3(uv.xyx) * .1031);
    p3 += dot(p3,p3.yzx + 33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float band(float v, float size){
    return exp(-abs(v)/size);
  }
  void main(){
    vec3 N = normalize(n);
    vec3 V = normalize(v);
    vec3 R = reflect(-V,N);
    R.xy += lightShift*.13;
    float f = 1.0 - max(dot(N,V),0.);
    float rim = f*f*f;
    float side = pow(max(0., dot(R, normalize(vec3(-.67,.22,.62)))), 5.);
    float lilac = pow(max(0., dot(R, normalize(vec3(.78,.47,-.36)))), 4.);
    float overhead = pow(max(0., dot(R, normalize(vec3(-.6,.86,-.02)))), 14.);
    float bars = band(R.x+R.y*.36+.53,.055)+band(R.x+R.y*.36+.35,.009);
    float panel = smoothstep(.82,.88,R.y) * (1.-smoothstep(.975,1.,R.y));
    float edge = band(R.y+.17,.035)+.4*band(R.y+.27,.096);
    float spark = band(R.y-.66,.045) + band(R.x-.8,.025);
    float grain = noise(gl_FragCoord.xy) - .5;
    vec3 white = vec3(.86,.9,1.);
    vec3 purple = vec3(.55,.25,1.);
    vec3 env = white*(side*.35+bars*.56+edge*.5+panel*.72+overhead*.35)
              + purple*(lilac*.86+spark*.38+pow(max(-R.y,0.),5.)*.52);
    vec3 col;
    float a = alpha;
    if(kind < .5){
      // Fine-grained PBT face
      float l = smoothstep(-2.5,2.5,-p.x-p.z*.7 + lightShift.x);
      col = vec3(.079,.071,.112)+vec3(.170,.166,.193)*l*l;
      col += .115*purple*pow(max(0.,dot(R,normalize(vec3(.31,.94,-.13)))),16.);
      col += vec3(.108,.108,.115)*smoothstep(.4,1.,R.y)*l;
      col += .065*env + white*rim*.38 + grain*.04;
      col *= .81;
      col += purple*ignition*.23;
    }else if(kind < 1.5){
      // Polished metal
      col = tint*(.14+.4*max(N.y,0.)+.6*side)+env*.79+rim*.73*white+grain*.03;
    }else if(kind < 2.5){
      // Smoked acrylic
      col = tint*.28+env*.84+rim*vec3(.77,.68,1.1)+grain*.02;
      col += purple*(.12+.8*ignition)*max(-N.y,0.);
      a = min(1.,alpha+rim+.22*length(env));
    }else if(kind < 3.5){
      col = tint*(.58+.4*N.y)+env*.23+rim*white*.36+grain*.03;
    }else{
      col = tint*(1.+ignition*.8) + .2*env;
    }
    #ifdef LETTERS
      vec4 type = texture2D(label,st);
      col = mix(col,type.rgb,type.a);
      a = max(a,type.a);
    #endif
    float haze=smoothstep(10.4,23.,length(v));
    gl_FragColor=vec4(mix(col,vec3(.036,.035,.067),haze),a);
  }`

export function finish(kind: number, hex: number, opacity = 1, label?: T.Texture) {
  const tint = new T.Color(hex).convertLinearToSRGB()
  return new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    defines: label ? { LETTERS: 1 } : {},
    uniforms: {
      ...studio,
      kind: { value: kind },
      alpha: { value: opacity },
      tint: { value: tint },
      label: { value: label },
    },
    transparent: opacity < 1,
    depthWrite: opacity === 1,
  })
}

export function drawing(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  // Textures are painted once and immediately uploaded. Avoid a synchronous
  // canvas GPU readback when the camera first reaches a new object.
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  draw(c)
  const texture = new T.CanvasTexture(canvas)
  texture.anisotropy = 4
  return texture
}

export function light(color: number, size: number, alpha: number) {
  const map = drawing(128, 128, (c) => {
    const radial = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [r, a] of [
      [0, 1],
      [0.09, 0.8],
      [0.25, 0.4],
      [0.55, 0.092],
      [1, 0],
    ]) {
      radial.addColorStop(r, 'rgba(255,255,255,' + a + ')')
    }
    c.fillStyle = radial
    c.fillRect(0, 0, 128, 128)
  })
  const m = new T.SpriteMaterial({
    color,
    map,
    opacity: alpha,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const sprite = new T.Sprite(m)
  sprite.scale.setScalar(size)
  sprite.renderOrder = 5
  return sprite
}
