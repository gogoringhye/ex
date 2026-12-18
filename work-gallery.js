/*
 * NANA / WORK — infinite WebGL project gallery.
 * Keeps the portfolio's existing category filters and project dialogs intact.
 * A native WebGL implementation of the supplied Three.js shader concept means
 * the interaction has no runtime CDN dependency. The original project list
 * remains as an accessible fallback and can be opened with LIST VIEW.
 */
(() => {
  'use strict';

  const work = document.getElementById('work');
  const archive = document.getElementById('category-panels');
  const gallery = document.getElementById('work-gallery');
  const stage = document.getElementById('work-gallery-stage');
  let canvas = document.getElementById('work-gallery-canvas');
  const viewSwitch = document.getElementById('work-gallery-switch');
  const countLabel = document.getElementById('work-gallery-count');
  const projectDialog = document.getElementById('project-dialog');
  const embeddedThumbnails = window.__WORK_GALLERY_THUMBNAILS__ || {};
  if (!work || !archive || !gallery || !stage || !canvas || !viewSwitch) return;

  const config = {
    cellSize: 0.70,
    holdZoom: 1.25,
    dragSpeed: 1.15,
    wheelSpeed: 0.9,
    dragDamping: 26,
    releaseDamping: 14,
    zoomDamping: 15,
    inertiaFriction: 10,
    atlasTile: 384,
    maxDpr: 1.75,
  };

  const vertexShader = `
    attribute vec2 aPosition;
    varying vec2 vUv;
    void main() {
      vUv = (aPosition + 1.0) * 0.5;
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;

  // Based on the supplied shader: barrel distortion, infinite indexed grid,
  // vignette, image and typography atlases, hover and drag-zoom response.
  const fragmentShader = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 uOffset;
    uniform vec2 uResolution;
    uniform vec2 uMousePos;
    uniform float uZoom;
    uniform float uCellSize;
    uniform float uTextureCount;
    uniform sampler2D uImageAtlas;
    uniform sampler2D uTextAtlas;

    void main() {
      vec2 screenUV = (vUv - 0.5) * 2.0;
      float radius = length(screenUV);
      float distortion = 1.0 - 0.08 * radius * radius;
      vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
      vec2 worldCoord = screenUV * distortion * aspect * uZoom + uOffset;
      vec2 cellPos = worldCoord / uCellSize;
      vec2 cellId = floor(cellPos);
      vec2 cellUV = fract(cellPos);

      vec2 mouseUV = (uMousePos / uResolution) * 2.0 - 1.0;
      mouseUV.y = -mouseUV.y;
      float mouseRadius = length(mouseUV);
      mouseUV *= 1.0 - 0.08 * mouseRadius * mouseRadius;
      vec2 mouseCell = floor((mouseUV * aspect * uZoom + uOffset) / uCellSize);
      float mouseDistance = length((cellId + 0.5) - (mouseCell + 0.5));
      float hover = (uMousePos.x >= 0.0)
        ? 1.0 - smoothstep(0.4, 0.7, mouseDistance) : 0.0;

      // Warm white editorial theme: near-white cells with a gentle hover shade.
      vec3 paper = vec3(0.980, 0.976, 0.965);
      vec3 background = mix(paper, vec3(0.943, 0.938, 0.923), hover);
      float lineWidth = 0.004;
      float gridX = smoothstep(0.0, lineWidth, cellUV.x)
        * smoothstep(0.0, lineWidth, 1.0 - cellUV.x);
      float gridY = smoothstep(0.0, lineWidth, cellUV.y)
        * smoothstep(0.0, lineWidth, 1.0 - cellUV.y);
      float gridMask = gridX * gridY;
      float texIndex = mod(cellId.x + cellId.y * 3.0, uTextureCount);
      float atlasSize = ceil(sqrt(uTextureCount));
      vec2 atlasPos = vec2(mod(texIndex, atlasSize), floor(texIndex / atlasSize));
      vec3 color = background;

      const float imageSize = 0.66;
      const float imageBorder = (1.0 - imageSize) * 0.5;
      vec2 imageUV = (cellUV - imageBorder) / imageSize;
      bool inImage = imageUV.x >= 0.0 && imageUV.x <= 1.0
        && imageUV.y >= 0.0 && imageUV.y <= 1.0;
      if (inImage) {
        vec2 uv = clamp(imageUV, 0.001, 0.999);
        vec2 atlasUV = vec2((atlasPos.x + uv.x) / atlasSize,
          1.0 - (atlasPos.y + 1.0 - uv.y) / atlasSize);
        color = texture2D(uImageAtlas, atlasUV).rgb;
        color = mix(color, vec3(1.0), hover * 0.08);
      }

      const float textY = 0.87;
      const float textHeight = 0.09;
      bool inText = cellUV.x >= 0.06 && cellUV.x <= 0.94
        && cellUV.y >= textY && cellUV.y <= textY + textHeight;
      if (inText) {
        vec2 textUV = vec2((cellUV.x - 0.06) / 0.88,
          (cellUV.y - textY) / textHeight);
        vec2 atlasUV = vec2((atlasPos.x + textUV.x) / atlasSize,
          1.0 - (atlasPos.y + (1.0 - textUV.y) * 0.25) / atlasSize);
        vec4 ink = texture2D(uTextAtlas, atlasUV);
        color = mix(background, ink.rgb, ink.a);
      }

      color = mix(color, vec3(0.70, 0.69, 0.67),
        (1.0 - gridMask) * (0.28 + hover * 0.12));
      float fade = 1.0 - smoothstep(1.2, 1.8, radius);
      gl_FragColor = vec4(mix(paper, color, fade), 1.0);
    }
  `;

  // Read the existing cards, not a second, disconnected project dataset.
  const allProjects = new Map();
  for (const button of archive.querySelectorAll('.project-open[data-project]')) {
    const index = Number(button.dataset.project);
    if (allProjects.has(index)) continue;
    const image = button.querySelector('.project-art img[data-src]');
    const title = button.querySelector('.project-info h3');
    if (!image || !title) continue;
    allProjects.set(index, {
      index,
      button,
      title: title.textContent.trim(),
      image: image.dataset.src,
    });
  }
  const allSorted = [...allProjects.values()].sort((a, b) => a.index - b.index);
  if (!allSorted.length) return;

  function visibleProjects() {
    const filter = archive.dataset.active || 'publishing';
    if (filter === 'all') return allSorted;
    const panel = [...archive.querySelectorAll('[data-category-panel]')]
      .find(item => item.dataset.categoryPanel === filter);
    if (!panel) return allSorted;
    return [...new Set([...panel.querySelectorAll('.project-open[data-project]')]
      .map(button => Number(button.dataset.project)))]
      .map(index => allProjects.get(index)).filter(Boolean);
  }

  let gl;
  let context2D;
  let renderMode = 'webgl';
  let currentImages = [];
  let lastCanvasDraw = 0;
  let program;
  let uniforms;
  let imageTexture;
  let textTexture;
  let currentProjects = [];
  let currentFilter = '';
  let requestId = 0;
  let animationId = null;
  let lastFrameTime = performance.now();
  let isDragging = false;
  let activePointerId = null;
  let isClick = false;
  let dragStartTime = 0;
  let startPointer = { x: 0, y: 0 };
  let lastPointer = { x: 0, y: 0 };
  let dragDelta = { x: 0, y: 0 };
  let velocity = { x: 0, y: 0 };
  let offset = { x: 0, y: 0 };
  let targetOffset = { x: 0, y: 0 };
  let mouse = { x: -1, y: -1 };
  let zoom = 1;
  let targetZoom = 1;
  let holdTimer;
  let activeListMode = false;
  let failed = false;
  const imagePromises = new Map();

  function shader(type, source) {
    const handle = gl.createShader(type);
    gl.shaderSource(handle, source);
    gl.compileShader(handle);
    if (!gl.getShaderParameter(handle, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(handle);
      gl.deleteShader(handle);
      throw new Error(`WORK gallery shader: ${message}`);
    }
    return handle;
  }

  function setupGL() {
    gl = canvas.getContext('webgl', { alpha: false, antialias: true })
      || canvas.getContext('experimental-webgl', { alpha: false });
    if (!gl) throw new Error('WebGL is not available');
    const vert = shader(gl.VERTEX_SHADER, vertexShader);
    const frag = shader(gl.FRAGMENT_SHADER, fragmentShader);
    program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`WORK gallery link: ${gl.getProgramInfoLog(program)}`);
    }
    gl.useProgram(program);
    const positions = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positions);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1,
    ]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    uniforms = {};
    for (const name of ['uOffset', 'uResolution', 'uMousePos', 'uZoom',
      'uCellSize', 'uTextureCount', 'uImageAtlas', 'uTextAtlas']) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform1i(uniforms.uImageAtlas, 0);
    gl.uniform1i(uniforms.uTextAtlas, 1);
    gl.uniform1f(uniforms.uCellSize, config.cellSize);
  }

  function setupCanvas2D(webglError) {
    // Even a failed shader compile may have already permanently claimed the
    // canvas for WebGL. Replace it before requesting a different context type.
    if (gl) {
      const replacement = canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas = replacement;
      gl = null;
    }
    context2D = canvas.getContext('2d', { alpha: false });
    if (!context2D) throw webglError || new Error('Canvas 2D is unavailable');
    renderMode = '2d';
  }

  function loadImage(path) {
    if (!imagePromises.has(path)) {
      imagePromises.set(path, new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        // Embedded, optimized thumbnails also work from file://, without CORS/CDN dependencies.
        img.src = embeddedThumbnails[path] || path;
      }));
    }
    return imagePromises.get(path);
  }

  function drawImageAtlas(projects, images) {
    const size = Math.ceil(Math.sqrt(projects.length));
    const tile = config.atlasTile;
    const imageCanvas = document.createElement('canvas');
    const textCanvas = document.createElement('canvas');
    imageCanvas.width = imageCanvas.height = textCanvas.width = textCanvas.height = tile * size;
    const ctx = imageCanvas.getContext('2d');
    const text = textCanvas.getContext('2d');
    ctx.fillStyle = '#eae6df';
    ctx.fillRect(0, 0, imageCanvas.width, imageCanvas.height);
    const total = projects.length;

    projects.forEach((project, i) => {
      const x = (i % size) * tile;
      const y = Math.floor(i / size) * tile;
      const img = images[i];
      if (img && img.naturalWidth && img.naturalHeight) {
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const cropX = (img.naturalWidth - side) / 2;
        const cropY = (img.naturalHeight - side) / 2;
        ctx.drawImage(img, cropX, cropY, side, side, x, y, tile, tile);
      } else {
        ctx.fillStyle = '#efede8';
        ctx.fillRect(x, y, tile, tile);
        ctx.fillStyle = '#77736c';
        ctx.textAlign = 'center';
        ctx.font = '500 24px monospace';
        ctx.fillText(project.title, x + tile / 2, y + tile / 2, tile - 32);
      }

      // The shader reads the top 1/4 of each text-atlas tile.
      const title = project.title.toLocaleUpperCase();
      const label = `${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      text.textBaseline = 'middle';
      text.textAlign = 'left';
      text.fillStyle = '#302f2c';
      let fontSize = 26;
      text.font = `500 ${fontSize}px "IBM Plex Mono", "Noto Sans KR", sans-serif`;
      while (fontSize > 13 && text.measureText(title).width > tile - 126) {
        fontSize -= 1;
        text.font = `500 ${fontSize}px "IBM Plex Mono", "Noto Sans KR", sans-serif`;
      }
      text.fillText(title, x + 13, y + 47, tile - 126);
      text.textAlign = 'right';
      text.fillStyle = '#817c74';
      text.font = '400 20px "IBM Plex Mono", monospace';
      text.fillText(label, x + tile - 13, y + 47);
    });
    return { imageCanvas, textCanvas };
  }

  function uploadTexture(canvasImage, oldTexture, slot) {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvasImage);
    if (oldTexture) gl.deleteTexture(oldTexture);
    return texture;
  }

  function fallback(error) {
    failed = true;
    cancelAnimationFrame(animationId);
    animationId = null;
    work.classList.remove('work-gallery-ready', 'work-gallery-active');
    work.classList.remove('work-gallery-list-mode');
    gallery.dataset.loading = 'false';
    console.warn('WORK 갤러리를 표시할 수 없어 원래 프로젝트 목록으로 전환합니다.', error);
  }

  async function refresh() {
    if (failed || activeListMode) return;
    const filter = archive.dataset.active || 'publishing';
    if (filter === currentFilter && currentProjects.length) return;
    const token = ++requestId;
    currentFilter = filter;
    const projects = visibleProjects();
    if (!projects.length) return fallback(new Error('No projects for this category'));
    gallery.dataset.loading = 'true';
    if (countLabel) countLabel.textContent = `${String(projects.length).padStart(2, '0')} PROJECTS`;
    try {
      const images = await Promise.all(projects.map(project => loadImage(project.image)));
      if (token !== requestId || activeListMode || failed) return;
      if (images.every(image => !image)) throw new Error('All image assets failed to load');
      if (renderMode === 'webgl') {
        const { imageCanvas, textCanvas } = drawImageAtlas(projects, images);
        if (token !== requestId || activeListMode || failed) return;
        imageTexture = uploadTexture(imageCanvas, imageTexture, 0);
        textTexture = uploadTexture(textCanvas, textTexture, 1);
        gl.useProgram(program);
        gl.uniform1f(uniforms.uTextureCount, projects.length);
      }
      currentProjects = projects;
      currentImages = images;
      gallery.dataset.loading = 'false';
      updatePlayback();
    } catch (error) {
      if (token === requestId) fallback(error);
    }
  }

  function resize() {
    if ((!gl && !context2D) || failed || !stage.offsetWidth || !stage.offsetHeight) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, config.maxDpr);
    const pixelWidth = Math.max(1, Math.round(width * dpr));
    const pixelHeight = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    if (gl) gl.viewport(0, 0, pixelWidth, pixelHeight);
  }

  function worldFromScreen(x, y) {
    const screenX = (x / canvas.clientWidth) * 2 - 1;
    const screenY = 1 - (y / canvas.clientHeight) * 2;
    const radius = Math.hypot(screenX, screenY);
    const distortion = 1 - .08 * radius * radius;
    const aspect = canvas.clientWidth / canvas.clientHeight;
    return {
      x: screenX * distortion * aspect * zoom + offset.x,
      y: screenY * distortion * zoom + offset.y,
    };
  }

  function screenFromWorld(x, y) {
    const aspect = canvas.clientWidth / canvas.clientHeight;
    const dx = (x - offset.x) / (aspect * zoom);
    const dy = (y - offset.y) / zoom;
    let sx = dx;
    let sy = dy;
    // Approximately invert the shader's radial lens distortion.
    for (let i = 0; i < 5; i += 1) {
      const distortion = Math.max(.45, 1 - .08 * (sx * sx + sy * sy));
      sx = dx / distortion;
      sy = dy / distortion;
    }
    return {
      x: (sx + 1) * canvas.clientWidth * .5,
      y: (1 - sy) * canvas.clientHeight * .5,
    };
  }

  function draw2D() {
    if (!context2D || !currentProjects.length) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = canvas.width / width;
    context2D.setTransform(dpr, 0, 0, dpr, 0, 0);
    context2D.fillStyle = '#faf9f6';
    context2D.fillRect(0, 0, width, height);

    const corners = [worldFromScreen(0, 0), worldFromScreen(width, 0),
      worldFromScreen(0, height), worldFromScreen(width, height)];
    const cellSize = config.cellSize;
    const lowX = Math.floor(Math.min(...corners.map(p => p.x)) / cellSize) - 1;
    const highX = Math.ceil(Math.max(...corners.map(p => p.x)) / cellSize) + 1;
    const lowY = Math.floor(Math.min(...corners.map(p => p.y)) / cellSize) - 1;
    const highY = Math.ceil(Math.max(...corners.map(p => p.y)) / cellSize) + 1;
    const hoverWorld = mouse.x >= 0 ? worldFromScreen(mouse.x, mouse.y) : null;
    const hoverX = hoverWorld ? Math.floor(hoverWorld.x / cellSize) : null;
    const hoverY = hoverWorld ? Math.floor(hoverWorld.y / cellSize) : null;

    for (let cy = lowY; cy <= highY; cy += 1) {
      for (let cx = lowX; cx <= highX; cx += 1) {
        const topLeft = screenFromWorld(cx * cellSize, (cy + 1) * cellSize);
        const bottomRight = screenFromWorld((cx + 1) * cellSize, cy * cellSize);
        const cellWidth = bottomRight.x - topLeft.x;
        const cellHeight = bottomRight.y - topLeft.y;
        if (cellWidth <= 0 || cellHeight <= 0) continue;
        if (bottomRight.x < 0 || topLeft.x > width || bottomRight.y < 0 || topLeft.y > height) continue;
        const hovered = cx === hoverX && cy === hoverY;
        if (hovered) {
          context2D.fillStyle = 'rgba(70,65,55,.045)';
          context2D.fillRect(topLeft.x, topLeft.y, cellWidth, cellHeight);
        }
        context2D.strokeStyle = hovered ? 'rgba(70,65,55,.42)' : 'rgba(70,65,55,.18)';
        context2D.lineWidth = 1;
        context2D.strokeRect(topLeft.x + .5, topLeft.y + .5, cellWidth, cellHeight);
        const rawIndex = (cx + cy * 3) % currentProjects.length;
        const index = (rawIndex + currentProjects.length) % currentProjects.length;
        const img = currentImages[index];
        const imageLeft = screenFromWorld((cx + .17) * cellSize, (cy + .83) * cellSize);
        const imageRight = screenFromWorld((cx + .83) * cellSize, (cy + .17) * cellSize);
        const imgWidth = imageRight.x - imageLeft.x;
        const imgHeight = imageRight.y - imageLeft.y;
        if (img && imgWidth > 0 && imgHeight > 0) {
          const side = Math.min(img.naturalWidth, img.naturalHeight);
          context2D.drawImage(img, (img.naturalWidth - side) / 2,
            (img.naturalHeight - side) / 2, side, side,
            imageLeft.x, imageLeft.y, imgWidth, imgHeight);
          if (hovered) {
            context2D.fillStyle = 'rgba(255,255,255,.10)';
            context2D.fillRect(imageLeft.x, imageLeft.y, imgWidth, imgHeight);
          }
        }
        const titlePoint = screenFromWorld((cx + .06) * cellSize, (cy + .92) * cellSize);
        const indexPoint = screenFromWorld((cx + .94) * cellSize, (cy + .92) * cellSize);
        const fontSize = Math.max(9, Math.min(14, cellWidth * .046));
        const label = `${String(index + 1).padStart(2, '0')} / ${String(currentProjects.length).padStart(2, '0')}`;
        context2D.font = `500 ${fontSize}px "IBM Plex Mono", "Noto Sans KR", sans-serif`;
        context2D.textBaseline = 'middle';
        context2D.textAlign = 'left';
        context2D.fillStyle = '#302f2c';
        const maxTitleWidth = Math.max(40, indexPoint.x - titlePoint.x - cellWidth * .24);
        context2D.fillText(currentProjects[index].title.toLocaleUpperCase(),
          titlePoint.x, titlePoint.y, maxTitleWidth);
        context2D.textAlign = 'right';
        context2D.fillStyle = '#817c74';
        context2D.fillText(label, indexPoint.x, titlePoint.y);
      }
    }
  }

  function isActive() {
    return !failed && !activeListMode && work.dataset.view === 'work'
      && !document.hidden && !projectDialog?.open && !!currentProjects.length;
  }

  function updatePlayback() {
    if (isActive()) {
      resize();
      if (animationId === null) {
        lastFrameTime = performance.now();
        animationId = requestAnimationFrame(animate);
      }
    } else if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  function pixelToWorld() {
    return (2 * zoom) / Math.max(1, canvas.clientHeight);
  }

  function animate(now) {
    animationId = null;
    if (!isActive()) return;
    const dt = Math.min(Math.max((now - lastFrameTime) / 1000, .001), .05);
    lastFrameTime = now;
    if (isDragging) {
      const scale = pixelToWorld() * config.dragSpeed;
      if (dragDelta.x || dragDelta.y) {
        const instantVX = -(dragDelta.x * scale) / dt;
        const instantVY = (dragDelta.y * scale) / dt;
        velocity.x = velocity.x * .5 + instantVX * .5;
        velocity.y = velocity.y * .5 + instantVY * .5;
      }
      dragDelta.x = dragDelta.y = 0;
    } else if (Math.hypot(velocity.x, velocity.y) > .005) {
      targetOffset.x += velocity.x * dt;
      targetOffset.y += velocity.y * dt;
      const friction = Math.exp(-config.inertiaFriction * dt);
      velocity.x *= friction;
      velocity.y *= friction;
    } else {
      velocity.x = velocity.y = 0;
    }

    const panAlpha = 1 - Math.exp(-(isDragging ? config.dragDamping : config.releaseDamping) * dt);
    const zoomAlpha = 1 - Math.exp(-config.zoomDamping * dt);
    offset.x += (targetOffset.x - offset.x) * panAlpha;
    offset.y += (targetOffset.y - offset.y) * panAlpha;
    zoom += (targetZoom - zoom) * zoomAlpha;

    if (renderMode === '2d') {
      if (now - lastCanvasDraw >= 30) {
        draw2D();
        lastCanvasDraw = now;
      }
      animationId = requestAnimationFrame(animate);
      return;
    }
    gl.useProgram(program);
    gl.uniform2f(uniforms.uOffset, offset.x, offset.y);
    gl.uniform2f(uniforms.uResolution, canvas.clientWidth, canvas.clientHeight);
    gl.uniform2f(uniforms.uMousePos, mouse.x, mouse.y);
    gl.uniform1f(uniforms.uZoom, zoom);
    gl.uniform1f(uniforms.uCellSize, config.cellSize);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, imageTexture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textTexture);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    animationId = requestAnimationFrame(animate);
  }

  function pointerCoordinates(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function updateMouse(event) {
    const pos = pointerCoordinates(event);
    mouse.x = pos.x;
    mouse.y = pos.y;
    return pos;
  }

  function openAt(x, y) {
    if (!currentProjects.length || !canvas.clientWidth || !canvas.clientHeight) return;
    const world = worldFromScreen(x, y);
    const cellX = Math.floor(world.x / config.cellSize);
    const cellY = Math.floor(world.y / config.cellSize);
    const rawIndex = (cellX + cellY * 3) % currentProjects.length;
    const index = (rawIndex + currentProjects.length) % currentProjects.length;
    // Delegate to the existing project button so every dialog, link and design
    // process viewer keeps its original implementation.
    currentProjects[index]?.button.click();
  }

  function stopDragging(event, cancelled = false) {
    if (!isDragging || (event && event.pointerId !== activePointerId)) return;
    isDragging = false;
    activePointerId = null;
    clearTimeout(holdTimer);
    targetZoom = 1;
    canvas.classList.remove('is-dragging');
    if (event && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    if (!cancelled && isClick && performance.now() - dragStartTime < 450 && event) {
      velocity.x = velocity.y = 0;
      const { x, y } = updateMouse(event);
      openAt(x, y);
    }
  }

  function setupEventListeners() {
  canvas.addEventListener('pointerdown', event => {
    if (!isActive() || (event.pointerType === 'mouse' && event.button !== 0)) return;
    isDragging = true;
    activePointerId = event.pointerId;
    isClick = true;
    dragStartTime = performance.now();
    const { x, y } = updateMouse(event);
    startPointer = { x, y };
    lastPointer = { x, y };
    dragDelta.x = dragDelta.y = 0;
    velocity.x = velocity.y = 0;
    targetOffset.x = offset.x;
    targetOffset.y = offset.y;
    canvas.classList.add('is-dragging');
    canvas.setPointerCapture(event.pointerId);
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      if (isDragging) targetZoom = config.holdZoom;
    }, 30);
  });
  canvas.addEventListener('pointermove', event => {
    const pos = updateMouse(event);
    if (!isDragging || event.pointerId !== activePointerId) return;
    const deltaX = pos.x - lastPointer.x;
    const deltaY = pos.y - lastPointer.y;
    if (Math.hypot(pos.x - startPointer.x, pos.y - startPointer.y) > 4) {
      isClick = false;
      targetZoom = config.holdZoom;
    }
    const scale = pixelToWorld() * config.dragSpeed;
    targetOffset.x -= deltaX * scale;
    targetOffset.y += deltaY * scale;
    dragDelta.x += deltaX;
    dragDelta.y += deltaY;
    lastPointer = pos;
  });
  canvas.addEventListener('pointerup', event => stopDragging(event));
  canvas.addEventListener('pointercancel', event => stopDragging(event, true));
  canvas.addEventListener('lostpointercapture', () => {
    if (isDragging) {
      isDragging = false;
      targetZoom = 1;
      canvas.classList.remove('is-dragging');
      clearTimeout(holdTimer);
    }
  });
  canvas.addEventListener('pointerleave', () => {
    if (!isDragging) mouse.x = mouse.y = -1;
  });
  canvas.addEventListener('wheel', event => {
    if (!isActive()) return;
    event.preventDefault();
    const scale = pixelToWorld() * config.wheelSpeed;
    targetOffset.x += event.deltaX * scale;
    targetOffset.y -= event.deltaY * scale;
    velocity.x = velocity.y = 0;
  }, { passive: false });
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('keydown', event => {
    if (!isActive() || event.altKey || event.ctrlKey || event.metaKey) return;
    const step = config.cellSize * .38;
    if (event.key === 'ArrowLeft') targetOffset.x -= step;
    else if (event.key === 'ArrowRight') targetOffset.x += step;
    else if (event.key === 'ArrowUp') targetOffset.y += step;
    else if (event.key === 'ArrowDown') targetOffset.y -= step;
    else if (event.key === 'Enter' || event.key === ' ') {
      openAt(canvas.clientWidth / 2, canvas.clientHeight / 2);
    } else return;
    event.preventDefault();
  });

  function changeMode(listMode) {
    activeListMode = listMode;
    if (listMode) {
      ++requestId;
      work.classList.remove('work-gallery-active');
      work.classList.add('work-gallery-list-mode');
      viewSwitch.textContent = 'GRID VIEW ↗';
      viewSwitch.setAttribute('aria-pressed', 'true');
    } else {
      work.classList.remove('work-gallery-list-mode');
      work.classList.add('work-gallery-active');
      viewSwitch.textContent = 'LIST VIEW ↗';
      viewSwitch.setAttribute('aria-pressed', 'false');
      resize();
      // A filter change while in LIST VIEW is applied when GRID VIEW reopens.
      if (currentFilter !== (archive.dataset.active || 'publishing')) refresh();
    }
    updatePlayback();
  }
  viewSwitch.addEventListener('click', () => changeMode(!activeListMode));
  new MutationObserver(() => refresh()).observe(archive, {
    attributes: true, attributeFilter: ['data-active'],
  });
  new MutationObserver(updatePlayback).observe(work, {
    attributes: true, attributeFilter: ['data-view'],
  });
  new MutationObserver(updatePlayback).observe(projectDialog, {
    attributes: true, attributeFilter: ['open'],
  });
  document.addEventListener('visibilitychange', updatePlayback);
  window.addEventListener('resize', resize, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  projectDialog.addEventListener('close', () => {
    if (work.classList.contains('work-gallery-active') && work.dataset.view === 'work') {
      canvas.focus({ preventScroll: true });
    }
  });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fallback(new Error('WebGL context lost'));
  });

  }

  try {
    try {
      setupGL();
    } catch (webglError) {
      // Reliable fallback also works after partial WebGL initialization.
      setupCanvas2D(webglError);
    }
    gallery.dataset.renderer = renderMode;
    setupEventListeners();
    work.classList.add('work-gallery-ready', 'work-gallery-active');
    resize();
    refresh();
  } catch (error) {
    fallback(error);
  }
})();
