import { useFrame } from "@react-three/fiber";
import { RigidBody } from "@react-three/rapier";
import { useControls } from "leva";
import React,{useMemo, useRef} from "react";
import {
  color,mix,uv,time,mul,mx_fractal_noise_vec3,vec3,uniform,mx_noise_vec3,smoothstep,add,sub,clamp,length,vec2
  ,positionLocal,sin,cos,positionView, dot, oneMinus, pow, saturate,normalize,normalView 
} from "three/tsl";
import * as THREE from "three"
import { useGLTF } from "@react-three/drei";

export default function Aura() {
  const {scene} = useGLTF("Models/goku.glb")
  const ref = useRef()
  const backRef  = useRef()
  const back2Ref  = useRef()
  const {colorA,colorB,colorC,colorD,colorPurple,colorPurple2} = useControls('Aura Setting',{
    colorA: {value: "white"},
    colorB: {value: "gray"},
    colorC: {value: "#158ff2"},
    colorD: {value: "#00abef"},
    colorPurple: {value: "#d13fef"},
    colorDPurple2: {value: "#bc00eb"}
  })

  const { nodes,uniforms } = useMemo(() => {

    const uniforms = {
      colorA: uniform(color(colorA)),
      colorB: uniform(color(colorB))
    }

    const uvCord = uv().mul(15);
    const noise = mx_noise_vec3(
      vec3(uvCord.x, uvCord.y.sub(time.mul(1)), time.mul(0.3))
    );
    const finalColorBlade = mix(uniforms.colorA, uniforms.colorB, noise.y)
    const centered = sub(uv(), vec2(0.5, 0.5));
    const radial = length(centered);
    const radialFade = clamp(
      sub(1.0, smoothstep(0.45, 0.5, radial)),
      0.0,
      1.0
    );

    const opacity = mul(smoothstep(0.2, 1.0, noise.y), radialFade);
    const whiteMask = smoothstep(0.4, 0.9, noise.y)
    return {
      nodes: {
        colorNode: finalColorBlade,
        opacityNode: opacity,
        emissiveNode: mul(finalColorBlade, whiteMask).mul(5.0)
      },
      uniforms
    };
  }, []);

  const { nodesBackground,uniformsBack } = useMemo(() => {

    const uniformsBack = {
      colorC: uniform(color(colorC)),
      colorD: uniform(color(colorD))
    }
    const uvCord = uv().mul(10);
    const noise = mx_fractal_noise_vec3(
      vec3(uvCord.x, uvCord.y.sub(time.mul(1)), time.mul(0.2))
    );
    const finalColorBlade = mix(uniformsBack.colorC, uniformsBack.colorD, noise.y)
    const V = normalize(positionView.negate()); // view direction = -posView (looking toward camera)
    const N = normalize(normalView);
    const ndotv = saturate(oneMinus(dot(N, V)));
    const fresnel = pow(ndotv, 3.0); // tweak exponent for rim sharpness
    const pulse = add(1.0, sin(time.mul(6.0)).mul(0.25)); 
    const rimGlow = mul(finalColorBlade, fresnel).mul(pulse).mul(12.0); // intensity boost
    const centered = sub(uv(), vec2(0.5, 0.5));
    const radial = length(centered);
    const radialFade = clamp(
      sub(1.0, smoothstep(0.45, 0.5, radial)),
      0.0,
      1.0
    );
    const opacity = mul(smoothstep(0.2, 1.0, noise.y), radialFade);
    const blueMask = smoothstep(0.4, 0.9, noise.y)
    
    return {
      nodesBackground: {
        colorNode: finalColorBlade,
        opacityNode: opacity,
        emissiveNode: add(mul(finalColorBlade, blueMask).mul(10.0) ?? 0.0, rimGlow)
      },
      uniformsBack
    };
  }, []);

  const { nodesBackgroundPur,uniformsPurp } = useMemo(() => {

    const uniformsPurp = {
      colorPurple: uniform(color(colorPurple)),
      colorPurple2: uniform(color(colorPurple2))
    }
    const uvCord = uv().mul(10);
    const noise = mx_fractal_noise_vec3(
      vec3(uvCord.x, uvCord.y.sub(time.mul(1)), time.mul(0.2))
    );
    const finalColorBlade = mix(uniformsPurp.colorPurple, uniformsPurp.colorPurple2, noise.y)
    const centered = sub(uv(), vec2(0.5, 0.5));
    const radial = length(centered);
    const radialFade = clamp(
      sub(1.0, smoothstep(0.45, 0.5, radial)),
      0.0,
      1.0
    );
    const opacity = mul(smoothstep(0.2, 1.0, noise.y), radialFade);
    const blueMask = smoothstep(0.4, 0.9, noise.y)
    const pos = positionLocal;
    const jiggleX = sin(pos.y.mul(3.0).add(time.mul(2.0))).mul(0.2);
    const jiggleY = cos(pos.x.mul(2.5).add(time.mul(1.5))).mul(0.15);
    const movedPosition = add(pos, vec3(jiggleX, jiggleY, 0));
    return {
      nodesBackgroundPur: {
        colorNode: finalColorBlade,
        opacityNode: opacity,
        emissiveNode: mul(finalColorBlade, blueMask).mul(5.0),
        positionNode: movedPosition
      },
      uniformsPurp
    };
  }, []);

  useFrame(()=>{
    if(ref.current){
      uniforms.colorA.value.set(colorA)
      uniforms.colorB.value.set(colorB)
      uniformsBack.colorC.value.set(colorC)
      uniformsBack.colorD.value.set(colorD)
      uniformsPurp.colorPurple.value.set(colorPurple)
      uniformsPurp.colorPurple2.value.set(colorPurple2)
    }
  })
  return (
    <RigidBody type="fixed">
      <mesh ref={ref}>
        <planeGeometry args={[20, 40,30,30]} />
        <meshStandardNodeMaterial {...nodes} transparent side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending}/>
      </mesh>
      
      <mesh ref={backRef}>
        <planeGeometry args={[20, 40,30,30]} />
        <meshStandardNodeMaterial {...nodesBackground} transparent side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending}/>
      </mesh>

      <mesh ref={back2Ref}>
        <planeGeometry args={[20, 40,10,10]} />
        <meshStandardNodeMaterial {...nodesBackgroundPur} transparent side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending}/>
      </mesh>
      <primitive scale={[13,13,13]} position={[0,-13,-1.2]} object={scene}/>
    </RigidBody>
  );
}
useGLTF.preload("Models/goku.glb")