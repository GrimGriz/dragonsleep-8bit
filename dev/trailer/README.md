# The General's trailer (2026-12-23)

Griz: *"turn the flight into a promotional mp4 for Dragonsleep with jumpcuts between hard zooms of key fight moves"*, then *"You can store them in the repo"*. Real game footage stepped frame by frame, the game's own synth for sound; 33 s, 1080p, 30 fps.

From the repo's root, with node, Playwright's Chromium and ffmpeg (a cloud seat has all three):

    python3 -m http.server 8933 &
    cd dev/trailer
    ffmpeg -y -f lavfi -i color=black:s=1920x1080 -frames:v 1 black.jpg
    node cap.js shots.js "" 1      # every shot into frames/ (about 80 s); one shot: node cap.js shots.js f_garland 1; every 14th frame to look: ... "" 14
    node audio.js                  # track.raw, off edit.json and each shot's sounds
    bash cut.sh                    # dragonsleep-general-trailer.mp4 (about a minute)

- `shots.js`: each shot's page, its staging, its camera and its grade (`grade`), the General's lines (`face`) and the title.
- `edit.json`: the cut, `[shot, first frame, frames]` in order. `audio.js` `M`: which tune from which cut.
- What it writes (frames, seq, the track, the mp4) is not committed.
