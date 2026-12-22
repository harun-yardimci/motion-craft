#!/bin/sh
# Rebuilds every image in this folder from the example scenes. Run from the repository root: sh assets/build.sh
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd); M="$ROOT/skills/motion-craft/scripts/motion.mjs"; EX="$ROOT/skills/motion-craft/examples"; A="$ROOT/assets"
FF="$ROOT/skills/motion-craft/scripts/node_modules/ffmpeg-static/ffmpeg"; TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
gif() { "$FF" -v error -y $4 -i "$1" -vf "fps=${5:-12},scale=$3:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=${6:-64}:stats_mode=diff[p];[b][p]paletteuse=dither=none" "$2"; }
sheet() { node "$M" "$EX/$1.mjs" --frames "$2" --out "$TMP" >/dev/null; "$FF" -v error -y -i "$TMP/$1-frames.png" -q:v 3 "$A/$1.jpg"; }

# Optional gallery groups. With no arguments rebuild all of them and the original gallery.
VIDEOS="$ROOT/out/templates"
render() { node "$M" "$EX/$1.mjs" --workers 3 --fps 24 --out "$VIDEOS"; }
stories() {
  sheet flight-shelf 3.5,9.5,14.6,16.3
  sheet spacetime-solar 5.5,16,22,38.5
  sheet story-focus-cost 2.2,6,10,14.9
  sheet story-forgetting-curve 2,5.7,10,15.4
  sheet story-scroll-swap 2.6,4.8,13.3,17.3
}
templates() {
  for s in retro-strut anime-signal manga-page idea-deck riddle-duet; do render "$s"; done
  gif "$VIDEOS/retro-strut.mp4" "$A/retro-strut.gif" 520 "" 12 48
  gif "$VIDEOS/anime-signal.mp4" "$A/anime-signal.gif" 520 "" 12 128
  gif "$VIDEOS/manga-page.mp4" "$A/manga-page.gif" 520 "" 12 48
  gif "$VIDEOS/idea-deck.mp4" "$A/idea-deck.gif" 282 "" 10 80
  sheet riddle-duet 1.65,3.12,3.89,5.72
}
shorts() {
  for s in shadow-wing pixel-garden match-puzzle; do
    render "$s"
    gif "$VIDEOS/$s.mp4" "$A/$s.gif" 560 "" 12 96
  done
}
studio() {
  for s in studio-duet street-ollie whiteboard-bridge lens-assembly clay-bloom reef-eight; do
    render "$s"
    fps=12
    if [ "$s" = clay-bloom ]; then fps=8; fi
    gif "$VIDEOS/$s.mp4" "$A/$s.gif" 520 "" "$fps" 128
  done
}
cast() {
  for s in park-walk night-run radio-pair relay-star alpine-tram pocket-bot; do
    render "$s"
    gif "$VIDEOS/$s.mp4" "$A/$s.gif" 520 "" 12 128
  done
}
director() {
  for s in drum-bear snow-hello beacon-orbit kite-rescue birthday-cut net-point; do
    render "$s"
    gif "$VIDEOS/$s.mp4" "$A/$s.gif" 520 "" 12 144
  done
}
lessons() {
  for s in algebra-board fraction-fold percent-quiz line-meeting club-chart mean-median bus-count seed-story; do
    render "$s"
    gif "$VIDEOS/$s.mp4" "$A/$s.gif" 560 "" 12 112
  done
}
science() {
  for s in pendulum-energy fall-speed methane-shape methane-moles dna-pairs dna-share cube-net prism-diagonal; do
    render "$s"
    gif "$VIDEOS/$s.mp4" "$A/$s.gif" 560 "" 12 112
  done
}
atlas() {
  for s in two-dates history-sources century-check water-journey contour-hill contour-steps voyager-diary moon-cycle sunlight-time; do
    render "$s"
    gif "$VIDEOS/$s.mp4" "$A/$s.gif" 560 "" 12 112
  done
}
# Opt in on macOS. These scenes use local system voices, never a hosted service.
voiced() {
  node "$M" "$EX/$1.mjs" --dub --workers 2 --fps 24 --subtitles --out "$VIDEOS"
  cp "$VIDEOS/$1.mp4" "$A/$1.mp4"
  "$FF" -v error -y -ss "$2" -i "$A/$1.mp4" -vf scale=800:-2 -frames:v 1 -q:v 2 "$A/$1.jpg"
}
action3d() {
  voiced moon-mail 10.75
  voiced park-pass 6.3
  voiced coast-cart 4.71
  voiced pitch-pals 14.65
  voiced island-steps 10.44
  voiced relay-clock 5.05
}
dialogue3d() {
  voiced firefly-trail 6.5
  voiced cargo-chirp 7.45
  voiced magnet-turn 5.53
  voiced seed-window 11.3
  voiced hidden-cubes 11.35
  voiced token-odds 1.8
}
conversations() {
  voiced balance-box 3.77
  voiced garden-border 13.8
  voiced first-beat 11.57
  voiced harbor-light 8.6
  voiced shadow-lab 7.1
  voiced midnight-spin 10.2
}
voices() {
  MC_KIND="" node "$M" "$EX/creature-casting.mjs" --frames 0.5 --out "$VIDEOS"
  cp "$VIDEOS/creature-casting-frame-0.5.jpg" "$A/creature-casting.jpg"
  voiced bubble-school 5.1
  voiced forest-echo 5.6
  voiced orbit-roll-call 4.1
  voiced rain-check 4.9
  conversations
  dialogue3d
  action3d
}
cinema() {
  for s in anime-breeze pepper-pop steel-cradle noir-crossing square-proof wave-lab fraction-quest volume-stack; do
    render "$s"
    colors=144
    if [ "$s" = steel-cradle ]; then colors=192; fi
    gif "$VIDEOS/$s.mp4" "$A/$s.gif" 520 "" 12 "$colors"
  done
}
case "${1:-}" in
  stories|templates|shorts|studio|cast|director|lessons|science|atlas|cinema|voices|conversations|dialogue3d|action3d) "$1"; exit 0 ;;
  "") stories; templates; shorts; studio; cast; director; lessons; science; atlas; cinema ;;
  *) echo "Usage: sh assets/build.sh [stories|templates|shorts|studio|cast|director|lessons|science|atlas|cinema|voices|conversations|dialogue3d|action3d]" >&2; exit 2 ;;
esac

# Animated: the intro (hero), a vertical short, an app walkthrough.
for s in intro short-video app-walkthrough math-equation screen-tour price-ticker; do node "$M" "$EX/$s.mjs" --workers 4 --out "$TMP" >/dev/null 2>&1; done
gif "$TMP/intro.mp4" "$A/hero.gif" 720 "" 12 96
gif "$TMP/short-video.mp4" "$A/short.gif" 300
gif "$TMP/app-walkthrough.mp4" "$A/app.gif" 300 "" 12 48
gif "$TMP/math-equation.mp4" "$A/math.gif" 560 "-t 12" 12 32
gif "$TMP/screen-tour.mp4" "$A/screen.gif" 640 "" 10 64
gif "$TMP/price-ticker.mp4" "$A/price.gif" 640 "-t 16" 12 64

# Contact sheets.
sheet showcase 3,8,13,17.5
sheet focus-card 2,6,11,15
sheet short-video 1.2,2.6,5.4,7.4
sheet morph 1.83,4.85,6.95,13.9
sheet quote-card 1.2,2.4,3.1,6
sheet data-story 2.6,5.4,8.4,12.4
sheet math-tangent 3.5,8.5,10.5,14.5
sheet math-geometry 2.6,5,8.6,12.5
sheet screen-recording 1.5,4.2,6.2,8.4,10,11.5
sheet mascot 0.6,4.1,12.4,16
sheet promo 1.2,7.4,9.8,13.4
sheet compare 1,4.9,6,8.5
sheet timeline 3.5,10,16.5,21.5
sheet top-three 2.8,7,10.5,13.5
sheet how-dns-works 2.6,7.4,13.6,19.2
sheet population-race 1,4.5,9.4,19
sheet code-morph 1.5,5,7.9,13
sheet terminal 2.2,5.5,7.5,13
sheet electricity-mix 3,6.5,12.5,18
sheet exploded-screen 1,3.2,8,14.5
sheet word-swap 1.5,2.05,2.2,5
sheet mascot-kinds 0.6,2.4,3.9,5.8
sheet inbox-doormat 0.6,5.2,12.6,17.4
sheet prime-gates 2.5,5.6,12,16.5
sheet venus-xray 2,7.9,11.6,14.5
sheet log-marks 2,4.3,6.5,13.5
sheet owl-magnet 1.2,3,5.8,10.6
sheet venus-storybook 1.5,3.8,5.8,8.9

# The made-up product page used by screen-tour.mjs (kept in git; uncomment to rebuild from assets/src/site.html).
# node --input-type=module -e "import { launchBrowser } from '$ROOT/skills/motion-craft/scripts/engine/tools.mjs'; import { pathToFileURL } from 'node:url'; const b = await launchBrowser(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(pathToFileURL('$A/src/site.html').href); await p.screenshot({ path: '$EX/img/site.png', fullPage: true }); await b.close();"
# The made-up phone app screen and icon used by promo.mjs (kept in git; uncomment to rebuild from assets/src/app.html and app-icon.html).
# node --input-type=module -e "import { launchBrowser } from '$ROOT/skills/motion-craft/scripts/engine/tools.mjs'; import { pathToFileURL } from 'node:url'; const b = await launchBrowser(); let p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await p.goto(pathToFileURL('$A/src/app.html').href); await p.screenshot({ path: '$EX/img/app.png' }); p = await b.newPage({ viewport: { width: 512, height: 512 } }); await p.goto(pathToFileURL('$A/src/app-icon.html').href); await p.screenshot({ path: '$EX/img/app-icon.png' }); await b.close();"

# Galleries: every transition caught mid-way, every look on one photo, six themes on one scene.
cell() { "$FF" -v error -y -i "$1" -vf scale=320:180 "$2"; }
i=0; IN=""; for t in fade wipe push whip cover zoom blur iris clock blinds dissolve flash dip punch glitch leak morph slideOver slideBack sheet tab; do
  at=1.5; case $t in flash|dip|punch) at=1.32;; esac   # these peak as a full-frame flash; catch them just before
  MK_TR=$t node "$M" "$A/src/transition.mjs" --frames $at --out "$TMP/tr-$t" >/dev/null; IN="$IN -i $TMP/tr-$t/transition-frame-$at.jpg"; i=$((i+1)); done
LAY=$(node -e 'console.log(Array.from({length:21},(_,i)=>`${(i%7)*320}_${Math.floor(i/7)*180}`).join("|"))')
"$FF" -v error -y $IN -filter_complex "$(node -e 'console.log(Array.from({length:21},(_,i)=>`[${i}:v]scale=320:180[s${i}]`).join(";")+";"+Array.from({length:21},(_,i)=>`[s${i}]`).join(""))')xstack=inputs=21:layout=$LAY" -frames:v 1 -q:v 3 "$A/transitions.jpg"
IN=""; for l in clean cinema documentary old-film black-white faded vivid cold neon vhs light-leak; do
  MK_LOOK=$l node "$M" "$A/src/look.mjs" --frames 1 --out "$TMP/lk-$l" >/dev/null; IN="$IN -i $TMP/lk-$l/look-frame-1.jpg"; done
"$FF" -v error -y $IN -filter_complex "$(node -e 'console.log(Array.from({length:11},(_,i)=>`[${i}:v]scale=320:180[s${i}]`).join(";")+";"+Array.from({length:11},(_,i)=>`[s${i}]`).join(""))')xstack=inputs=11:fill=0x0E1118:layout=$(node -e 'console.log(Array.from({length:11},(_,i)=>`${(i%6)*320}_${Math.floor(i/6)*180}`).join("|"))')" -frames:v 1 -q:v 3 "$A/looks.jpg"
IN=""; for th in night newspaper neon poster technical pastel; do node "$M" "$EX/showcase.mjs" --theme $th --frames 17.5 --out "$TMP/th-$th" >/dev/null; IN="$IN -i $TMP/th-$th/showcase-frame-17.5.jpg"; done
"$FF" -v error -y $IN -filter_complex "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[3:v]scale=640:360[d];[4:v]scale=640:360[e];[5:v]scale=640:360[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|640_0|1280_0|0_360|640_360|1280_360" -frames:v 1 -q:v 3 "$A/themes.jpg"

# The preview page.
node "$M" "$EX/showcase.mjs" --preview --no-open --out "$TMP" >/dev/null
node --input-type=module -e "
import { launchBrowser } from '$ROOT/skills/motion-craft/scripts/engine/tools.mjs'; import { pathToFileURL } from 'node:url';
const b = await launchBrowser(), p = await b.newPage({ viewport: { width: 1280, height: 860 } });
await p.goto(pathToFileURL('$TMP/showcase-preview.html').href + '#t=7.6'); await p.waitForFunction(() => window.__mkPreviewReady, null, { timeout: 15000 });
await p.screenshot({ path: '$TMP/preview.png' }); await b.close();"
"$FF" -v error -y -i "$TMP/preview.png" -q:v 3 "$A/preview.jpg"
ls -la "$A" | awk '{print $5, $9}'
