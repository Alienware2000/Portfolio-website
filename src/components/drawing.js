import {
  DepthTexture,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from "three";

// A second pass traces the actual depth and material boundaries. Drawing and
// model share a camera, so the pen lines follow every leaf and moving part.
export function makeDrawing(renderer) {
  const target = new WebGLRenderTarget(1, 1, { depthTexture: new DepthTexture(1, 1) });
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const page = new Scene();
  const uniforms = {
    colorMap: { value: target.texture },
    depthMap: { value: target.depthTexture },
    pen: { value: new Vector2() },
    reveal: { value: 0 },
    sheet: { value: null },
  };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    vertexShader: `
      varying vec2 sampleAt;
      void main(){
        sampleAt=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader: `
      varying vec2 sampleAt;
      uniform sampler2D colorMap,depthMap;
      uniform vec2 pen;
      uniform float reveal;
      uniform vec4 sheet;
      float inkLightness(vec3 rgb) {
        return sqrt(dot(rgb,vec3(.2126,.7152,.0722)));
      }
      vec2 samplePoint(vec2 delta) {
        vec2 xy=sampleAt+delta*pen;
        return vec2(texture2D(depthMap,xy).x,inkLightness(texture2D(colorMap,xy).rgb));
      }
      void main(){
        vec4 base=texture2D(colorMap,sampleAt);
        if(base.a<.012) discard;
        vec2 center=vec2(texture2D(depthMap,sampleAt).x,inkLightness(base.rgb));
        vec2 x=samplePoint(vec2(-1.,0.))+samplePoint(vec2(1.,0.))-2.*center;
        vec2 y=samplePoint(vec2(0.,-1.))+samplePoint(vec2(0.,1.))-2.*center;
        vec2 edge=max(abs(x),abs(y));
        // A second difference ignores the slope across a flat panel.
        float contour=smoothstep(.00002,.00022,edge.x);
        float join=smoothstep(.06,.38,edge.y);
        float line=max(contour,join*.88);
        float light=center.y;
        float hatchPos=abs(fract((sampleAt.x+sampleAt.y)/pen.x/5.5)-.5);
        float hatching=(1.-smoothstep(.03,.14,hatchPos))*(1.-smoothstep(.1,.48,light));
        vec3 ink=vec3(.045,.265,.59);
        vec3 paper=vec3(.965,.99,1.);
        float weight=.025+.145*(1.-light)+.2*hatching;
        vec3 printColor=mix(paper,ink,max(weight,line));
        // Keep a spot of color on the glowing parts of the drawing.
        vec3 original=sRGBTransferOETF(base).rgb;
        if(base.r>.94 && base.b<.26)printColor=mix(vec3(1.,.74,.21),ink,line*.9);
        if(base.g>.92 && base.r<.6)printColor=mix(vec3(.18,.78,.69),ink,line*.9);
        vec2 uvOnSheet = sheet.xy + sampleAt * sheet.zw;
        float strip=reveal*1.14-.07-dot(uvOnSheet,vec2(.24,.76));
        float amount=smoothstep(-.012,.012,strip);
        vec3 finalColor=mix(original,printColor,amount);
        gl_FragColor=vec4(finalColor,base.a);
      }`,
  });
  const plane = new Mesh(new PlaneGeometry(2, 2), material);
  plane.frustumCulled = false;
  page.add(plane);
  return {
    render(model, view, progress, displayWidth, sheet) {
      const { width, height } = renderer.domElement;
      target.setSize(width, height);
      uniforms.pen.value.setScalar(Math.min(1 / 295, 1.09 / displayWidth));
      uniforms.reveal.value = progress;
      uniforms.sheet.value = sheet;
      renderer.setRenderTarget(target);
      renderer.render(model, view);
      renderer.setRenderTarget(null);
      renderer.render(page, camera);
    },
    dispose() {
      target.dispose();
      plane.geometry.dispose();
      material.dispose();
    },
  };
}
