
import React, { Suspense, useState } from "react";
import { Canvas, extend } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { Environment, Html, Loader, OrbitControls, PerspectiveCamera, Stats } from "@react-three/drei";
import { PostProcessing } from "./GameEngine/PostProcessing";
import Experience from "./GameEngine/Experience";
import {useControls} from "leva"
import * as THREE from "three/webgpu";
extend({
  MeshBasicNodeMaterial: THREE.MeshBasicNodeMaterial,
  MeshStandardNodeMaterial: THREE.MeshStandardNodeMaterial,
});

export default function App() {
    
  return (
    <div className="w-full h-screen">
    <Canvas
        gl={async (props) => {
          const renderer = new THREE.WebGPURenderer(props);
          await renderer.init();
          renderer.setClearColor(0x000000, 1);
          return renderer;
        }}
      >
        <Environment preset="city"/>
        <Stats />
        <PerspectiveCamera makeDefault position={[0, 30, 80]} fov={50} />
        <OrbitControls target={[10, 0, 0]}/>
        <ambientLight intensity={1.0} />
        <Suspense fallback={<Html><h1>loading...</h1></Html>}>
          <Physics>
            <Experience/>
          </Physics>
        </Suspense>
        <PostProcessing />
      </Canvas>
      <Loader/>
    </div>
  )
}
