"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState } from "react";
import PizzaFallback from "./PizzaFallback";

const PizzaScene = dynamic(() => import("./PizzaScene"), {
  ssr: false,
  loading: () => <div className="scene-loading"><div className="loading-orbit" /><span>Warming the oven…</span></div>,
});

class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

export default function PizzaCanvas({ config, ...sceneProps }) {
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const supported = Boolean(window.WebGLRenderingContext) && Boolean(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
      setWebgl(supported);
    } catch {
      setWebgl(false);
    }
    setReady(true);
  }, []);

  if (!ready || !webgl) return <PizzaFallback config={config} />;
  return <SceneBoundary fallback={<PizzaFallback config={config} />}><PizzaScene config={config} {...sceneProps} /></SceneBoundary>;
}
