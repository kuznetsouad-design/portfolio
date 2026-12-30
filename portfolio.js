(() => {
  const viewer = document.querySelector(".viewer");
  const stage = viewer.querySelector(".viewport");
  const ru = document.documentElement.lang === "ru";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const players = new Map();
  const icon = path => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
  const play = icon("M6 4v16l14-8z");
  const pause = icon("M5 4h5v16H5zm9 0h5v16h-5z");

  function updatePlayback() {
    for (const [video, state] of players) {
      if (!viewer.open && !document.hidden && state.visible && !state.paused) {
        video.play().catch(error => {
          if (error.name !== "AbortError") state.paused = true;
        });
      } else {
        video.pause();
      }
    }
  }

  function openViewer(element) {
    stage.replaceChildren(element);
    viewer.showModal();
    stage.scrollTo(0, 0);
    updatePlayback();
  }

  viewer.querySelector("button").addEventListener("click", () => viewer.close());
  stage.addEventListener("click", event => {
    if (event.target === stage) viewer.close();
  });
  viewer.addEventListener("close", () => {
    stage.querySelector("video")?.pause();
    stage.replaceChildren();
    updatePlayback();
  });

  for (const link of document.querySelectorAll(".inline-preview")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = new Image();
      image.alt = link.getAttribute("aria-label");
      image.src = link.href;
      openViewer(image);
    });
  }

  for (const link of document.querySelectorAll(".enlarge")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const source = link.querySelector("img");
      const bounds = source.getBoundingClientRect();
      const image = source.cloneNode();
      image.loading = "eager";
      openViewer(image);
      // On a narrow screen, keep the tapped detail in view when opening a wide image.
      if (event.detail > 0) {
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        stage.scrollTo(
          image.offsetLeft + x * image.clientWidth - stage.clientWidth / 2,
          image.offsetTop + y * image.clientHeight - stage.clientHeight / 2
        );
      }
    });
  }

  viewer.addEventListener("keydown", event => {
    if (!stage.querySelector("img")) return;
    const dx = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (dx) {
      event.preventDefault();
      stage.scrollBy(dx * stage.clientWidth * .75, 0);
    }
  });

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target.querySelector("video");
      players.get(video).visible = entry.intersectionRatio >= 0.25;
    }
    updatePlayback();
  }, { threshold: [0, 0.25] });

  for (const demo of document.querySelectorAll(".demo")) {
    const video = demo.querySelector("video");
    const toggle = demo.querySelector(".playback");
    const expand = demo.querySelector(".expand");
    const state = { visible: false, paused: motion.matches };
    players.set(video, state);
    video.muted = true;
    const renderButton = () => {
      toggle.innerHTML = video.paused ? play : pause;
      toggle.setAttribute("aria-label", video.paused
        ? (ru ? "Воспроизвести" : "Play")
        : (ru ? "Пауза" : "Pause"));
    };
    renderButton();
    video.addEventListener("playing", () => {
      video.classList.add("started");
      renderButton();
    });
    video.addEventListener("pause", renderButton);
    toggle.addEventListener("click", () => {
      state.paused = !video.paused;
      updatePlayback();
    });
    expand.innerHTML = icon("M3 3h7v2H5v5H3zm11 0h7v7h-2V5h-5zM3 14h2v5h5v2H3zm16 0h2v7h-7v-2h5z");
    expand.addEventListener("click", () => {
      const player = video.cloneNode();
      player.controls = true;
      player.muted = true;
      player.currentTime = video.currentTime;
      openViewer(player);
      player.play().catch(() => {});
    });
    demo.querySelector(".demo-tools").hidden = false;
    observer.observe(demo);
  }
  document.addEventListener("visibilitychange", updatePlayback);
  motion.addEventListener("change", () => {
    if (motion.matches) {
      for (const state of players.values()) state.paused = true;
      updatePlayback();
    }
  });
})();
