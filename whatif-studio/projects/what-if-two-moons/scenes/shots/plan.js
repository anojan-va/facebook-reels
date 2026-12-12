import { registerPlan } from '/library/whatif.js';
const story = await (await fetch('/project/story/shots.json')).json();
registerPlan(story.shots);
