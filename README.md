# What-If 3D Studio (rebuilt)

Backup of the What-If 3D reel studio: the v1 kit plus the rebuilt library.
- `library/props.js`: cartoon people, robots, vehicles, animals and objects.
- `library/worlds.js`: space, land, room, sea and body worlds.
- `library/whatif.js`: plan-driven shots.
- `tools/plan_shots.py`: turns `story/plan.json` into `shots.json` using the voice word timings.
- `plans/build_plans.py`: the plans for Reels 72–80.

Restore: copy `whatif-studio/` somewhere, then run `npm install` and `pip install numpy scipy`.
Per reel: run `tools/plan_shots.py`, then `render.mjs`, then `audio/mix.py`, then `tools/compose.mjs`.
