"use client";

import Link from "next/link";
import {useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent} from "react";
import type {Img} from "@/content/site";

type Next = {href: string; title: string};

/** Seconds as m:ss, or mm:ss when `padded`. */
function clock(s: number, padded = false) {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = String(Math.floor(s % 60)).padStart(2, "0");
  return `${padded ? String(m).padStart(2, "0") : m}:${sec}`;
}

const IDLE_MS = 2000;

/**
 * The site's own video player: words instead of icons, an Arimo timecode and one hairline for time.
 * Controls show at rest, when paused, and on pointer movement while playing; after 2s of stillness
 * only a 2px line in the video's colour stays along the bottom edge.
 */
export function VideoPlayer({src, poster, title, colour, next}: {src: string; poster: Img; title: string; colour: string; next?: Next}) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const idleTimer = useRef<number | undefined>(undefined);

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [idle, setIdle] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [scrubbing, setScrubbing] = useState(false);

  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), IDLE_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  // The metadata can arrive before hydration, when React isn't listening yet.
  useEffect(() => {
    const v = video.current;
    if (v && v.readyState >= 1) setDuration(v.duration);
  }, []);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused || v.ended) void v.play();
    else v.pause();
  }, []);

  const seekTo = useCallback((t: number) => {
    const v = video.current;
    if (!v || !Number.isFinite(v.duration)) return;
    v.currentTime = Math.min(Math.max(t, 0), v.duration);
    setTime(v.currentTime);
  }, []);

  const toggleMute = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const fullscreen = () => {
    const el = root.current;
    const v = video.current as (HTMLVideoElement & {webkitEnterFullscreen?: () => void}) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (el?.requestFullscreen) void el.requestFullscreen();
    else v?.webkitEnterFullscreen?.(); // iOS Safari only lets the video itself go full screen
  };

  const fractionAt = (clientX: number) => {
    const r = bar.current?.getBoundingClientRect();
    if (!r || r.width === 0) return 0;
    return Math.min(Math.max((clientX - r.left) / r.width, 0), 1);
  };

  const onBarDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setScrubbing(true);
    seekTo(fractionAt(e.clientX) * duration);
  };
  const onBarMove = (e: PointerEvent<HTMLDivElement>) => {
    const f = fractionAt(e.clientX);
    setHover(f);
    if (scrubbing) seekTo(f * duration);
    wake();
  };
  const onBarUp = () => setScrubbing(false);

  const onBarKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = {ArrowLeft: -5, ArrowRight: 5, PageDown: -10, PageUp: 10}[e.key];
    if (step !== undefined) seekTo(time + step);
    else if (e.key === "Home") seekTo(0);
    else if (e.key === "End") seekTo(duration);
    else return;
    e.preventDefault();
    wake();
  };

  const onRootKey = (e: KeyboardEvent<HTMLDivElement>) => {
    // Space and arrows already mean something on the buttons, link and seek bar.
    if ((e.target as HTMLElement).closest("button, a, [role=slider]") && [" ", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    if (e.key === " " || e.key === "k") toggle();
    else if (e.key === "m") toggleMute();
    else if (e.key === "f") fullscreen();
    else if (e.key === "ArrowLeft") seekTo(time - 5);
    else if (e.key === "ArrowRight") seekTo(time + 5);
    else return;
    e.preventDefault();
    wake();
  };

  const state = ended ? "ended" : !started ? "rest" : playing ? (idle && !scrubbing ? "idle" : "playing") : "paused";
  const played = duration ? time / duration : 0;

  return (
    <div
      ref={root}
      className="player"
      data-state={state}
      data-scrubbing={scrubbing || undefined}
      style={{aspectRatio: `${poster.width} / ${poster.height}`, "--player-colour": colour} as CSSProperties}
      onPointerMove={(e) => e.pointerType === "mouse" && wake()}
      onKeyDown={onRootKey}
    >
      <video
        ref={video}
        className="player__video"
        src={src}
        poster={poster.src}
        playsInline
        preload="metadata"
        onClick={() => (state === "idle" ? wake() : toggle())}
        onPlay={() => {
          setStarted(true);
          setEnded(false);
          setPlaying(true);
          wake();
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setEnded(true);
        }}
        onTimeUpdate={(e) => !scrubbing && setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onProgress={(e) => {
          const v = e.currentTarget;
          if (v.buffered.length && v.duration) setBuffered(v.buffered.end(v.buffered.length - 1) / v.duration);
        }}
        aria-label={`${title} video`}
      />

      <div className="player__shade" aria-hidden />

      {state === "rest" ? (
        <div className="player__rest">
          <button type="button" className="player__word player__word--big" onClick={toggle}>
            Play
          </button>
          <span className="player__time">{duration ? clock(duration) : null}</span>
        </div>
      ) : null}

      {state === "ended" ? (
        <div className="player__rest">
          <button type="button" className="player__word player__word--big" onClick={toggle}>
            Watch again
          </button>
          {next ? (
            <Link href={next.href} className="player__word player__word--big player__next">
              Next — {next.title} →
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="player__controls" inert={state === "rest" || state === "ended"}>
        <div
          ref={bar}
          className="player__bar"
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${clock(time)} of ${clock(duration)}`}
          onPointerDown={onBarDown}
          onPointerMove={onBarMove}
          onPointerUp={onBarUp}
          onPointerCancel={onBarUp}
          onPointerLeave={() => setHover(null)}
          onKeyDown={onBarKey}
        >
          <div className="player__track">
            <div className="player__buffered" style={{transform: `scaleX(${buffered})`}} />
            <div className="player__played" style={{transform: `scaleX(${played})`}} />
          </div>
          <div className="player__handle" style={{left: `${played * 100}%`}} />
          {hover !== null && duration ? (
            <span className="player__hover-time" style={{left: `${hover * 100}%`}}>
              {clock(hover * duration, true)}
            </span>
          ) : null}
        </div>
        <div className="player__row">
          <div className="player__left">
            <button type="button" className="player__word" onClick={toggle}>
              {playing ? "Pause" : "Play"}
            </button>
            <button type="button" className="player__word player__word--soft" onClick={toggleMute} aria-pressed={muted}>
              {muted ? "Sound off" : "Sound on"}
            </button>
          </div>
          <span className="player__time">
            {clock(time, true)} / {clock(duration, true)}
          </span>
          <button type="button" className="player__word" onClick={fullscreen}>
            Full screen
          </button>
        </div>
      </div>

      <div className="player__hairline" aria-hidden style={{transform: `scaleX(${played})`}} />
    </div>
  );
}
