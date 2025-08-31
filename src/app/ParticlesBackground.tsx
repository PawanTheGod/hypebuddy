"use client";
import { useCallback } from "react";
import { Engine } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";
import ReactParticles from "@tsparticles/react";

export default function ParticlesBackground() {
  const particlesInit = useCallback(async (engine: Engine) => {
    await loadSlim(engine);
  }, []);

  return (
    <ReactParticles
      id="tsparticles"
      init={particlesInit}
      options={{
        fullScreen: { enable: true, zIndex: 0 },
        background: { color: { value: "transparent" } },
        fpsLimit: 60,
        detectRetina: true,

        interactivity: {
          events: {
            onHover: { enable: true, mode: ["attract", "repulse"] },
            onClick: { enable: true, mode: "push" },
            resize: true,
          },
          modes: {
            attract: { distance: 200, duration: 0.4, speed: 1 },
            repulse: { distance: 100, duration: 0.4 },
            push: { quantity: 4 },
          },
        },

        particles: {
          number: { value: 50 },
          color: {
            value: ["#a855f7", "#ec4899"], // multiple colors
            animation: { enable: true, speed: 20, sync: false },
          },
          links: { enable: true, color: "#ffffff" },

          move: {
            enable: true,
            speed: 1.5,
            direction: "none",
            outModes: { default: "bounce" },
            trail: { enable: true, length: 10, fillColor: "#000000" },
          },

          shape: {
            type: "star",
            options: {
              star: { sides: 5 },
              polygon: { sides: 6 },
            },
          },
          opacity: { value: 0.6 },
          size: { value: { min: 1, max: 4 } },

          twinkle: {
            particles: {
              enable: true,
              frequency: 0.05,
              opacity: 1,
            },
          },
        },
      }}
    />
  );
}
