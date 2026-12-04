import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { type PackedSheet } from '../utils/packingEngine';

interface SheetStack3DProps {
  sheets: PackedSheet[];
  sheetW: number;
  sheetH: number;
  thicknessMm: number;
}

export const SheetStack3D: React.FC<SheetStack3DProps> = ({
  sheets,
  sheetW,
  sheetH,
  thicknessMm,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ sheets, sheetW, sheetH, thicknessMm });

  useEffect(() => {
    stateRef.current = { sheets, sheetW, sheetH, thicknessMm };
  }, [sheets, sheetW, sheetH, thicknessMm]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(5.6, 4.4, 6.4);
    camera.lookAt(0, 0.4, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.maxWidth = '100%';
    container.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const stackGroup = new THREE.Group();
    rootGroup.add(stackGroup);

    const rebuildStack = () => {
      while (stackGroup.children.length > 0) {
        stackGroup.remove(stackGroup.children.pop()!);
      }

      const { sheets: sList, sheetW: sw, sheetH: sh, thicknessMm: thick } = stateRef.current;
      const scale = 5.2 / Math.max(sw, sh);
      const sx = sw * scale;
      const sz = sh * scale;
      const sy = Math.max(0.08, thick * scale * 2.2);
      const gapY = 0.62;

      const grid = new THREE.GridHelper(7.2, 12, 0x0a0a0c, 0xd0d3da);
      (grid.material as THREE.Material).transparent = true;
      (grid.material as THREE.Material).opacity = 0.35;
      grid.position.y = -0.3;
      stackGroup.add(grid);

      sList.slice(0, 5).forEach((sheet, idx) => {
        const y = idx * gapY;

        // Raw sheet outline
        const baseWire = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(sx, sy, sz)),
          new THREE.LineBasicMaterial({ color: 0x9aa0aa, transparent: true, opacity: 0.65 })
        );
        baseWire.position.set(0, y, 0);
        stackGroup.add(baseWire);

        // Extruded placed parts
        sheet.placed.forEach((p, pIdx) => {
          const pw = Math.max(0.04, p.w * scale);
          const pz = Math.max(0.04, p.h * scale);
          const geo = new THREE.BoxGeometry(pw * 0.985, sy, pz * 0.985);
          const mat = new THREE.MeshBasicMaterial({
            color: pIdx % 2 === 0 ? 0x16171c : 0x3b3e47,
            transparent: true,
            opacity: 0.9,
          });
          const mesh = new THREE.Mesh(geo, mat);
          const edges = new THREE.LineSegments(
            new THREE.EdgesGeometry(geo),
            new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })
          );
          mesh.add(edges);

          mesh.position.set(
            (p.x + p.w / 2) * scale - sx / 2,
            y,
            (p.y + p.h / 2) * scale - sz / 2
          );
          stackGroup.add(mesh);
        });
      });
    };

    rebuildStack();

    let isDragging = false;
    let prevX = 0;
    let targetRotY = -0.5;
    let currentRotY = -0.5;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      targetRotY += (e.clientX - prevX) * 0.01;
      prevX = e.clientX;
    };
    const onUp = () => {
      isDragging = false;
    };

    container.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let isVisible = true;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(container);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = entry.contentRect.width;
        const nh = entry.contentRect.height;
        if (nw > 0 && nh > 0) {
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        }
      }
    });
    ro.observe(container);

    let lastSig = '';
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const sig = `${stateRef.current.sheets.length}|${stateRef.current.sheetW}|${stateRef.current.sheetH}|${stateRef.current.sheets.map((s) => s.placed.length).join(',')}`;
      if (sig !== lastSig) {
        lastSig = sig;
        rebuildStack();
      }
      if (!isVisible || document.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      if (!prefersReduced && !isDragging) {
        targetRotY += dt * 0.16;
      }
      currentRotY += (targetRotY - currentRotY) * 0.1;
      rootGroup.rotation.y = currentRotY;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      ro.disconnect();
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '360px',
        cursor: 'grab',
        position: 'relative',
        overflow: 'hidden',
      }}
    />
  );
};
