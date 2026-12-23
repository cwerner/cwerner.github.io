// christianwerner.net. Plain JavaScript, no libraries, no build step.
//   main.js      settings and start
//   stories.js   topics, details, menu, mouse and keyboard
//   scene.js     the animation
//   drawings.js  the line drawings
//   tools.js     small helpers
import { Stories } from './stories.js';

const PACE = 1; // pen speed: 0.5 is half as fast, 2 is twice as fast
const MESH = 1; // brightness of the mesh landscape: 0 hides it

const site = new Stories({ pace: PACE, mesh: MESH });
site.wire();
site.begin();
site.setState({});
site.route();
