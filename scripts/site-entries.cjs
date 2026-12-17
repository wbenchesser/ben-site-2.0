const { copyFile, mkdir, readFile } = require('node:fs/promises');
const { resolve } = require('node:path');

// Generate directory indexes so GitHub Pages can serve each route directly.
const build = resolve(__dirname, '../build');
const sections = { blog: 'blogs', poetry: 'poems', projects: 'projects' };

async function writeEntries() {
  const sectionRoutes = await Promise.all(Object.entries(sections).map(async ([section, name]) => {
    const data = await readFile(resolve(__dirname, '../src/data', `${name}.js`));
    const entries = await import(`data:text/javascript;base64,${data.toString('base64')}`);
    return [section, ...entries[name].map(({ id }) => `${section}/${id}`)];
  }));

  const routes = ['christmas', 'gallery', ...sectionRoutes.flat()];
  await Promise.all(routes.map(async (route) => {
    const directory = resolve(build, route);
    await mkdir(directory, { recursive: true });
    await copyFile(resolve(build, 'index.html'), resolve(directory, 'index.html'));
  }));
}

writeEntries().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
