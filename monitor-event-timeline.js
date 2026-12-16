const rate = 0.012;
const earliest = -120;
const latest = 240;
const selector = id => `[data-node-id="I97:45086;${id}"]`;

export function mountMonitorEventTimeline(axis, video, onPlaybackEnd) {
  const marker = axis.querySelector(selector('173:20666'));
  const needle = axis.querySelector(selector('173:20670'));
  const track = document.createElement('div');
  track.className = 'monitor-overview-track';
  track.setAttribute('aria-hidden', 'true');
  const movingParts = [...axis.querySelectorAll('[data-node-id]')].filter(node =>
    /;173:206(27|60|61|62|63|64|65|66|67|69)$|;7247:48558$|;7988:112273$/.test(node.dataset.nodeId));
  track.append(...movingParts);
  axis.prepend(track);
  axis.dataset.hotspot = '';
  axis.tabIndex = 0;
  axis.setAttribute('role', 'slider');
  axis.setAttribute('aria-label', '拖动看护时间轴');
  axis.setAttribute('aria-valuemin', String(earliest));
  axis.setAttribute('aria-valuemax', String(latest));

  let position = 0;
  let start = 0;
  let end = 0;
  let cryAvailable = false;
  let playing = false;
  let frame = 0;
  let lastTick = null;
  let drag = null;
  let seekTime = null;
  let playingRequest = false;
  let mediaUnavailable = false;
  const insideCry = offset => cryAvailable && offset >= start && offset < end;

  function syncVideo(seek = false) {
    if (!insideCry(position) || mediaUnavailable) {
      seekTime = null;
      video.hidden = true;
      if (!video.paused || playingRequest) video.pause();
      return;
    }
    if ((!playing || drag) && (!video.paused || playingRequest)) video.pause();
    if (seek && Number.isFinite(video.duration)) {
      const progress = (position - start) / (end - start);
      seekTime = Math.min(progress * video.duration, Math.max(0, video.duration - .01));
    }
    if (video.seeking) return;
    if (seekTime !== null && video.readyState >= 1) {
      // Apply the latest drag position after the previous decoder seek finishes.
      const targetTime = seekTime;
      seekTime = null;
      if (Math.abs(video.currentTime - targetTime) > .001) {
        video.currentTime = targetTime;
        return;
      }
    }
    if (video.readyState >= 2) video.hidden = false;
    if (!playing || drag || !video.paused || playingRequest) return;
    playingRequest = true;
    video.play().catch(error => {
      if (error.name !== 'AbortError') {
        mediaUnavailable = true;
        video.hidden = true;
      }
    }).finally(() => { playingRequest = false; });
  }

  function moveTo(offset, seek = false) {
    const wasInside = insideCry(position);
    position = Math.max(earliest, Math.min(latest, offset));
    track.style.translate = `${-position}px 0`;
    const value = String(Math.round(position));
    if (axis.getAttribute('aria-valuenow') !== value) axis.setAttribute('aria-valuenow', value);
    if (!wasInside && insideCry(position)) video.hidden = true;
    syncVideo(seek || !wasInside);
  }

  function tick(now) {
    if (!playing) return;
    const elapsed = lastTick === null ? 0 : Math.min(now - lastTick, 100);
    lastTick = now;
    if (!drag) {
      if (insideCry(position) && !mediaUnavailable) {
        // The clip is the clock while the needle is over the red block.
        if (video.ended && seekTime === null) moveTo(end);
        else if (seekTime === null && !video.paused && !video.seeking && Number.isFinite(video.duration)) {
          moveTo(start + Math.min(1, video.currentTime / video.duration) * (end - start));
        } else syncVideo();
      } else {
        const next = position + elapsed * rate;
        moveTo(cryAvailable && !mediaUnavailable && position < start && next >= start ? start : next);
      }
    }
    if (position >= latest) onPlaybackEnd();
    else frame = requestAnimationFrame(tick);
  }

  const setPlaying = active => {
    playing = active;
    lastTick = null;
    cancelAnimationFrame(frame);
    if (playing && position >= latest) moveTo(0, true);
    else syncVideo();
    if (playing) frame = requestAnimationFrame(tick);
  };

  const updatePlaybackRate = () => {
    if (end <= start || !Number.isFinite(video.duration)) return;
    video.playbackRate = video.duration * rate * 1000 / (end - start);
  };
  video.addEventListener('loadedmetadata', () => { updatePlaybackRate(); syncVideo(true); });
  video.addEventListener('loadeddata', () => syncVideo());
  video.addEventListener('seeked', () => syncVideo());
  video.addEventListener('error', () => { mediaUnavailable = true; video.hidden = true; });

  axis.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, position, moved: false };
    axis.setPointerCapture(event.pointerId);
    syncVideo();
  });
  const distance = clientX => (clientX - drag.x) / (axis.getBoundingClientRect().width / axis.offsetWidth);
  axis.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const delta = distance(event.clientX);
    if (!drag.moved && Math.abs(delta) < 3) return;
    drag.moved = true;
    moveTo(drag.position - delta, true);
  });
  const endDrag = event => {
    if (event.pointerId !== drag?.id) return;
    const { moved } = drag;
    drag = null;
    if (!moved && event.type === 'pointerup') {
      const rect = axis.getBoundingClientRect();
      const pointer = needle.getBoundingClientRect().left;
      moveTo(position + (event.clientX - pointer) / (rect.width / axis.offsetWidth), true);
    } else syncVideo();
  };
  axis.addEventListener('pointerup', endDrag);
  axis.addEventListener('pointercancel', endDrag);
  axis.addEventListener('lostpointercapture', endDrag);
  axis.addEventListener('keydown', event => {
    const target = { ArrowLeft: position - 3, ArrowRight: position + 3, Home: earliest, End: latest }[event.key];
    if (typeof target !== 'number') return;
    event.preventDefault();
    moveTo(target, true);
  });

  return {
    setPlaying,
    select(index) { moveTo(index === 0 ? start : index * 24, true); },
    refresh(showCry) {
      const origin = parseFloat(getComputedStyle(needle).left);
      marker.hidden = false;
      start = parseFloat(getComputedStyle(marker).left) - origin;
      end = start + marker.offsetWidth;
      cryAvailable = showCry;
      marker.hidden = !showCry;
      if (showCry && video.preload === 'none') video.preload = 'auto';
      updatePlaybackRate();
      moveTo(position, true);
    },
  };
}
